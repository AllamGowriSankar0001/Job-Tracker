import express from 'express'
import cors from 'cors'
import { connectDb } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import interviewRoutes from './routes/interviewRoutes.js'
import emailRoutes from './routes/emailRoutes.js'
import coldEmailRoutes from './routes/coldEmailRoutes.js'
import templateRoutes from './routes/templateRoutes.js'
import { fail } from './utils/response.js'
import { securityHeaders } from './middleware/security.js'

let dbReady: Promise<void> | null = null

export async function ensureDb(): Promise<void> {
  if (!dbReady) {
    const uri = process.env.MONGODB_URI
    if (!uri) throw new Error('MONGODB_URI is missing')
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing')
    dbReady = connectDb(uri)
  }
  await dbReady
}

export function resetDbReady() {
  dbReady = null
}

function getAllowedOrigins(): string[] {
  const raw = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173,http://localhost:4173'
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)
}

export function createApp(options?: { skipDb?: boolean }) {
  const app = express()
  const allowedOrigins = getAllowedOrigins()

  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true)
        return
      }
      const normalized = origin.replace(/\/$/, '')
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        callback(null, origin)
        return
      }
      callback(null, false)
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  }

  app.use(cors(corsOptions))
  app.use(securityHeaders)
  app.use(express.json({ limit: '1mb' }))

  if (!options?.skipDb) {
    app.use(async (req, res, next) => {
      if (req.method === 'OPTIONS') {
        next()
        return
      }
      try {
        await ensureDb()
        next()
      } catch {
        fail(res, 'Database unavailable', 503)
      }
    })
  }

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, data: { ok: true, service: 'job-tracker' } })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/applications', applicationRoutes)
  app.use('/api/interviews', interviewRoutes)
  app.use('/api/email', emailRoutes)
  app.use('/api/cold-emails', coldEmailRoutes)
  app.use('/api/cold-email-templates', templateRoutes)

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error')
    fail(res, 'Unexpected server error', 500)
  })

  return app
}

const app = createApp()
export default app
