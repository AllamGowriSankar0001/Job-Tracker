const KNOWN_VARS = [
  'recipientName',
  'companyName',
  'jobTitle',
  'senderName',
  'senderEmail',
  'linkedinUrl',
  'portfolioUrl',
] as const

export type TemplateVars = Partial<Record<(typeof KNOWN_VARS)[number], string>>

export function extractTemplateVariables(text: string): string[] {
  const found = new Set<string>()
  const re = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    found.add(match[1])
  }
  return [...found]
}

export function replaceTemplateVariables(text: string, vars: TemplateVars): string {
  return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const value = vars[key as keyof TemplateVars]
    return value ?? ''
  })
}

export { KNOWN_VARS }
