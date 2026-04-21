import { useState, useEffect, useRef } from 'react'

const PRESETS = {
  focus:  { label: 'Focus',  minutes: 25 },
  break:  { label: 'Break',  minutes: 5  },
  custom: { label: 'Custom', minutes: null },
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function format(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${pad(m)}:${pad(s)}`
}

export default function Timer() {
  const [mode, setMode] = useState('focus')
  const [customMinutes, setCustomMinutes] = useState(10)
  const [customInput, setCustomInput] = useState('10')
  const [totalSeconds, setTotalSeconds] = useState(25 * 60)
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            return 0
          }
          return r - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  function switchMode(newMode) {
    setRunning(false)
    setMode(newMode)
    if (newMode !== 'custom') {
      const secs = PRESETS[newMode].minutes * 60
      setTotalSeconds(secs)
      setRemaining(secs)
    } else {
      const secs = customMinutes * 60
      setTotalSeconds(secs)
      setRemaining(secs)
    }
  }

  function applyCustomDuration() {
    const mins = Math.max(1, Math.min(180, parseInt(customInput, 10) || 1))
    setCustomInput(String(mins))
    setCustomMinutes(mins)
    const secs = mins * 60
    setTotalSeconds(secs)
    setRemaining(secs)
    setRunning(false)
  }

  function handleCustomKey(e) {
    if (e.key === 'Enter') applyCustomDuration()
  }

  function handleReset() {
    setRunning(false)
    setRemaining(totalSeconds)
  }

  const isFinished = remaining === 0
  const progress = totalSeconds > 0 ? 1 - remaining / totalSeconds : 0

  const modeClass = `mode-${mode}`
  const startLabel = running ? 'Pause' : remaining === totalSeconds ? 'Start' : 'Resume'

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-icon teal">⏱</div>
        <h2>Focus Timer</h2>
      </div>

      <div className="timer-mode-tabs">
        {Object.entries(PRESETS).map(([key, { label }]) => (
          <button
            key={key}
            className={`timer-tab ${key}-tab${mode === key ? ' active' : ''}`}
            onClick={() => switchMode(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'custom' && (
        <div className="custom-duration-row">
          <label htmlFor="custom-mins">Duration</label>
          <input
            id="custom-mins"
            type="number"
            className="custom-duration-input"
            value={customInput}
            min={1}
            max={180}
            onChange={e => setCustomInput(e.target.value)}
            onKeyDown={handleCustomKey}
          />
          <label>min</label>
          <button className="btn-set" onClick={applyCustomDuration}>Set</button>
        </div>
      )}

      <div className="timer-display-wrapper">
        <div className={`timer-display ${modeClass}${running ? ' running' : ''}${isFinished ? ' finished' : ''}`}>
          {format(remaining)}
        </div>
        <div className="timer-label">
          {mode === 'focus' ? '25 min focus' : mode === 'break' ? '5 min break' : `${customMinutes} min custom`}
        </div>
      </div>

      <div className="timer-track">
        <div className={`timer-track-fill ${modeClass}`} style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="timer-controls">
        <button
          className={`btn-timer-start ${modeClass}`}
          onClick={() => setRunning(r => !r)}
          disabled={isFinished}
        >
          {startLabel}
        </button>
        <button
          className="btn-ghost"
          onClick={handleReset}
          disabled={remaining === totalSeconds && !running}
        >
          Reset
        </button>
      </div>

      {isFinished && (
        <p className="timer-done-msg">
          {mode === 'focus'  && 'Focus session complete — time for a break!'}
          {mode === 'break'  && "Break's over — back to focus!"}
          {mode === 'custom' && 'Session complete!'}
        </p>
      )}
    </div>
  )
}
