import { animateHalo } from './halo'
import { useEffect, useRef, useState } from 'react'
import { Art, AssistantIcon, useApp } from './ui'

type Phase = 'waiting' | 'playing' | 'done'
type Props = { title: string; body: string; cta: string; question: string }

// Reveal whole graphemes in one text node so Persian letters keep joining.
function Typed({
  text,
  start,
  end,
  phase,
}: {
  text: string
  start: number
  end: number
  phase: Phase
}) {
  const [length, setLength] = useState(0)
  useEffect(() => {
    if (phase !== 'playing') return
    const parts = Array.from(new Intl.Segmenter('fa').segment(text))
    let weight = 0
    const times = parts.map(({ segment }, index) => {
      if (index) weight += segment === ' ' ? 1.55 : 0.96 + 0.23 * Math.sin(index * 7.7)
      return weight
    })
    const origin = performance.now() + start
    const due = times.map((time) => origin + (time / (weight || 1)) * (end - start))
    let i = 0
    let timer: number
    function next() {
      const now = performance.now()
      while (i < parts.length && due[i] <= now) i++
      setLength(parts[i]?.index ?? text.length)
      if (i < parts.length) timer = window.setTimeout(next, due[i] - now)
    }
    next()
    return () => clearTimeout(timer)
  }, [text, start, end, phase])

  if (phase === 'done') return <span className="typed">{text}</span>
  return (
    <span className="typed" data-copy={text}>
      <span className={length && length < text.length ? 'typing' : ''}>
        {text.slice(0, length)}
      </span>
    </span>
  )
}

export function Banner({ title, body, cta, question }: Props) {
  const { ask } = useApp()
  const halo = useRef<HTMLCanvasElement>(null)
  const ref = useRef<HTMLButtonElement>(null)
  const [phase, setPhase] = useState<Phase>('waiting')
  useEffect(() => {
    if (phase === 'playing' && halo.current) return animateHalo(halo.current)
  }, [phase])
  useEffect(() => {
    const card = ref.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (
      motion.matches ||
      !('Segmenter' in Intl) ||
      !('IntersectionObserver' in window) ||
      card.closest('[inert], .returning, .glass-return')
    ) {
      setPhase('done')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.5)) {
          observer.disconnect()
          setPhase('playing')
        }
      },
      { threshold: 0.5, rootMargin: '0px 0px -80px' },
    )
    observer.observe(card)
    const finish = () => {
      observer.disconnect()
      setPhase('done')
    }
    motion.addEventListener('change', finish)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', finish)
    }
  }, [])
  return (
    <button
      ref={ref}
      className={'ai-banner ' + phase}
      aria-label={[title, body, cta].join(' ')}
      onClick={() => ask(question)}
    >
      {phase === 'playing' && (
        <canvas
          ref={halo}
          width={708}
          height={236}
          className="halo"
          aria-hidden="true"
          onAnimationEnd={() => setPhase('done')}
        />
      )}
      <b>
        <AssistantIcon size={18} />
        <Typed text={title} start={220} end={1650} phase={phase} />
      </b>
      <small>
        <Typed text={body} start={220} end={2250} phase={phase} />
      </small>
      <span className="banner-action">
        <span>{cta}</span>
        <Art name="aiArrow" />
      </span>
    </button>
  )
}
