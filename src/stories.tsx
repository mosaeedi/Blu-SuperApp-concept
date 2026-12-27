import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { data, fa } from './model'
import { Art, useApp } from './ui'

// An empty campaign list leaves the wrapped gift as a direct link to BluClub.
type Story = {
  id: string
  image: string
  label: string
  tag: string
  title: string
  body: string
  action: string
  bg: string
  pastel: string
  accent: string
  cost: string
  steps: string[]
  cta: string
  reward: string | null
}
const stories: Story[] = data.clubStories
const cover = (story: Story) => './stories/' + story.image + '-cover.webp'
const artwork = (story: Story) => './stories/' + story.image + '.webp'

function useNextStory() {
  const { a, open } = useApp()
  const next = stories.findIndex((story) => !a.seenClubStories.includes(story.id))
  const index = Math.max(0, next)
  return { index, story: stories[index], play: () => open('story', String(index)), replay: next === -1 }
}

function StoryButton({ start }: { start: number }) {
  const { open } = useApp()
  const [current, setCurrent] = useState(start)
  const [loaded, setLoaded] = useState<number>()
  const incoming = useRef<HTMLImageElement>(null)
  const next = (current + 1) % stories.length

  function playVisible() {
    // During a dissolve, open whichever cover is more visible.
    const showingNext = incoming.current && Number(getComputedStyle(incoming.current).opacity) >= 0.5
    open('story', String(showingNext ? next : current))
  }

  return (
    <button className="story-entry" aria-label="تازه‌های بلوکلاب" onClick={playVisible}>
      <span key={current} className={'story-covers' + (loaded === next ? ' ready' : '')}>
        <img alt="" src={cover(stories[current])} />
        {stories.length > 1 && (
          <img
            className="incoming-cover"
            ref={incoming}
            alt=""
            src={cover(stories[next])}
            onLoad={() => setLoaded(next)}
            onAnimationEnd={() => setCurrent(next)}
          />
        )}
      </span>
    </button>
  )
}

export function ClubEntry() {
  const { go, a } = useApp()
  const { story, index } = useNextStory()
  return (
    <div className="club-entry" dir="ltr">
      <button className="gift" aria-label="بلوکلاب" onClick={() => go('club')}>
        <Art name="clubWrapped" />
      </button>
      {story && <StoryButton key={a.seenClubStories.join(',')} start={index} />}
    </div>
  )
}

export function ClubReplay() {
  const { story, play, replay } = useNextStory()
  if (!story) return null
  return (
    <button className="club-replay" onClick={play}>
      <img alt="" src={cover(story)} />
      <strong>تازه‌های بلوکلاب</strong>
      <span>{replay ? 'پخش دوباره' : 'تماشا'}</span>
    </button>
  )
}

function StoryDetail({ story: s, back }: { story: Story; back: () => void }) {
  const { open, go, a } = useApp()
  const reward = data.rewards.findIndex((r) => r.icon === s.reward)
  const earned = !s.reward && a.transactions.some((t) => t.icon === 'bill')
  return (
    <div className="story-detail">
      <header>
        <button className="circle" aria-label="بازگشت به استوری" onClick={back}>
          <Art name="close" />
        </button>
        جزئیات پیشنهاد
      </header>
      <div className="story-summary" style={{ background: '#' + s.pastel }}>
        <img src={artwork(s)} alt="" />
        <div>
          {s.tag}
          <strong>{s.cost}</strong>
        </div>
      </div>
      <h2>{s.title}</h2>
      <p>{s.body}</p>
      <h3>{s.reward ? 'روش استفاده' : 'روش دریافت'}</h3>
      {s.steps.map((step, i) => (
        <div className="story-step" key={step}>
          <b style={{ background: '#' + s.pastel, color: '#' + s.accent }}>{fa(i + 1)}</b>
          {step}
        </div>
      ))}
      <button
        className="primary"
        onClick={() =>
          earned ? go('club') : s.reward ? open('reward', String(reward)) : open('bill')
        }
      >
        {earned ? 'هدیه رو گرفتی • رفتن به بلوکلاب' : s.cta}
      </button>
    </div>
  )
}

export function ClubViewer({ start }: { start: number }) {
  const { a, save, close } = useApp()
  const [index, setIndex] = useState(start)
  const [detail, setDetail] = useState(false)
  const [holding, setHolding] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const [ready, setReady] = useState(false)
  const down = useRef({ x: 0, y: 0, time: 0 })
  const s = stories[index]
  useEffect(() => {
    function changed() {
      setHidden(document.hidden)
      setHolding(false)
    }
    document.addEventListener('visibilitychange', changed)
    return () => document.removeEventListener('visibilitychange', changed)
  }, [])
  useEffect(() => {
    // The text and actions are available immediately. Only autoplay waits for the image.
    if (!a.seenClubStories.includes(s.id)) save({ seenClubStories: [...a.seenClubStories, s.id] })
  }, [s.id, a.seenClubStories, save])
  function move(delta: number) {
    const target = index + delta
    if (target >= stories.length) return close()
    if (target < 0) return
    setReady(false)
    setIndex(target)
  }
  function end(e: PointerEvent<HTMLButtonElement>, delta: number) {
    setHolding(false)
    const dx = e.clientX - down.current.x,
      dy = e.clientY - down.current.y
    if (dy > 70 && dy > Math.abs(dx)) close()
    else if (Math.abs(dx) > 40) move(dx > 0 ? 1 : -1)
    else if (performance.now() - down.current.time < 300 && Math.abs(dy) < 15) move(delta)
  }
  if (detail) return <StoryDetail story={s} back={() => setDetail(false)} />
  return (
    <div
      className="story-view"
      style={{ backgroundColor: '#' + s.bg }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(1)
        if (e.key === 'ArrowRight') move(-1)
      }}
    >
      <img
        key={s.id}
        className="story-art"
        alt=""
        src={artwork(s)}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
      />
      <div className="story-tracks">
        {stories.map((item, i) => (
          <span key={item.id}>
            {i < index ? (
              <i />
            ) : i === index ? (
              <i
                className="elapsed"
                style={{
                  animationPlayState: holding || hidden || !ready ? 'paused' : 'running',
                }}
                onAnimationEnd={() => move(1)}
              />
            ) : null}
          </span>
        ))}
      </div>
      <header>
        <span className="story-logo">
          <img src="./bluclub-gift-still.webp" alt="" />
        </span>
        <div>
          <b>بلوکلاب</b>
          <small>{s.tag}</small>
        </div>
        <button aria-label="بستن" onClick={close}>
          <Art name="close" />
        </button>
      </header>
      <div className="story-message" key={s.id + '-text'} aria-live="polite">
        <h2>{s.title}</h2>
        <p>{s.body}</p>
      </div>
      {[-1, 1].map((delta) => (
        <button
          key={delta}
          className={'story-tap ' + (delta === 1 ? 'next' : 'previous')}
          aria-label={delta === 1 ? 'استوری بعدی' : 'استوری قبلی'}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            down.current = {
              x: e.clientX,
              y: e.clientY,
              time: performance.now(),
            }
            setHolding(true)
          }}
          onPointerCancel={() => setHolding(false)}
          onPointerUp={(e) => end(e, delta)}
          onClick={(e) => {
            if (e.detail === 0) move(delta)
          }}
        />
      ))}
      <button className="story-action" onClick={() => setDetail(true)}>
        {s.action}
      </button>
    </div>
  )
}
