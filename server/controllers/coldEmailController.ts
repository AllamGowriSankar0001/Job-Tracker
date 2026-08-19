import type { Response } from 'express'
import { ColdEmail } from '../models/ColdEmail.js'
import { Application } from '../models/Application.js'
import { User } from '../models/User.js'
import { emailService } from '../services/emailService.js'
import type { AuthedRequest } from '../middleware/authMiddleware.js'
import { fail, isValidEmail, ok } from '../utils/response.js'
import { replaceTemplateVariables } from '../utils/templates.js'

const MAX_RECIPIENTS = 1

async function assertRateLimit(userId: string) {
  const limit = Number(process.env.COLD_EMAIL_RATE_LIMIT || 20)
  const windowMinutes = Number(process.env.COLD_EMAIL_RATE_WINDOW_MINUTES || 60)
  const since = new Date(Date.now() - windowMinutes * 60 * 1000)
  const count = await ColdEmail.countDocuments({
    userId,
    status: 'sent',
    sentAt: { $gte: since },
  })
  if (count >= limit) {
    throw Object.assign(
      new Error(`Rate limit exceeded: maximum ${limit} cold emails per ${windowMinutes} minutes`),
      { status: 429 },
    )
  }
}

function parseEmail(body: Record<string, unknown>) {
  const recipient = (body.recipient as Record<string, unknown>) ?? {}
  const email = String(recipient.email ?? body.recipientEmail ?? '').trim().toLowerCase()
  const subject = String(body.subject ?? '').trim()
  const text = String(body.body ?? '').trim()
  if (!isValidEmail(email)) return { error: 'A valid recipient email is required' }
  if (!subject) return { error: 'Subject is required' }
  if (subject.length > 200) return { error: 'Subject is too long' }
  if (!text) return { error: 'Email body is required' }
  const max = Number(process.env.MAX_EMAIL_BODY_LENGTH || 10000)
  if (text.length > max) return { error: `Body must be under ${max} characters` }
  const applicationId = body.applicationId || null
  return {
    data: {
      applicationId: applicationId || null,
      companyName: String(body.companyName ?? ''),
      recipient: {
        name: String(recipient.name ?? body.recipientName ?? ''),
        email,
        designation: String(recipient.designation ?? body.designation ?? ''),
      },
      subject,
      body: text,
      templateId: body.templateId || null,
    },
  }
}

export async function listColdEmails(req: AuthedRequest, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
    const status = req.query.status ? String(req.query.status) : ''
    const applicationId = req.query.applicationId ? String(req.query.applicationId) : ''
    const filter: Record<string, unknown> = { userId: req.auth!.userId }
    if (status) filter.status = status
    if (applicationId) filter.applicationId = applicationId
    const [items, total] = await Promise.all([
      ColdEmail.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ColdEmail.countDocuments(filter),
    ])
    ok(res, { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch {
    fail(res, 'Could not load emails', 500)
  }
}

export async function getColdEmail(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmail.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Email not found', 404)
      return
    }
    ok(res, { email: item })
  } catch {
    fail(res, 'Could not load email', 500)
  }
}

export async function createColdEmail(req: AuthedRequest, res: Response) {
  try {
    const parsed = parseEmail(req.body ?? {})
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    if (parsed.data!.applicationId) {
      const app = await Application.findOne({
        _id: parsed.data!.applicationId,
        userId: req.auth!.userId,
      })
      if (!app) {
        fail(res, 'Related application not found', 404)
        return
      }
      if (!parsed.data!.companyName) parsed.data!.companyName = app.company.name
    }
    const email = await ColdEmail.create({
      userId: req.auth!.userId,
      ...parsed.data!,
      status: 'draft',
    })
    ok(res, { email }, 201)
  } catch {
    fail(res, 'Could not save email', 500)
  }
}

export async function updateColdEmail(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmail.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Email not found', 404)
      return
    }
    if (item.status === 'sent') {
      fail(res, 'Sent emails cannot be edited')
      return
    }
    const parsed = parseEmail({
      recipient: { ...item.recipient.toObject?.() ?? item.recipient, ...(req.body.recipient ?? {}) },
      subject: req.body.subject ?? item.subject,
      body: req.body.body ?? item.body,
      companyName: req.body.companyName ?? item.companyName,
      applicationId: req.body.applicationId === undefined ? item.applicationId : req.body.applicationId,
      templateId: req.body.templateId ?? item.templateId,
    })
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    Object.assign(item, parsed.data)
    await item.save()
    ok(res, { email: item })
  } catch {
    fail(res, 'Could not update email', 500)
  }
}

export async function deleteColdEmail(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmail.findOneAndDelete({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Email not found', 404)
      return
    }
    ok(res, { deleted: true })
  } catch {
    fail(res, 'Could not delete email', 500)
  }
}

export async function sendColdEmail(req: AuthedRequest, res: Response) {
  try {
    await assertRateLimit(req.auth!.userId)
    const item = await ColdEmail.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Email not found', 404)
      return
    }
    if (item.status === 'sent') {
      fail(res, 'This email was already sent')
      return
    }
    item.status = 'queued'
    await item.save()
    try {
      const result = await emailService.sendMail(req.auth!.userId, {
        to: item.recipient.email,
        subject: item.subject,
        text: item.body,
      })
      item.status = 'sent'
      item.sentAt = new Date()
      item.messageId = result.messageId
      item.errorMessage = ''
      await item.save()
      if (item.applicationId) {
        await Application.updateOne(
          { _id: item.applicationId, userId: req.auth!.userId },
          { $set: { lastContactedAt: new Date() } },
        )
      }
      ok(res, { email: item })
    } catch (err) {
      item.status = 'failed'
      item.errorMessage = err instanceof Error ? err.message : 'Send failed'
      await item.save()
      fail(res, item.errorMessage, 400)
    }
  } catch (err) {
    const status = typeof err === 'object' && err && 'status' in err ? Number((err as { status: number }).status) : 500
    fail(res, err instanceof Error ? err.message : 'Could not send email', status)
  }
}

export async function sendTestEmail(req: AuthedRequest, res: Response) {
  try {
    const user = await User.findById(req.auth!.userId)
    if (!user?.emailSettings?.isConfigured) {
      fail(res, 'Configure Gmail before sending a test email')
      return
    }
    const subject = String(req.body?.subject ?? 'Test email from Job Tracker').slice(0, 200)
    const body = String(req.body?.body ?? 'This is a test email from Job Tracker.')
    const to = user.emailSettings.emailAddress
    await emailService.sendMail(req.auth!.userId, {
      to,
      subject: `[TEST] ${subject}`,
      text: body,
    })
    ok(res, { sent: true, to })
  } catch (err) {
    fail(res, err instanceof Error ? err.message : 'Test email failed', 400)
  }
}

export async function previewTemplate(req: AuthedRequest, res: Response) {
  try {
    const user = await User.findById(req.auth!.userId)
    const vars = {
      recipientName: String(req.body?.recipientName ?? ''),
      companyName: String(req.body?.companyName ?? ''),
      jobTitle: String(req.body?.jobTitle ?? ''),
      senderName: user?.name ?? '',
      senderEmail: user?.emailSettings?.emailAddress || user?.email || '',
      linkedinUrl: user?.profile?.linkedinUrl ?? '',
      portfolioUrl: user?.profile?.portfolioUrl ?? '',
    }
    ok(res, {
      subject: replaceTemplateVariables(String(req.body?.subject ?? ''), vars),
      body: replaceTemplateVariables(String(req.body?.body ?? ''), vars),
      variables: vars,
    })
  } catch {
    fail(res, 'Could not preview template', 500)
  }
}

export { MAX_RECIPIENTS }
