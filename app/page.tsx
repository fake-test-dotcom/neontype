'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

const SAMPLE_WORDS = [
  'neon', 'velocity', 'glow', 'battle', 'keyboard', 'react', 'next', 'speed', 'challenge',
  'typing', 'leaderboard', 'streak', 'combo', 'flash', 'pulse', 'accuracy', 'rhythm', 'swift',
  'display', 'score', 'local', 'storage', 'offline', 'arena', 'champion', 'sprint', 'focus',
  'precision', 'neonlight', 'synth', 'cyber', 'retro', 'flicker', 'bounce', 'spark', 'ignite'
]

function makeText(wordCount = 40) {
  const words: string[] = []
  for (let i = 0; i < wordCount; i++) {
    words.push(SAMPLE_WORDS[Math.floor(Math.random() * SAMPLE_WORDS.length)])
  }
  return words.join(' ')
}

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function HomePage() {
  const [text, setText] = useState(() => makeText(40))
  const [input, setInput] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finishedAt, setFinishedAt] = useState<number | null>(null)
  const [timeLimit, setTimeLimit] = useState(60)
  const [timeLeft, setTimeLeft] = useState(timeLimit)
  const [running, setRunning] = useState(false)
  const [difficulty, setDifficulty] = useState<'short' | 'normal' | 'long'>('normal')
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [rgbColor, setRgbColor] = useState({ r: 100, g: 200, b: 255 })

  const chars = useMemo(() => text.split(''), [text])

  const correctChars = useMemo(() => {
    let c = 0
    const minLen = Math.min(input.length, text.length)
    for (let i = 0; i < minLen; i++) if (input[i] === text[i]) c++
    return c
  }, [input, text])

  const errors = Math.max(0, input.length - correctChars)
  const accuracy = input.length === 0 ? 100 : Math.max(0, (correctChars / input.length) * 100)
  const elapsed = startedAt ? ((finishedAt ?? Date.now()) - startedAt) / 1000 : 0
  const wpm = elapsed > 0 ? Math.round((correctChars / 5) / (elapsed / 60)) : 0
  const cpm = elapsed > 0 ? Math.round((correctChars) / (elapsed / 60)) : 0

  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
    try {
      const raw = localStorage.getItem('tsb_leaderboard')
      if (raw) setLeaderboard(JSON.parse(raw))
    } catch {}
  }, [])

  useEffect(() => {
    const t = difficulty === 'short' ? 30 : difficulty === 'long' ? 120 : 60
    setTimeLimit(t)
    setTimeLeft(t)
  }, [difficulty])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setRunning(false)
          setFinishedAt(Date.now())
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    if (!startedAt) {
      setStartedAt(Date.now())
      setRunning(true)
    }
    if (timeLeft <= 0) return
    setInput(val)

    // RGB splash effect — shift colors each keystroke
    setRgbColor(prev => ({
      r: (prev.r + 80 + Math.random() * 50) % 255,
      g: (prev.g + 60 + Math.random() * 50) % 255,
      b: (prev.b + 100 + Math.random() * 50) % 255
    }))
  }

  function handleRestart() {
    setText(makeText(difficulty === 'short' ? 20 : difficulty === 'long' ? 80 : 40))
    setInput('')
    setStartedAt(null)
    setFinishedAt(null)
    setTimeLeft(timeLimit)
    setRunning(false)
    inputRef.current?.focus()
  }

  function saveScore(name: string) {
    const entry = { name: name || 'Anon', wpm, cpm, accuracy: Math.round(accuracy), date: new Date().toISOString() }
    const arr = [entry, ...leaderboard].slice(0, 20)
    setLeaderboard(arr)
    localStorage.setItem('tsb_leaderboard', JSON.stringify(arr))
  }

  function clearLeaderboard() {
    setLeaderboard([])
    localStorage.removeItem('tsb_leaderboard')
  }

  function renderHighlightedText() {
    const elements: React.ReactNode[] = []
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i]
      let cls = 'text-white/90'
      if (i < input.length) cls = input[i] === ch ? 'text-green-300' : 'text-rose-400'
      if (i === input.length) cls += ' underline'
      elements.push(<span key={i} className={`${cls} select-none`}>{ch}</span>)
    }
    return elements
  }

  const [name, setName] = useState('')

  const backgroundStyle = {
    background: `radial-gradient(circle at 50% 50%, rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.35), rgba(0,0,0,0.9) 80%)`,
    transition: 'background 0.5s ease',
  }

  return (
    <main className="min-h-screen text-slate-200 p-6 flex flex-col items-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight neon-title">Typing Speed Battle</h1>
          <div className="text-right text-xs opacity-70">Offline • RGB Neon Mode</div>
        </header>

        <section className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-5 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex gap-3 items-center">
                <div className="px-3 py-1 rounded-lg bg-white/10">Time: {formatTime(timeLeft)}</div>
                <div className="px-3 py-1 rounded-lg bg-white/10">WPM: {wpm}</div>
                <div className="px-3 py-1 rounded-lg bg-white/10">Acc: {Math.round(accuracy)}%</div>
              </div>

              <div className="flex gap-2 items-center">
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)} className="bg-transparent border rounded px-2 py-1">
                  <option value="short">Sprint — 30s</option>
                  <option value="normal">Standard — 60s</option>
                  <option value="long">Marathon — 120s</option>
                </select>
                <button onClick={handleRestart} className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500/70 to-indigo-500/70 text-white font-semibold neon-btn">
                  Restart
                </button>
              </div>
            </div>

            <div className="mb-4 p-4 rounded-lg bg-black/60 border border-white/10 text-lg leading-7 neon-text overflow-hidden" style={{ minHeight: 120 }}>
              <div className="break-words font-mono text-sm">{renderHighlightedText()}</div>
            </div>

            <div className="flex gap-3 items-center mb-3">
              <input
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                placeholder="Start typing here..."
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/10 focus:outline-none font-mono text-lg"
                autoComplete="off"
                spellCheck={false}
              />
              <div className="w-56 p-3 rounded-lg bg-white/10 border border-white/10 text-right">
                <div className="text-xs opacity-70">Stats</div>
                <div className="font-mono text-xl">{cpm} CPM</div>
                <div className="text-sm opacity-80">Errors: {errors}</div>
              </div>
            </div>

            {timeLeft <= 0 && (
              <div className="flex gap-2 items-center">
                <div className="text-sm">Time's up!</div>
                <input className="px-2 py-1 rounded bg-white/10 text-sm" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
                <button onClick={() => { saveScore(name); setName(''); }} className="px-3 py-1 rounded bg-emerald-500/70 text-sm">Save</button>
                <button onClick={handleRestart} className="px-3 py-1 rounded bg-white/10 text-sm">Replay</button>
              </div>
            )}
          </div>

          <aside className="p-5 rounded-2xl bg-white/10 border border-white/10 shadow-inner">
            <h3 className="text-lg font-semibold neon-sub mb-2">Leaderboard</h3>
            <div className="space-y-2 max-h-72 overflow-auto">
              {leaderboard.length === 0 && <div className="text-sm opacity-70">No scores yet.</div>}
              {leaderboard.map((row: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-md bg-black/40">
                  <div>
                    <div className="font-semibold">{row.name}</div>
                    <div className="text-xs opacity-70">{new Date(row.date).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono">{row.wpm} WPM</div>
                    <div className="text-xs opacity-70">{row.accuracy}%</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button onClick={() => { navigator.clipboard?.writeText(JSON.stringify(leaderboard)) }} className="px-3 py-2 rounded bg-white/10 text-sm">Export</button>
              <button onClick={() => { if (confirm('Clear local leaderboard?')) clearLeaderboard() }} className="px-3 py-2 rounded bg-rose-600/60 text-sm">Clear</button>
            </div>
          </aside>
        </section>

        <footer className="mt-8 text-center text-xs opacity-60">
         © 2025 ar19n. All rights reserved.
        </footer>
      </div>

      <style jsx>{`
        .neon-title {
          color: #e9f5ff;
          text-shadow: 0 0 6px #7cf, 0 0 20px #8ff, 0 0 40px #6ef;
        }
        .neon-btn { box-shadow: 0 6px 18px rgba(99,102,241,0.18); }
        .neon-text { text-shadow: 0 0 6px rgba(140, 230, 255, 0.12); }
        .neon-sub { text-shadow: 0 0 10px rgba(140,200,255,0.08); }
      `}</style>
    </main>
  )
}
