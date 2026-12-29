import { SENSOR_COLORS, type Sensor } from '@/data/sensors'

export function SensorBadge({ sensor }: { sensor: Sensor }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
      <span
        aria-hidden="true"
        className="size-2 rounded-full"
        style={{ backgroundColor: SENSOR_COLORS[sensor] }}
      />
      {sensor}
    </span>
  )
}
