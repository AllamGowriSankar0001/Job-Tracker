import type { Response } from 'express'
import bcrypt from 'bcryptjs'
import { User, publicUser } from '../models/User.js'
import { requireAuth, signToken, userIdOf, type AuthedRequest } from '../middleware/authMiddleware.js'
import { authRateLimit } from '../middleware/security.js'
import {
  EMAIL_MAX,
  NAME_MIN,
  isValidEmail,
  normalizeEmail,
  normalizeName,
  normalizePassword,
  passwordMeetsPolicy,
  PASSWORD_MAX,
} from '../utils/authRules.js'
import { fail, isValidUrl, ok } from '../utils/response.js'
import { Router } from 'express'

const router = Router()
const DUMMY_HASH = bcrypt.hashSync('invalid-login-placeholder', 10)

function isBotTrap(body: Record<string, unknown>): boolean {
  const trap = String(body?.website ?? body?.companyUrl ?? '').trim()
  return trap.length > 0
}

router.post('/register', authRateLimit, async (req, res: Response) => {
  try {
    if (isBotTrap(req.body ?? {})) {
      fail(res, 'Could not create account', 400)
      return
    }
    const name = normalizeName(req.body?.name)
    const email = normalizeEmail(req.body?.email)
    const password = normalizePassword(req.body?.password)

    if (!name || !email || !password) {
      fail(res, 'Name, email, and password are required')
      return
    }
    if (name.length < NAME_MIN) {
      fail(res, 'Name is too short')
      return
    }
    if (email.length > EMAIL_MAX || !isValidEmail(email)) {
      fail(res, 'Enter a valid email address')
      return
    }
    const passwordError = passwordMeetsPolicy(password, { isNew: true })
    if (passwordError) {
      fail(res, passwordError)
      return
    }
    if (password.length > PASSWORD_MAX) {
      fail(res, `Password must be ${PASSWORD_MAX} characters or fewer`)
      return
    }

    const existing = await User.findOne({ email })
    if (existing) {
      fail(res, 'An account with this email already exists', 409)
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({ name, email, passwordHash })
    const token = signToken({ userId: user._id.toString(), email: user.email })
    ok(res, { token, user: publicUser(user) }, 201)
  } catch {
    fail(res, 'Could not create account', 500)
  }
})

router.post('/login', authRateLimit, async (req, res: Response) => {
  try {
    if (isBotTrap(req.body ?? {})) {
      fail(res, 'Invalid email or password', 401)
      return
    }
    const email = normalizeEmail(req.body?.email)
    const password = normalizePassword(req.body?.password)
    if (!email || !password || !isValidEmail(email) || password.length > PASSWORD_MAX) {
      fail(res, 'Invalid email or password', 401)
      return
    }

    const user = await User.findOne({ email }).select('+passwordHash')
    const hash = user?.passwordHash || DUMMY_HASH
    const match = await bcrypt.compare(password, hash)
    if (!user || !match) {
      fail(res, 'Invalid email or password', 401)
      return
    }

    const token = signToken({ userId: user._id.toString(), email: user.email })
    ok(res, { token, user: publicUser(user) })
  } catch {
    fail(res, 'Could not sign in', 500)
  }
})

router.get('/me', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const user = await User.findById(userIdOf(req))
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    ok(res, { user: publicUser(user) })
  } catch {
    fail(res, 'Could not load profile', 500)
  }
})

router.put('/profile', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const user = await User.findById(userIdOf(req))
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    const name = req.body?.name != null ? String(req.body.name).trim() : user.name
    if (!name) {
      fail(res, 'Name is required')
      return
    }
    const profile = req.body?.profile ?? {}
    const urls = [
      profile.linkedinUrl,
      profile.githubUrl,
      profile.portfolioUrl,
      profile.resumeUrl,
    ]
    for (const url of urls) {
      if (url && !isValidUrl(String(url))) {
        fail(res, 'Profile URLs must start with http:// or https://')
        return
      }
    }
    user.name = name
    user.profile = {
      phone: String(profile.phone ?? user.profile?.phone ?? ''),
      location: String(profile.location ?? user.profile?.location ?? ''),
      linkedinUrl: String(profile.linkedinUrl ?? user.profile?.linkedinUrl ?? ''),
      githubUrl: String(profile.githubUrl ?? user.profile?.githubUrl ?? ''),
      portfolioUrl: String(profile.portfolioUrl ?? user.profile?.portfolioUrl ?? ''),
      resumeUrl: String(profile.resumeUrl ?? user.profile?.resumeUrl ?? ''),
    }
    await user.save()
    ok(res, { user: publicUser(user) })
  } catch {
    fail(res, 'Could not update profile', 500)
  }
})

router.put('/password', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const currentPassword = String(req.body?.currentPassword ?? '')
    const newPassword = String(req.body?.newPassword ?? '')
    if (!currentPassword || !newPassword) {
      fail(res, 'Current and new passwords are required')
      return
    }
    if (newPassword.length > 72) {
      fail(res, 'Password must be 72 characters or fewer')
      return
    }
    const policy = passwordMeetsPolicy(newPassword, { isNew: true })
    if (policy) {
      fail(res, policy)
      return
    }
    const user = await User.findById(userIdOf(req)).select('+passwordHash')
    if (!user) {
      fail(res, 'User not found', 404)
      return
    }
    const match = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!match) {
      fail(res, 'Current password is incorrect', 401)
      return
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12)
    await user.save()
    ok(res, { message: 'Password updated' })
  } catch {
    fail(res, 'Could not change password', 500)
  }
})

export default router
