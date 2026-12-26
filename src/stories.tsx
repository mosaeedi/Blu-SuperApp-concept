import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { pendingPopup } from './announcements'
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
const badges = stories.slice(0, 3)
const cover = (story: Story) => './stories/' + story.image + '-cover.webp'
const artwork = (story: Story) => './stories/' + story.image + '.webp'

// The gift and covers share a single tap target. Keep the reveal independent
// of tab remounts, and wait for the welcome promotion to leave the screen.
export function ClubEntry() {
  const { a, phone, route, go, open } = useApp()
  const unseen = stories.findIndex((s) => !a.seenClubStories.includes(s.id))
  const blocked = !!pendingPopup(a, route.page)
  const key = 'blu-intro:' + phone + ':' + stories.map((s) => s.id).join(',')
  const [intro, setIntro] = useState(
    () =>
      unseen >= 0 &&
      !sessionStorage.getItem(key) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const canvas = useRef<HTMLCanvasElement>(null)
  const [unwrapped, setUnwrapped] = useState(false)
  useEffect(() => {
    if (!intro || blocked || !canvas.current) return
    const node = canvas.current
    const ctx = node.getContext('2d')!
    const sprite = new Image()
    sprite.src = './stories/unwrap.webp'
    let disposed = false,
      raf = 0
    const covers = badges.map((s) => {
      const image = new Image()
      image.src = cover(s)
      return image.decode()
    })
    Promise.all([sprite.decode(), ...covers])
      .then(() => {
        if (disposed) return
        const start = performance.now() + 320
        node.classList.add('ready')
        let fading = false
        sessionStorage.setItem(key, '1')
        function draw(now: number) {
          const t = now - start
          const progress = Math.min(1, Math.max(0, (t + 90) / 860))
          const frame = Math.round(159 * progress ** 2 * (3 - 2 * progress))
          ctx.clearRect(0, 0, 144, 144)
          ctx.drawImage(
            sprite,
            (frame % 16) * 144,
            Math.floor(frame / 16) * 144,
            144,
            144,
            0,
            0,
            144,
            144,
          )
          if (t >= 650 && !fading) {
            fading = true
            setUnwrapped(true)
          }
          if (t < 770) raf = requestAnimationFrame(draw)
        }
        draw(performance.now())
      })
      .catch(() => {
        if (!disposed) setIntro(false)
      })
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
    }
  }, [blocked, intro, key])
  if (unseen < 0)
    return (
      <button className="gift" aria-label="بلوکلاب" onClick={() => go('club')}>
        <img src="./bluclub-gift-still.webp" alt="" />
      </button>
    )
  return (
    <button
      aria-label="تازه‌های بلوکلاب"
      className={'story-entry' + (intro ? ' introducing' : '') + (unwrapped ? ' unwrapped' : '')}
      onClick={() => {
        setIntro(false)
        open('story', String(unseen))
      }}
      dir="ltr"
    >
      {intro && (
        <span className="gift">
          <canvas width="144" height="144" ref={canvas} />
        </span>
      )}
      {[...badges.slice(1), badges[0]].map((s, i) => (
        <img
          src={cover(s)}
          alt=""
          key={s.id}
          draggable={false}
          style={{
            zIndex: badges.length - i,
            transitionDelay: 40 + i * 155 + 'ms',
          }}
          onTransitionEnd={i === badges.length - 1 ? () => setIntro(false) : undefined}
        />
      ))}
    </button>
  )
}

export function ClubReplay() {
  const { open } = useApp()
  if (!stories.length) return null
  return (
    <section className="club-replay">
      <div className="between">
        <h2>تازه‌های بلوکلاب</h2>
        <button onClick={() => open('story', '0')}>پخش همه</button>
      </div>
      <div>
        {stories.map((s, i) => (
          <button key={s.id} onClick={() => open('story', String(i))}>
            <img alt="" src={cover(s)} />
            {s.label}
          </button>
        ))}
      </div>
    </section>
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
  const { a, save, go, close } = useApp()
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
    if (ready && !a.seenClubStories.includes(s.id))
      save({ seenClubStories: [...a.seenClubStories, s.id] })
  }, [s, ready, a.seenClubStories, save])
  function move(delta: number) {
    const target = index + delta
    if (target >= stories.length) return close()
    if (target < 0) return
    setReady(false)
    setIndex(target)
  }
  function skip() {
    save({
      seenClubStories: [...new Set([...a.seenClubStories, ...stories.map((s) => s.id)])],
    })
    go('club')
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
      <button className="story-skip" onClick={skip}>
        رد کردن و رفتن به بلوکلاب
      </button>
    </div>
  )
}
