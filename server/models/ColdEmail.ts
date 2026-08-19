import mongoose, { Schema } from 'mongoose'

export const COLD_EMAIL_STATUSES = ['draft', 'queued', 'sent', 'failed'] as const

const coldEmailSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', default: null },
    companyName: { type: String, default: '' },
    recipient: {
      name: { type: String, default: '' },
      email: { type: String, required: true },
      designation: { type: String, default: '' },
    },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    templateId: { type: Schema.Types.ObjectId, ref: 'ColdEmailTemplate', default: null },
    status: { type: String, enum: COLD_EMAIL_STATUSES, default: 'draft' },
    sentAt: { type: Date, default: null },
    errorMessage: { type: String, default: '' },
    messageId: { type: String, default: '' },
  },
  { timestamps: true },
)

coldEmailSchema.index({ userId: 1, createdAt: -1 })
coldEmailSchema.index({ userId: 1, status: 1 })
coldEmailSchema.index({ userId: 1, applicationId: 1 })

export const ColdEmail = mongoose.model('ColdEmail', coldEmailSchema)
