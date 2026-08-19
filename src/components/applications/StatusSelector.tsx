import { STATUSES } from '@/lib/constants'
import { Select } from '@/components/common/FormField'
import { labelize } from '@/lib/constants'

export function StatusSelector({
  value,
  onChange,
  id = 'status',
}: {
  value: string
  onChange: (status: string) => void
  id?: string
}) {
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {labelize(s)}
        </option>
      ))}
    </Select>
  )
}
