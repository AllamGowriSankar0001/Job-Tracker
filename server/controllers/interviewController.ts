import type { Response } from 'express'
import { Application } from '../models/Application.js'
import { Interview, INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../models/Interview.js'
import type { AuthedRequest } from '../middleware/authMiddleware.js'
import { fail, isValidEmail, isValidUrl, ok } from '../utils/response.js'

async function ownedApplication(userId: string, applicationId: string) {
  return Application.findOne({ _id: applicationId, userId })
}

function parseInterview(body: Record<string, unknown>) {
  const type = String(body.type ?? 'other')
  const status = String(body.status ?? 'scheduled')
  if (!INTERVIEW_TYPES.includes(type as (typeof INTERVIEW_TYPES)[number])) {
    return { error: 'Invalid interview type' }
  }
  if (!INTERVIEW_STATUSES.includes(status as (typeof INTERVIEW_STATUSES)[number])) {
    return { error: 'Invalid interview status' }
  }
  const interviewer = (body.interviewer as Record<string, unknown>) ?? {}
  const email = String(interviewer.email ?? '').trim()
  if (email && !isValidEmail(email)) return { error: 'Interviewer email is invalid' }
  const meetingUrl = String(body.meetingUrl ?? '')
  if (meetingUrl && !isValidUrl(meetingUrl)) return { error: 'Meeting URL is invalid' }
  const scheduledAt = body.scheduledAt ? new Date(String(body.scheduledAt)) : null
  if (body.scheduledAt && Number.isNaN(scheduledAt?.getTime())) return { error: 'Invalid interview date' }
  return {
    data: {
      roundNumber: Number(body.roundNumber) || 1,
      type,
      title: String(body.title ?? ''),
      scheduledAt,
      durationMinutes: Number(body.durationMinutes) || 45,
      meetingUrl,
      interviewer: {
        name: String(interviewer.name ?? ''),
        email,
        designation: String(interviewer.designation ?? ''),
      },
      status,
      notes: String(body.notes ?? ''),
      feedback: String(body.feedback ?? ''),
    },
  }
}

export async function listByApplication(req: AuthedRequest, res: Response) {
  try {
    const applicationId = req.params.applicationId || req.params.id
    const app = await ownedApplication(req.auth!.userId, applicationId)
    if (!app) {
      fail(res, 'Application not found', 404)
      return
    }
    const items = await Interview.find({ userId: req.auth!.userId, applicationId: app._id }).sort({
      roundNumber: 1,
    })
    ok(res, { interviews: items })
  } catch {
    fail(res, 'Could not load interviews', 500)
  }
}

export async function createInterview(req: AuthedRequest, res: Response) {
  try {
    const applicationId = req.params.applicationId || req.params.id
    const app = await ownedApplication(req.auth!.userId, applicationId)
    if (!app) {
      fail(res, 'Application not found', 404)
      return
    }
    const parsed = parseInterview(req.body ?? {})
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    const count = await Interview.countDocuments({ userId: req.auth!.userId, applicationId: app._id })
    const interview = await Interview.create({
      userId: req.auth!.userId,
      applicationId: app._id,
      ...parsed.data!,
      roundNumber: parsed.data!.roundNumber || count + 1,
    })
    ok(res, { interview }, 201)
  } catch {
    fail(res, 'Could not create interview', 500)
  }
}

export async function getInterview(req: AuthedRequest, res: Response) {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!interview) {
      fail(res, 'Interview not found', 404)
      return
    }
    ok(res, { interview })
  } catch {
    fail(res, 'Could not load interview', 500)
  }
}

export async function updateInterview(req: AuthedRequest, res: Response) {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, userId: req.auth!.userId })
    if (!interview) {
      fail(res, 'Interview not found', 404)
      return
    }
    const app = await ownedApplication(req.auth!.userId, interview.applicationId.toString())
    if (!app) {
      fail(res, 'Application not found', 404)
      return
    }
    const parsed = parseInterview({
      ...interview.toObject(),
      ...req.body,
      interviewer: { ...interview.interviewer.toObject?.() ?? interview.interviewer, ...(req.body.interviewer ?? {}) },
    })
    if ('error' in parsed && parsed.error) {
      fail(res, parsed.error)
      return
    }
    Object.assign(interview, parsed.data)
    await interview.save()
    ok(res, { interview })
  } catch {
    fail(res, 'Could not update interview', 500)
  }
}

export async function deleteInterview(req: AuthedRequest, res: Response) {
  try {
    const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.auth!.userId })
    if (!interview) {
      fail(res, 'Interview not found', 404)
      return
    }
    ok(res, { deleted: true })
  } catch {
    fail(res, 'Could not delete interview', 500)
  }
}

export async function listUpcomingInterviews(req: AuthedRequest, res: Response) {
  try {
    const items = await Interview.find({
      userId: req.auth!.userId,
      status: { $in: ['scheduled', 'rescheduled'] },
    })
      .sort({ scheduledAt: 1 })
      .limit(50)
    const apps = await Application.find({
      userId: req.auth!.userId,
      _id: { $in: items.map((i) => i.applicationId) },
    })
    const byId = new Map(apps.map((a) => [a._id.toString(), a]))
    ok(
      res,
      items.map((i) => ({
        interview: i,
        application: byId.get(i.applicationId.toString()) ?? null,
      })),
    )
  } catch {
    fail(res, 'Could not load interviews', 500)
  }
}
