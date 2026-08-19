import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.env')
const result = dotenv.config({ path: envPath })

if (result.error) {
  console.warn(`Could not load backend env from ${envPath}`)
}
