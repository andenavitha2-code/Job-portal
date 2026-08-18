import { APPLICATION_STAGES, type ApplicationStage } from '@/types'

interface StageTrackerProps {
  stage: ApplicationStage
  compact?: boolean
}

export function StageTracker({ stage, compact = false }: StageTrackerProps) {
  const isRejected = stage === 'Rejected'
  const currentIndex = APPLICATION_STAGES.indexOf(stage)

  if (isRejected) {
    return (
      <div>
        <div className="stage-track mb-1.5">
          {APPLICATION_STAGES.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <span className="stage-dot rejected" />
              {i < APPLICATION_STAGES.length - 1 && <span className="stage-line" />}
            </div>
          ))}
        </div>
        {!compact && (
          <p className="text-xs font-medium text-rose-600">Application not moving forward</p>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="stage-track mb-1.5">
        {APPLICATION_STAGES.map((s, i) => {
          const filled = i < currentIndex
          const current = i === currentIndex
          return (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <span
                className={`stage-dot ${filled ? 'filled' : ''} ${current ? 'current' : ''}`}
                title={s}
              />
              {i < APPLICATION_STAGES.length - 1 && (
                <span className={`stage-line ${filled ? 'filled' : ''}`} />
              )}
            </div>
          )
        })}
      </div>
      {!compact && (
        <div className="flex justify-between text-[10px] text-ink-400 font-medium uppercase tracking-wide">
          {APPLICATION_STAGES.map((s) => (
            <span
              key={s}
              className={s === stage ? 'text-amber-650 font-semibold' : ''}
              style={{ width: `${100 / APPLICATION_STAGES.length}%` }}
            >
              {compact ? '' : s.split(' ')[0]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
