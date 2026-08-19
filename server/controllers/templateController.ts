import type { Response } from 'express'
import { ColdEmailTemplate } from '../models/ColdEmailTemplate.js'
import type { AuthedRequest } from '../middleware/authMiddleware.js'
import { fail, ok } from '../utils/response.js'
import { extractTemplateVariables } from '../utils/templates.js'

export async function listTemplates(req: AuthedRequest, res: Response) {
  try {
    const items = await ColdEmailTemplate.find({ userId: req.auth!.userId }).sort({ createdAt: -1 })
    ok(res, { templates: items })
  } catch {
    fail(res, 'Could not load templates', 500)
  }
}

export async function getTemplate(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmailTemplate.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Template not found', 404)
      return
    }
    ok(res, { template: item })
  } catch {
    fail(res, 'Could not load template', 500)
  }
}

function parseTemplate(body: Record<string, unknown>) {
  const name = String(body.name ?? '').trim()
  const subject = String(body.subject ?? '').trim()
  const bodyText = String(body.body ?? '').trim()
  if (!name || !subject || !bodyText) {
    return { error: 'Name, subject, and body are required' }
  }
  if (subject.length > 200) return { error: 'Subject is too long' }
  const max = Number(process.env.MAX_EMAIL_BODY_LENGTH || 10000)
  if (bodyText.length > max) return { error: `Body must be under ${max} characters` }
  const variables = extractTemplateVariables(`${subject}\n${bodyText}`)
  return { data: { name, subject, body: bodyText, variables } }
}

export async function createTemplate(req: AuthedRequest, res: Response) {
  try {
    const parsed = parseTemplate(req.body ?? {})
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    const template = await ColdEmailTemplate.create({ userId: req.auth!.userId, ...parsed.data! })
    ok(res, { template }, 201)
  } catch {
    fail(res, 'Could not create template', 500)
  }
}

export async function updateTemplate(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmailTemplate.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Template not found', 404)
      return
    }
    const parsed = parseTemplate({
      name: req.body.name ?? item.name,
      subject: req.body.subject ?? item.subject,
      body: req.body.body ?? item.body,
    })
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    Object.assign(item, parsed.data)
    await item.save()
    ok(res, { template: item })
  } catch {
    fail(res, 'Could not update template', 500)
  }
}

export async function deleteTemplate(req: AuthedRequest, res: Response) {
  try {
    const item = await ColdEmailTemplate.findOneAndDelete({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Template not found', 404)
      return
    }
    ok(res, { deleted: true })
  } catch {
    fail(res, 'Could not delete template', 500)
  }
}
