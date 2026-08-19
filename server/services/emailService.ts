import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { User } from '../models/User.js'
import { decrypt } from '../utils/encryption.js'
import { sanitizeSmtpError } from '../utils/response.js'

export type MailPayload = {
  to: string
  subject: string
  text: string
  html?: string
}

function isSmtpMock(): boolean {
  return process.env.SMTP_MOCK === '1'
}

function createTransporter(user: string, pass: string): Transporter {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  })
}

async function loadCredentials(userId: string): Promise<{ emailAddress: string; appPassword: string }> {
  const user = await User.findById(userId).select('+emailSettings.encryptedAppPassword')
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 })
  const settings = user.emailSettings
  if (!settings?.isConfigured || !settings.encryptedAppPassword || !settings.emailAddress) {
    throw Object.assign(new Error('Gmail is not configured. Add an App Password in Email Settings.'), {
      status: 400,
    })
  }
  const appPassword = decrypt(settings.encryptedAppPassword)
  return { emailAddress: settings.emailAddress, appPassword }
}

export async function verifySmtpAuth(emailAddress: string, appPassword: string): Promise<void> {
  if (isSmtpMock()) {
    if (process.env.SMTP_FAIL === '1' || appPassword === 'invalid-password') {
      throw Object.assign(
        new Error(
          'Gmail authentication failed. Check the address and App Password (not your normal Gmail password).',
        ),
        { status: 400 },
      )
    }
    return
  }
  const transporter = createTransporter(emailAddress, appPassword)
  try {
    await transporter.verify()
  } catch (err) {
    throw Object.assign(new Error(sanitizeSmtpError(err)), { status: 400 })
  } finally {
    transporter.close()
  }
}

export async function verifyUserSmtp(userId: string): Promise<void> {
  const { emailAddress, appPassword } = await loadCredentials(userId)
  await verifySmtpAuth(emailAddress, appPassword)
}

export async function sendMail(userId: string, payload: MailPayload): Promise<{ messageId: string }> {
  const { emailAddress, appPassword } = await loadCredentials(userId)
  if (isSmtpMock()) {
    if (process.env.SMTP_FAIL === '1') {
      throw Object.assign(new Error('Email delivery failed'), { status: 400 })
    }
    return { messageId: '<mock-message-id@job-tracker>' }
  }
  const transporter = createTransporter(emailAddress, appPassword)
  try {
    await transporter.verify()
    const info = await transporter.sendMail({
      from: emailAddress,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    })
    return { messageId: info.messageId || '' }
  } catch (err) {
    throw Object.assign(new Error(sanitizeSmtpError(err)), { status: 400 })
  } finally {
    transporter.close()
  }
}

export const emailService = {
  verifySmtpAuth,
  verifyUserSmtp,
  sendMail,
}
