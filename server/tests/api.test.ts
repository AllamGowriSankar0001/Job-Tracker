import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { createApp } from '../app.js'
import { encrypt, decrypt } from '../utils/encryption.js'
import { replaceTemplateVariables, extractTemplateVariables } from '../utils/templates.js'

process.env.JWT_SECRET = 'test-jwt-secret-please-change'
process.env.EMAIL_CREDENTIAL_ENCRYPTION_KEY = 'a'.repeat(64)
process.env.SMTP_MOCK = '1'
process.env.AUTH_RATE_LIMIT = '1000'
process.env.COLD_EMAIL_RATE_LIMIT = '20'
process.env.COLD_EMAIL_RATE_WINDOW_MINUTES = '60'

const app = createApp({ skipDb: true })

async function register(name: string, email: string) {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'secret12',
  })
  assert.equal(res.status, 201)
  assert.equal(res.body.success, true)
  return res.body.data as { token: string; user: { id: string; email: string } }
}

function auth(token: string) {
  return { Authorization: `Bearer ${token}` }
}

describe('encryption', () => {
  it('round-trips secrets without leaking plaintext format', () => {
    const secret = 'abcd efgh ijkl mnop'
    const encrypted = encrypt(secret)
    assert.notEqual(encrypted, secret)
    assert.equal(decrypt(encrypted), secret)
  })
})

describe('templates', () => {
  it('replaces known variables', () => {
    const subject = 'Application for {{jobTitle}} — {{senderName}}'
    const out = replaceTemplateVariables(subject, {
      jobTitle: 'QA Engineer',
      senderName: 'Allam',
    })
    assert.equal(out, 'Application for QA Engineer — Allam')
    assert.deepEqual(extractTemplateVariables(subject).sort(), ['jobTitle', 'senderName'])
  })
})

describe('API', { concurrency: false }, () => {
  let mongo: MongoMemoryServer

  before(async () => {
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
  })

  after(async () => {
    await mongoose.disconnect()
    await mongo.stop()
  })

  it('registers, logs in, and returns the current user', async () => {
    const { token, user } = await register('User A', 'a@example.com')
    const me = await request(app).get('/api/auth/me').set(auth(token))
    assert.equal(me.status, 200)
    assert.equal(me.body.data.user.email, 'a@example.com')
    assert.equal(me.body.data.user.id, user.id)

    const login = await request(app).post('/api/auth/login').send({
      email: 'a@example.com',
      password: 'secret12',
    })
    assert.equal(login.status, 200)
    assert.ok(login.body.data.token)
  })

  it('isolates applications, interviews, templates, emails, and settings between users', async () => {
    const a = await register('User A2', 'a2@example.com')
    const b = await register('User B', 'b@example.com')

    const created = await request(app)
      .post('/api/applications')
      .set(auth(a.token))
      .send({
        company: { name: 'Acme' },
        position: { title: 'SDET' },
        jobUrl: 'https://acme.example/jobs/1',
        source: 'linkedin',
      })
    assert.equal(created.status, 201)
    const appId = created.body.data.application._id

    const leaked = await request(app).get(`/api/applications/${appId}`).set(auth(b.token))
    assert.equal(leaked.status, 404)

    const listB = await request(app).get('/api/applications').set(auth(b.token))
    assert.equal(listB.body.data.items.length, 0)

    const interview = await request(app)
      .post(`/api/applications/${appId}/interviews`)
      .set(auth(a.token))
      .send({ type: 'technical', roundNumber: 1, title: 'Tech round' })
    assert.equal(interview.status, 201)
    const interviewId = interview.body.data.interview._id

    const leakedIv = await request(app).get(`/api/interviews/${interviewId}`).set(auth(b.token))
    assert.equal(leakedIv.status, 404)

    const tmpl = await request(app)
      .post('/api/cold-email-templates')
      .set(auth(a.token))
      .send({
        name: 'Intro',
        subject: 'Hello {{recipientName}}',
        body: 'Hi {{companyName}}',
      })
    assert.equal(tmpl.status, 201)
    const tmplId = tmpl.body.data.template._id
    const leakedTmpl = await request(app).get(`/api/cold-email-templates/${tmplId}`).set(auth(b.token))
    assert.equal(leakedTmpl.status, 404)

    const email = await request(app)
      .post('/api/cold-emails')
      .set(auth(a.token))
      .send({
        applicationId: appId,
        companyName: 'Acme',
        recipient: { name: 'Recruiter', email: 'recruiter@acme.example' },
        subject: 'Hello',
        body: 'Intro body',
      })
    assert.equal(email.status, 201)
    const emailId = email.body.data.email._id
    const leakedEmail = await request(app).get(`/api/cold-emails/${emailId}`).set(auth(b.token))
    assert.equal(leakedEmail.status, 404)

    const settings = await request(app)
      .post('/api/email/settings')
      .set(auth(a.token))
      .send({ emailAddress: 'a2@gmail.com', appPassword: 'abcdefghijklmnop' })
    assert.equal(settings.status, 200)
    assert.equal(settings.body.data.emailSettings.isConfigured, true)
    assert.equal(settings.body.data.emailSettings.encryptedAppPassword, undefined)
    const json = JSON.stringify(settings.body)
    assert.equal(json.includes('abcdefghijklmnop'), false)

    const bSettings = await request(app).get('/api/email/settings').set(auth(b.token))
    assert.equal(bSettings.body.data.emailSettings.isConfigured, false)
  })

  it('creates, updates status history, and deletes applications', async () => {
    const a = await register('User A3', 'a3@example.com')
    const created = await request(app)
      .post('/api/applications')
      .set(auth(a.token))
      .send({
        company: { name: 'Globex' },
        position: { title: 'QA' },
        appliedAt: '2026-08-01',
      })
    assert.equal(created.body.data.application.status, 'applied')
    const id = created.body.data.application._id

    const patched = await request(app)
      .patch(`/api/applications/${id}/status`)
      .set(auth(a.token))
      .send({ status: 'interview', note: 'Technical scheduled' })
    assert.equal(patched.status, 200)
    assert.equal(patched.body.data.application.status, 'interview')
    assert.ok(patched.body.data.application.statusHistory.length >= 2)

    const del = await request(app).delete(`/api/applications/${id}`).set(auth(a.token))
    assert.equal(del.status, 200)
    const missing = await request(app).get(`/api/applications/${id}`).set(auth(a.token))
    assert.equal(missing.status, 404)
  })

  it('saves encrypted credentials, verifies SMTP, and records send/fail', async () => {
    const a = await register('User Mail', 'mail@example.com')
    const failSave = await request(app)
      .post('/api/email/settings')
      .set(auth(a.token))
      .send({ emailAddress: 'mail@gmail.com', appPassword: 'invalid-password' })
    assert.equal(failSave.status, 400)

    const save = await request(app)
      .post('/api/email/settings')
      .set(auth(a.token))
      .send({ emailAddress: 'mail@gmail.com', appPassword: 'abcdefghijklmnop' })
    assert.equal(save.status, 200)

    const testOk = await request(app).post('/api/email/settings/test').set(auth(a.token)).send({})
    assert.equal(testOk.status, 200, JSON.stringify(testOk.body))

    const draft = await request(app)
      .post('/api/cold-emails')
      .set(auth(a.token))
      .send({
        recipient: { email: 'hiring@example.com', name: 'Pat' },
        subject: 'Hello',
        body: 'Interested in joining',
        companyName: 'Example',
      })
    const id = draft.body.data.email._id
    const sent = await request(app).post(`/api/cold-emails/${id}/send`).set(auth(a.token))
    assert.equal(sent.status, 200)
    assert.equal(sent.body.data.email.status, 'sent')
    assert.ok(sent.body.data.email.messageId)

    process.env.SMTP_FAIL = '1'
    try {
      const draft2 = await request(app)
        .post('/api/cold-emails')
        .set(auth(a.token))
        .send({
          recipient: { email: 'hiring2@example.com' },
          subject: 'Hello 2',
          body: 'Second',
        })
      const failed = await request(app)
        .post(`/api/cold-emails/${draft2.body.data.email._id}/send`)
        .set(auth(a.token))
      assert.equal(failed.status, 400)
      const stored = await request(app)
        .get(`/api/cold-emails/${draft2.body.data.email._id}`)
        .set(auth(a.token))
      assert.equal(stored.body.data.email.status, 'failed')
    } finally {
      process.env.SMTP_FAIL = '0'
    }
  })
})
