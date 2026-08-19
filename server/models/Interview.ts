import mongoose, { Schema } from 'mongoose'

export const INTERVIEW_TYPES = [
  'phone_screen',
  'hr',
  'technical',
  'coding',
  'managerial',
  'behavioral',
  'final',
  'other',
] as const

export const INTERVIEW_STATUSES = [
  'scheduled',
  'completed',
  'cancelled',
  'rescheduled',
  'no_show',
] as const

const interviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    roundNumber: { type: Number, default: 1, min: 1 },
    type: { type: String, enum: INTERVIEW_TYPES, default: 'other' },
    title: { type: String, default: '' },
    scheduledAt: { type: Date, default: null },
    durationMinutes: { type: Number, default: 45 },
    meetingUrl: { type: String, default: '' },
    interviewer: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      designation: { type: String, default: '' },
    },
    status: { type: String, enum: INTERVIEW_STATUSES, default: 'scheduled' },
    notes: { type: String, default: '' },
    feedback: { type: String, default: '' },
  },
  { timestamps: true },
)

interviewSchema.index({ userId: 1, scheduledAt: 1 })
interviewSchema.index({ userId: 1, applicationId: 1 })

export const Interview = mongoose.model('Interview', interviewSchema)
