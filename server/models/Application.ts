import mongoose, { Schema } from 'mongoose'

export const APPLICATION_STATUSES = [
  'saved',
  'applied',
  'screening',
  'interview',
  'offer',
  'accepted',
  'rejected',
  'withdrawn',
  'no_response',
] as const

export const JOB_SOURCES = [
  'linkedin',
  'indeed',
  'naukri',
  'company_website',
  'referral',
  'cold_email',
  'other',
] as const

const applicationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      name: { type: String, required: true, trim: true },
      website: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
    },
    position: {
      title: { type: String, required: true, trim: true },
      department: { type: String, default: '' },
      employmentType: { type: String, default: '' },
      location: { type: String, default: '' },
      remoteType: { type: String, default: '' },
    },
    jobUrl: { type: String, default: '' },
    source: { type: String, enum: JOB_SOURCES, default: 'other' },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'saved' },
    appliedAt: { type: Date, default: null },
    salary: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      currency: { type: String, default: 'USD' },
    },
    contact: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      designation: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
    },
    notes: { type: String, default: '' },
    followUpDate: { type: Date, default: null },
    followUpNote: { type: String, default: '' },
    lastContactedAt: { type: Date, default: null },
    tags: [{ type: String, trim: true }],
    statusHistory: [
      {
        status: { type: String, required: true },
        changedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true },
)

applicationSchema.index({ userId: 1, createdAt: -1 })
applicationSchema.index({ userId: 1, status: 1 })
applicationSchema.index({ userId: 1, 'company.name': 1 })
applicationSchema.index({ userId: 1, appliedAt: -1 })
applicationSchema.index({ userId: 1, followUpDate: 1 })

export const Application = mongoose.model('Application', applicationSchema)
