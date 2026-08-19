import type { Response } from 'express'
import { User, publicEmailSettings } from '../models/User.js'
import { encrypt } from '../utils/encryption.js'
import { emailService } from '../services/emailService.js'
import type { AuthedRequest } from '../middleware/authMiddleware.js'
import { fail, isValidEmail, ok } from '../utils/response.js'

export async function getSettings(req: AuthedRequest, res: Response) {
  try {
    const user = await User.findById(req.auth!.userId)
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    ok(res, { emailSettings: publicEmailSettings(user.emailSettings) })
  } catch {
    fail(res, 'Could not load email settings', 500)
  }
}

export async function saveSettings(req: AuthedRequest, res: Response) {
  try {
    const emailAddress = String(req.body?.emailAddress ?? '').trim().toLowerCase()
    const appPassword = String(req.body?.appPassword ?? '').replace(/\s+/g, '')
    if (!isValidEmail(emailAddress)) {
      fail(res, 'Enter a valid Gmail address')
      return
    }
    if (!appPassword || appPassword.length < 8) {
      fail(res, 'Enter a Gmail App Password (16 characters, not your normal password)')
      return
    }

    try {
      await emailService.verifySmtpAuth(emailAddress, appPassword)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not verify Gmail SMTP'
      fail(res, message, 400)
      return
    }

    await User.updateOne(
      { _id: req.auth!.userId },
      {
        $set: {
          emailSettings: {
            provider: 'gmail',
            emailAddress,
            encryptedAppPassword: encrypt(appPassword),
            isConfigured: true,
            lastVerifiedAt: new Date(),
          },
        },
      },
    )
    const user = await User.findById(req.auth!.userId)
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    ok(res, { emailSettings: publicEmailSettings(user.emailSettings) })
  } catch {
    fail(res, 'Could not save email settings', 500)
  }
}

export async function testSettings(req: AuthedRequest, res: Response) {
  try {
    const emailAddress = String(req.body?.emailAddress ?? '').trim().toLowerCase()
    const appPassword = String(req.body?.appPassword ?? '').replace(/\s+/g, '')
    if (emailAddress && appPassword) {
      if (!isValidEmail(emailAddress)) {
        fail(res, 'Enter a valid Gmail address')
        return
      }
      await emailService.verifySmtpAuth(emailAddress, appPassword)
      ok(res, { verified: true })
      return
    }
    await emailService.verifyUserSmtp(req.auth!.userId)
    const user = await User.findById(req.auth!.userId)
    if (user) {
      user.emailSettings.lastVerifiedAt = new Date()
      await user.save()
    }
    ok(res, { verified: true })
  } catch (err) {
    const status = typeof err === 'object' && err && 'status' in err ? Number((err as { status: number }).status) : 400
    fail(res, err instanceof Error ? err.message : 'SMTP verification failed', status)
  }
}

export async function deleteSettings(req: AuthedRequest, res: Response) {
  try {
    const user = await User.findById(req.auth!.userId)
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          emailSettings: {
            provider: 'gmail',
            emailAddress: '',
            encryptedAppPassword: '',
            isConfigured: false,
            lastVerifiedAt: null,
          },
        },
      },
    )
    ok(res, {
      emailSettings: publicEmailSettings({
        provider: 'gmail',
        emailAddress: '',
        isConfigured: false,
        lastVerifiedAt: null,
      }),
    })
  } catch {
    fail(res, 'Could not remove email settings', 500)
  }
}
