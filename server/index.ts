import './config/loadEnv.js'
import app, { ensureDb } from './app.js'

const port = Number(process.env.PORT) || 5000

async function start() {
  await ensureDb()
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
