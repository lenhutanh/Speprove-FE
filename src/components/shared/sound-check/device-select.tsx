import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const DEFAULT_DEVICE = 'default'

interface DeviceSelectProps {
  label: string
  /** The name of the choice that follows the computer */
  defaultName: string
  devices: MediaDeviceInfo[]
  /** Null follows the computer */
  value: string | null
  onChange: (deviceId: string | null) => void
  disabled?: boolean
}

export function DeviceSelect({
  label,
  defaultName,
  devices,
  value,
  onChange,
  disabled,
}: DeviceSelectProps) {
  const isListed = devices.some(({ deviceId }) => deviceId === value)

  return (
    <Select
      value={value && isListed ? value : DEFAULT_DEVICE}
      onValueChange={(next) => onChange(next === DEFAULT_DEVICE ? null : next)}
      disabled={disabled}
    >
      <SelectTrigger aria-label={label} size='touch' className='w-full'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={DEFAULT_DEVICE}>{defaultName}</SelectItem>
        {devices.map((device, index) => (
          <SelectItem key={device.deviceId} value={device.deviceId}>
            {device.label || `Thiết bị ${index + 1}`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
