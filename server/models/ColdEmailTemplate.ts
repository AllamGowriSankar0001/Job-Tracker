import mongoose, { Schema } from 'mongoose'

const templateSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    variables: [{ type: String }],
  },
  { timestamps: true },
)

templateSchema.index({ userId: 1, createdAt: -1 })

export const ColdEmailTemplate = mongoose.model('ColdEmailTemplate', templateSchema)
