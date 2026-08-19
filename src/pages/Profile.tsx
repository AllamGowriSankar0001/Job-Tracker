import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { Field, Input } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import { useAuth } from '@/context/AuthContext'
import { changePassword, updateProfile } from '@/services/authService'
import { useToast } from '@/context/ToastContext'

export function ProfilePage() {
  const { user, refresh } = useAuth()
  const { notify } = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.profile?.phone ?? '')
  const [location, setLocation] = useState(user?.profile?.location ?? '')
  const [linkedinUrl, setLinkedinUrl] = useState(user?.profile?.linkedinUrl ?? '')
  const [githubUrl, setGithubUrl] = useState(user?.profile?.githubUrl ?? '')
  const [portfolioUrl, setPortfolioUrl] = useState(user?.profile?.portfolioUrl ?? '')
  const [resumeUrl, setResumeUrl] = useState(user?.profile?.resumeUrl ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  return (
    <div className="page-shell">
      <PageHeader title="Profile" description="These details can fill cold-email template variables." />
      <form
        className="card grid max-w-xl gap-4 p-4 sm:p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          await updateProfile({
            name,
            profile: { phone, location, linkedinUrl, githubUrl, portfolioUrl, resumeUrl },
          })
          await refresh()
          notify('Profile updated')
        }}
      >
        <Field label="Name" id="name">
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Email" id="email">
          <Input id="email" value={user?.email ?? ''} disabled />
        </Field>
        <Field label="Phone" id="phone">
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="Location" id="loc">
          <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="LinkedIn URL" id="li">
          <Input id="li" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
        </Field>
        <Field label="GitHub URL" id="gh">
          <Input id="gh" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
        </Field>
        <Field label="Portfolio URL" id="pf">
          <Input id="pf" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} />
        </Field>
        <Field label="Resume URL" id="cv">
          <Input id="cv" value={resumeUrl} onChange={(e) => setResumeUrl(e.target.value)} />
        </Field>
        <Button type="submit">Save profile</Button>
      </form>
      <form
        className="card grid max-w-xl gap-4 p-4 sm:p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          await changePassword({ currentPassword, newPassword })
          setCurrentPassword('')
          setNewPassword('')
          notify('Password changed')
        }}
      >
        <h2 className="text-sm font-semibold">Change password</h2>
        <Field label="Current password" id="cur">
          <Input id="cur" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </Field>
        <Field label="New password" id="nw">
          <Input id="nw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
        </Field>
        <Button type="submit" variant="secondary">
          Update password
        </Button>
      </form>
    </div>
  )
}
