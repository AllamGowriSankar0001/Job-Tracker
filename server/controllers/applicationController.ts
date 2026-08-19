import mongoose from 'mongoose'
import { Application, APPLICATION_STATUSES, JOB_SOURCES } from '../models/Application.js'
import { Interview } from '../models/Interview.js'
import { ColdEmail } from '../models/ColdEmail.js'
import { fail, isValidEmail, isValidUrl, ok } from '../utils/response.js'
import type { AuthedRequest } from '../middleware/authMiddleware.js'
import type { Response } from 'express'

function parseDate(value: unknown): Date | null {
  if (!value) return null
  const d = new Date(String(value))
  return Number.isNaN(d.getTime()) ? null : d
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function endOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

export function applicationPayload(body: Record<string, unknown>, { isCreate }: { isCreate: boolean }) {
  const company = (body.company as Record<string, unknown>) ?? {}
  const position = (body.position as Record<string, unknown>) ?? {}
  const salary = (body.salary as Record<string, unknown>) ?? {}
  const contact = (body.contact as Record<string, unknown>) ?? {}

  const companyName = String(company.name ?? body.companyName ?? '').trim()
  const jobTitle = String(position.title ?? body.jobTitle ?? '').trim()

  if (isCreate && (!companyName || !jobTitle)) {
    return { error: 'Company name and job title are required' }
  }

  const jobUrl = String(body.jobUrl ?? '')
  const website = String(company.website ?? '')
  const companyLinkedin = String(company.linkedinUrl ?? '')
  const contactLinkedin = String(contact.linkedinUrl ?? '')
  const contactEmail = String(contact.email ?? '').trim()

  for (const url of [jobUrl, website, companyLinkedin, contactLinkedin]) {
    if (url && !isValidUrl(url)) {
      return { error: 'URLs must start with http:// or https://' }
    }
  }
  if (contactEmail && !isValidEmail(contactEmail)) {
    return { error: 'Contact email is invalid' }
  }

  const source = String(body.source ?? 'other')
  if (!JOB_SOURCES.includes(source as (typeof JOB_SOURCES)[number])) {
    return { error: 'Invalid source' }
  }

  let status = String(body.status ?? (isCreate ? 'saved' : ''))
  const appliedAt = parseDate(body.appliedAt)
  if (isCreate && appliedAt && (!body.status || body.status === 'saved')) {
    status = 'applied'
  }
  if (status && !APPLICATION_STATUSES.includes(status as (typeof APPLICATION_STATUSES)[number])) {
    return { error: 'Invalid status' }
  }

  const tags = Array.isArray(body.tags)
    ? (body.tags as unknown[]).map((t) => String(t).trim()).filter(Boolean)
    : String(body.tags ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

  return {
    data: {
      company: {
        name: companyName,
        website,
        linkedinUrl: companyLinkedin,
      },
      position: {
        title: jobTitle,
        department: String(position.department ?? ''),
        employmentType: String(position.employmentType ?? ''),
        location: String(position.location ?? ''),
        remoteType: String(position.remoteType ?? ''),
      },
      jobUrl,
      source,
      status,
      appliedAt,
      salary: {
        min: salary.min != null && salary.min !== '' ? Number(salary.min) : null,
        max: salary.max != null && salary.max !== '' ? Number(salary.max) : null,
        currency: String(salary.currency ?? 'USD'),
      },
      contact: {
        name: String(contact.name ?? ''),
        email: contactEmail,
        designation: String(contact.designation ?? ''),
        linkedinUrl: contactLinkedin,
      },
      notes: String(body.notes ?? ''),
      followUpDate: parseDate(body.followUpDate),
      followUpNote: String(body.followUpNote ?? ''),
      lastContactedAt: parseDate(body.lastContactedAt),
      tags,
    },
  }
}

export async function listApplications(req: AuthedRequest, res: Response) {
  try {
    const userId = req.auth!.userId
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
    const status = req.query.status ? String(req.query.status) : ''
    const company = req.query.company ? String(req.query.company) : ''
    const source = req.query.source ? String(req.query.source) : ''
    const location = req.query.location ? String(req.query.location) : ''
    const tags = req.query.tags ? String(req.query.tags) : ''
    const q = req.query.q ? String(req.query.q).trim() : ''
    const from = parseDate(req.query.from)
    const to = parseDate(req.query.to)

    const filter: Record<string, unknown> = { userId }
    if (status && status !== 'all') filter.status = status
    if (source) filter.source = source
    if (company) filter['company.name'] = new RegExp(company, 'i')
    if (location) filter['position.location'] = new RegExp(location, 'i')
    if (tags) filter.tags = { $in: tags.split(',').map((t) => t.trim()).filter(Boolean) }
    if (from || to) {
      filter.createdAt = {}
      if (from) (filter.createdAt as Record<string, Date>).$gte = from
      if (to) (filter.createdAt as Record<string, Date>).$lte = to
    }
    if (q) {
      filter.$or = [
        { 'company.name': new RegExp(q, 'i') },
        { 'position.title': new RegExp(q, 'i') },
        { 'contact.name': new RegExp(q, 'i') },
        { 'contact.email': new RegExp(q, 'i') },
      ]
    }

    const [items, total] = await Promise.all([
      Application.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Application.countDocuments(filter),
    ])

    ok(res, {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch {
    fail(res, 'Could not load applications', 500)
  }
}

export async function applicationStats(req: AuthedRequest, res: Response) {
  try {
    const userId = req.auth!.userId
    const counts = await Application.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ])
    const map: Record<string, number> = {}
    for (const row of counts) map[row._id] = row.count
    const total = Object.values(map).reduce((a, b) => a + b, 0)

    const now = new Date()
    const [interviewsUpcoming, followUpsUpcoming, emailsSent] = await Promise.all([
      Interview.countDocuments({
        userId,
        status: 'scheduled',
        scheduledAt: { $gte: now },
      }),
      Application.countDocuments({
        userId,
        followUpDate: { $gte: startOfDay(now) },
      }),
      ColdEmail.countDocuments({ userId, status: 'sent' }),
    ])

    ok(res, {
      total,
      saved: map.saved ?? 0,
      applied: map.applied ?? 0,
      screening: map.screening ?? 0,
      interview: map.interview ?? 0,
      offer: map.offer ?? 0,
      accepted: map.accepted ?? 0,
      rejected: map.rejected ?? 0,
      withdrawn: map.withdrawn ?? 0,
      noResponse: map.no_response ?? 0,
      interviewsUpcoming,
      followUpsUpcoming,
      emailsSent,
    })
  } catch {
    fail(res, 'Could not load statistics', 500)
  }
}

async function followUps(req: AuthedRequest, res: Response, mode: 'today' | 'upcoming' | 'overdue' | 'all') {
  try {
    const userId = req.auth!.userId
    const now = new Date()
    const filter: Record<string, unknown> = { userId, followUpDate: { $ne: null } }
    if (mode === 'today') {
      filter.followUpDate = { $gte: startOfDay(now), $lte: endOfDay(now) }
    } else if (mode === 'upcoming') {
      filter.followUpDate = { $gt: endOfDay(now) }
    } else if (mode === 'overdue') {
      filter.followUpDate = { $lt: startOfDay(now) }
    }
    const items = await Application.find(filter).sort({ followUpDate: 1 }).limit(100)
    ok(res, { items, mode })
  } catch {
    fail(res, 'Could not load follow-ups', 500)
  }
}

export const listFollowUps = (req: AuthedRequest, res: Response) => followUps(req, res, 'all')
export const listFollowUpsToday = (req: AuthedRequest, res: Response) => followUps(req, res, 'today')
export const listFollowUpsUpcoming = (req: AuthedRequest, res: Response) => followUps(req, res, 'upcoming')
export const listFollowUpsOverdue = (req: AuthedRequest, res: Response) => followUps(req, res, 'overdue')

export async function getApplication(req: AuthedRequest, res: Response) {
  try {
    const item = await Application.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Application not found', 404)
      return
    }
    const [interviews, emails] = await Promise.all([
      Interview.find({ applicationId: item._id, userId: req.auth!.userId }).sort({ roundNumber: 1 }),
      ColdEmail.find({ applicationId: item._id, userId: req.auth!.userId }).sort({ createdAt: -1 }),
    ])
    ok(res, { application: item, interviews, emails })
  } catch {
    fail(res, 'Could not load application', 500)
  }
}

export async function createApplication(req: AuthedRequest, res: Response) {
  try {
    const parsed = applicationPayload(req.body ?? {}, { isCreate: true })
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    const data = parsed.data!
    const item = await Application.create({
      userId: req.auth!.userId,
      ...data,
      statusHistory: [{ status: data.status, changedAt: new Date(), note: 'Created' }],
    })
    ok(res, { application: item }, 201)
  } catch {
    fail(res, 'Could not create application', 500)
  }
}

export async function updateApplication(req: AuthedRequest, res: Response) {
  try {
    const item = await Application.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Application not found', 404)
      return
    }
    const parsed = applicationPayload(
      {
        company: { ...item.company.toObject?.() ?? item.company, ...(req.body.company ?? {}) },
        position: { ...item.position.toObject?.() ?? item.position, ...(req.body.position ?? {}) },
        salary: { ...item.salary?.toObject?.() ?? item.salary, ...(req.body.salary ?? {}) },
        contact: { ...item.contact.toObject?.() ?? item.contact, ...(req.body.contact ?? {}) },
        jobUrl: req.body.jobUrl ?? item.jobUrl,
        source: req.body.source ?? item.source,
        status: req.body.status ?? item.status,
        appliedAt: req.body.appliedAt ?? item.appliedAt,
        notes: req.body.notes ?? item.notes,
        followUpDate: req.body.followUpDate === undefined ? item.followUpDate : req.body.followUpDate,
        followUpNote: req.body.followUpNote ?? item.followUpNote,
        lastContactedAt: req.body.lastContactedAt ?? item.lastContactedAt,
        tags: req.body.tags ?? item.tags,
      },
      { isCreate: false },
    )
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    const data = parsed.data!
    if (data.status && data.status !== item.status) {
      item.statusHistory.push({
        status: data.status,
        changedAt: new Date(),
        note: String(req.body.statusNote ?? 'Updated'),
      })
    }
    Object.assign(item, data)
    await item.save()
    ok(res, { application: item })
  } catch {
    fail(res, 'Could not update application', 500)
  }
}

export async function deleteApplication(req: AuthedRequest, res: Response) {
  try {
    const item = await Application.findOneAndDelete({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Application not found', 404)
      return
    }
    await Interview.deleteMany({ applicationId: item._id, userId: req.auth!.userId })
    await ColdEmail.updateMany(
      { applicationId: item._id, userId: req.auth!.userId },
      { $set: { applicationId: null } },
    )
    ok(res, { deleted: true })
  } catch {
    fail(res, 'Could not delete application', 500)
  }
}

export async function patchStatus(req: AuthedRequest, res: Response) {
  try {
    const status = String(req.body?.status ?? '')
    const note = String(req.body?.note ?? '')
    if (!APPLICATION_STATUSES.includes(status as (typeof APPLICATION_STATUSES)[number])) {
      fail(res, 'Invalid status')
      return
    }
    const item = await Application.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!item) {
      fail(res, 'Application not found', 404)
      return
    }
    if (item.status !== status) {
      item.status = status
      item.statusHistory.push({ status, changedAt: new Date(), note })
      if (status === 'applied' && !item.appliedAt) item.appliedAt = new Date()
      await item.save()
    }
    ok(res, { application: item })
  } catch {
    fail(res, 'Could not update status', 500)
  }
}
