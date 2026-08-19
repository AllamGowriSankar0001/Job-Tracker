import dns from 'node:dns'
import mongoose from 'mongoose'

dns.setDefaultResultOrder('ipv4first')
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()])
} catch {
  // ignore if setServers is unavailable
}

export async function connectDb(uri: string): Promise<void> {
  mongoose.set('strictQuery', true)
  if (mongoose.connection.readyState === 1) return
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 20000,
    family: 4,
  })
  console.log('MongoDB connected:', mongoose.connection.name)
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect()
}
