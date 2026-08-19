import type { Response } from 'express'
import bcrypt from 'bcryptjs'
import { User, publicUser } from '../models/User.js'
import { requireAuth, signToken, userIdOf, type AuthedRequest } from '../middleware/authMiddleware.js'
import { fail, isValidEmail, isValidUrl, ok } from '../utils/response.js'
import { Router } from 'express'

const router = Router()

router.post('/register', async (req, res: Response) => {
  try {
    const name = String(req.body?.name ?? '').trim()
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const password = String(req.body?.password ?? '')

    if (!name || !email || !password) {
      fail(res, 'Name, email, and password are required')
      return
    }
    if (password.length < 6) {
      fail(res, 'Password must be at least 6 characters')
      return
    }
    if (!isValidEmail(email)) {
      fail(res, 'Enter a valid email address')
      return
    }

    const existing = await User.findOne({ email })
    if (existing) {
      fail(res, 'An account with this email already exists', 409)
      return
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, passwordHash })
    const token = signToken({ userId: user._id.toString(), email: user.email })
    ok(res, { token, user: publicUser(user) }, 201)
  } catch (err) {
    console.error('Register error')
    fail(res, 'Could not create account', 500)
  }
})

router.post('/login', async (req, res: Response) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const password = String(req.body?.password ?? '')
    if (!email || !password) {
      fail(res, 'Email and password are required')
      return
    }

    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user) {
      fail(res, 'Invalid email or password', 401)
      return
    }
    const match = await bcrypt.compare(password, user.passwordHash)
    if (!match) {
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
    if (newPassword.length < 6) {
      fail(res, 'Password must be at least 6 characters')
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
    user.passwordHash = await bcrypt.hash(newPassword, 10)
    await user.save()
    ok(res, { message: 'Password updated' })
  } catch {
    fail(res, 'Could not change password', 500)
  }
})

export default router
