import mongoose, { Schema } from 'mongoose'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    profile: {
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
      githubUrl: { type: String, default: '' },
      portfolioUrl: { type: String, default: '' },
      resumeUrl: { type: String, default: '' },
    },
    emailSettings: {
      provider: { type: String, enum: ['gmail'], default: 'gmail' },
      emailAddress: { type: String, default: '' },
      encryptedAppPassword: { type: String, default: '', select: false },
      isConfigured: { type: Boolean, default: false },
      lastVerifiedAt: { type: Date, default: null },
    },
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)

export function publicUser(user: {
  _id: { toString(): string }
  name: string
  email: string
  profile?: Record<string, unknown>
  createdAt?: Date
  updatedAt?: Date
}) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    profile: user.profile ?? {},
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export function publicEmailSettings(settings?: {
  provider?: string
  emailAddress?: string
  isConfigured?: boolean
  lastVerifiedAt?: Date | null
}) {
  return {
    provider: settings?.provider ?? 'gmail',
    emailAddress: settings?.emailAddress ?? '',
    isConfigured: Boolean(settings?.isConfigured),
    lastVerifiedAt: settings?.lastVerifiedAt ?? null,
  }
}
