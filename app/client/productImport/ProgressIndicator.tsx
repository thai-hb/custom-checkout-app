/**
 * Progress indicator cho 3 bước import
 */
interface ProgressIndicatorProps {
  step?: string
  success?: boolean
}

export function ProgressIndicator({ step, success }: ProgressIndicatorProps) {
  const steps = [
    {
      number: 1,
      label: 'Fetch',
      isActive: step === 'fetched' || step === 'converted',
      isCompleted: step === 'fetched' || step === 'converted',
    },
    {
      number: 2,
      label: 'Convert',
      isActive: step === 'converted',
      isCompleted: step === 'converted',
    },
    {
      number: 3,
      label: 'Import',
      isActive: success,
      isCompleted: success,
    },
  ]

  return (
    <div className="mb-6 flex gap-4 items-center">
      {steps.map((s) => (
        <div
          key={s.number}
          className={`py-2 px-4 rounded font-bold ${s.isCompleted ? 'bg-green-dark' : s.isActive ? 'bg-blue-dark' : 'bg-gray-light'} ${s.isCompleted || s.isActive ? 'text-white' : 'text-gray-600'}`}
        >
          {s.number}. {s.label} {s.isCompleted ? '✓' : s.isActive ? '...' : ''}
        </div>
      ))}
    </div>
  )
}
