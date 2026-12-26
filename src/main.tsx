import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn'
import { digits, fa, lookup, storageKey, record, id, type Account } from './model'
import { Art, Status, Ctx, tabs, Dock, type AppState, type Sheet, type Route } from './ui'
import { Overview } from './overview'
import { Activity, Order, Details } from './payments'
import { Profile, Club, Plans, Tier, Checkout, MembershipSheet } from './membership'
import { Chat, Recent } from './chat'
import './styles.css'
import './overview.css'
import './details.css'
import './chat.css'

function Login({ login }: { login: (n: string) => void }) {
  const [phone, setPhone] = useState(''),
    [otp, setOtp] = useState(''),
    [sent, setSent] = useState(false),
    [error, setError] = useState(false),
    [seconds, setSeconds] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (sent && seconds) {
      const t = setTimeout(() => setSeconds(seconds - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [sent, seconds])
  function send() {
    setSent(true)
    setError(false)
    setOtp('')
    setSeconds(60)
    input.current?.focus()
  }
  function verify(value: string) {
    if (value === '111111') login(digits(phone))
    else {
      setError(true)
      setOtp('')
      input.current?.focus()
    }
  }
  function edit() {
    setSent(false)
    setError(false)
    setOtp('')
  }
  return (
    <div className="login scroller">
      <Status light />
      <div className="login-head">
        <Art name="logo" />
        {sent && (
          <button className="circle" aria-label="بازگشت" onClick={edit}>
            <Art name="back" />
          </button>
        )}
      </div>
      <div className="welcome-art">
        <Art name="portfolioPlot" />
        {sent ? (
          <Art name="cheque" className="float-card" />
        ) : (
          <div className="intro-stack">
            <div className="intro-back" />
            <div className="intro-front">
              <Art name="logo" />
              <Art name="lovely" />
              <Art name="assistant" />
            </div>
          </div>
        )}
      </div>
      <form
        key={String(sent)}
        onSubmit={(e) => {
          e.preventDefault()
          if (sent && otp.length === 6) verify(otp)
          else if (!sent && digits(phone)) send()
        }}
      >
        <h1>{sent ? 'کد تأیید رو وارد کن' : 'به بلو خوش اومدی'}</h1>
        {sent ? (
          <>
            <p>
              برای ورود با شماره <b dir="ltr">{fa(phone)}</b>{' '}
              <button type="button" className="link" onClick={edit}>
                ویرایش
              </button>
            </p>
            <label className={'otp ' + (error ? 'error' : '')} dir="ltr">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={i === otp.length ? 'next' : ''}>
                  {fa(otp[i] || '')}
                </span>
              ))}
              <input
                aria-label="کد تأیید"
                autoFocus
                ref={input}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => {
                  const code = digits(e.target.value).slice(0, 6)
                  setError(false)
                  setOtp(code)
                  if (code.length === 6) verify(code)
                }}
              />
            </label>
            {error ? (
              <p role="alert">کد اشتباهه. دوباره امتحان کن.</p>
            ) : (
              <p>
                کد ورود آزمایشی <strong dir="ltr">111111</strong>
              </p>
            )}
            <button type="button" className="link resend" disabled={seconds > 0} onClick={send}>
              ارسال مجدد کد {seconds > 0 && 'تا ' + fa(seconds) + ' ثانیه دیگر'}
            </button>
          </>
        ) : (
          <>
            <p>برای ورود یا ثبت‌نام، شماره موبایلت رو وارد کن.</p>
            <label className="field">
              شماره موبایل
              <input
                type="tel"
                dir="ltr"
                autoComplete="off"
                placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d٠-٩۰-۹+ ()-]/g, '').slice(0, 28))}
              />
            </label>
            <small>
              نسخه نمایشی · با هر شماره‌ای امتحان کن. پیامکی فرستاده نمی‌شه و همه‌چیز روی همین دستگاه
              می‌مونه.
            </small>
          </>
        )}
        <button className="primary" disabled={sent ? otp.length !== 6 : !digits(phone)}>
          {sent ? 'ورود به بلو' : 'دریافت کد تأیید'}
        </button>
      </form>
    </div>
  )
}

const rootRoute: Route = { page: 'home' }
const screens = {
  activity: Activity,
  order: Order,
  profile: Profile,
  club: Club,
  plans: Plans,
  tier: Tier,
  checkout: Checkout,
  chat: Chat,
  recent: Recent,
  support: Chat,
}
function App() {
  const [phone, setPhone] = useState(() => sessionStorage.getItem('blu-session') || '')
  const [a, setAccount] = useState(() => lookup(phone))
  const [bank, setBank] = useState(0)
  const [darkSystem, setDarkSystem] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const theme = matchMedia('(prefers-color-scheme: dark)')
    const update = () => setDarkSystem(theme.matches)
    theme.addEventListener('change', update)
    return () => theme.removeEventListener('change', update)
  }, [])
  const [sheet, setSheet] = useState<Sheet>()
  const [toast, setToast] = useState('')
  const [route, setRoute] = useState(rootRoute)
  const stack = useRef<{ route: Route; scroll: number }[]>([])
  const timer = useRef<number>(0)
  const panel = useRef<HTMLElement>(null),
    modal = useRef<HTMLDialogElement>(null)
  const scroll = useRef(0)
  const backwards = useRef(false)
  const latest = useRef(a)
  function notify(s: string) {
    setToast(s)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 2400)
  }
  function commit(next: Account, key = phone) {
    latest.current = next
    setAccount(next)
    try {
      localStorage.setItem(storageKey(key), JSON.stringify(next))
    } catch {
      notify('فضای ذخیره‌سازی دستگاه کافی نیست.')
    }
  }
  const save: AppState['save'] = (patch) => commit({ ...latest.current, ...patch })
  function login(n: string) {
    sessionStorage.setItem('blu-session', n)
    setPhone(n)
    commit(lookup(n), n)
    setBank(0)
    setRoute(rootRoute)
    history.replaceState({ blu: 0 }, '')
  }
  function logout() {
    sessionStorage.removeItem('blu-session')
    setPhone('')
    stack.current = []
    close()
    history.replaceState({ blu: 0 }, '')
  }
  function open(kind: string, value?: string) {
    setSheet({ kind, value })
  }
  function close() {
    setSheet(undefined)
  }
  const go: AppState['go'] = (page, param, replace = false) => {
    close()
    if (route.page === page && route.param === param) {
      panel.current?.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!replace) {
      stack.current.push({ route, scroll: panel.current?.scrollTop || 0 })
      history.pushState({ blu: stack.current.length }, '')
    }
    backwards.current = false
    scroll.current = 0
    setRoute({ page, param })
  }
  function pop() {
    close()
    const prev = stack.current.pop()
    backwards.current = true
    scroll.current = prev?.scroll || 0
    setRoute(prev?.route || rootRoute)
  }
  function back() {
    if (sheet) close()
    else if (stack.current.length) history.back()
    else pop()
  }
  useEffect(() => {
    history.replaceState({ blu: 0 }, '')
    function resize() {
      const v = window.visualViewport
      const w = document.documentElement.clientWidth,
        scale = w < 480 ? w / 390 : 1
      const h = (v?.height || innerHeight) / scale
      document.documentElement.style.setProperty('--scale', String(scale))
      document.documentElement.classList.toggle('compact', h < 610)
      document.documentElement.style.setProperty('--height', (w < 480 ? h : Math.min(h, 874)) + 'px')
      document.documentElement.style.setProperty('--offset', (v?.offsetTop || 0) + 'px')
    }
    resize()
    window.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('scroll', resize)
    return () => {
      window.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('scroll', resize)
    }
  }, [])
  useEffect(() => {
    function handle() {
      if (sheet) {
        close()
        history.pushState({ blu: stack.current.length }, '')
      } else pop()
    }
    window.addEventListener('popstate', handle)
    return () => window.removeEventListener('popstate', handle)
  }, [sheet])
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = scroll.current
  }, [route])
  useLayoutEffect(() => {
    if (sheet) modal.current?.showModal()
    else modal.current?.close()
  }, [sheet])
  function ask(q?: string) {
    go('chat', id() + (q ? '|' + q : ''))
  }
  const pay: AppState['pay'] = (entry, patch) => {
    const next = record(latest.current, entry, patch)
    if (!next) {
      notify('موجودی حساب کافی نیست')
      return
    }
    commit(next)
    open('success', next.transactions[0].id)
  }
  const main = tabs.some((t) => t === route.page)
  const Screen = main ? Overview : screens[route.page as keyof typeof screens]
  const chat = ['chat', 'support'].includes(route.page)
  const startY = useRef(0)
  return (
    <Ctx.Provider
      value={{ phone, a, save, go, back, open, close, notify, route, bank, setBank, ask, logout, pay }}
    >
      <div
        className={
          'device ' +
          (phone && (a.theme === 'تیره' || (a.theme === 'مطابق دستگاه' && darkSystem)) ? 'dark' : '')
        }
        dir="rtl"
      >
        {!phone ? (
          <Login login={login} />
        ) : (
          <>
            <main
              key={route.page + route.param}
              className={
                'page ' +
                route.page +
                (bank === 1 && route.page === 'wallet' ? ' red' : '') +
                (backwards.current ? ' returning' : '')
              }
            >
              {!main && <Status />}
              <section
                ref={panel}
                className={'scroller ' + (chat ? 'conversation' : '') + (main ? ' primary-page' : '')}
              >
                {main && (
                  <>
                    <div className="backdrop">
                      {route.page === 'home' && (
                        <>
                          <Art name="glow2" className="wash left-wash" />
                          <Art name="glow3" className="wash right-wash" />
                        </>
                      )}
                      {route.page === 'invest' && <Art name="investGlow" className="wash investing" />}
                      {route.page === 'everyday' && <Art name="shopGlow" className="wash shopping" />}
                    </div>
                    <Status
                      light={route.page === 'home'}
                      variant={
                        route.page === 'everyday' ? 'E' : route.page === 'wallet' && bank ? 'M' : ''
                      }
                    />
                  </>
                )}
                <Screen />
              </section>
            </main>
            {main && <Dock />}
          </>
        )}
        <div className="indicator" />
        <dialog
          ref={modal}
          onCancel={(e) => {
            e.preventDefault()
            close()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          {sheet && (
            <div className="sheet" key={sheet.kind + sheet.value}>
              <div
                className="handle"
                onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
                onTouchEnd={(e) => {
                  if (e.changedTouches[0].clientY - startY.current > 42) close()
                }}
              />
              <button aria-label="بستن" className="circle dismiss" onClick={close}>
                <Art name="close" />
              </button>
              {[
                'services',
                'period',
                'reward',
                'rewards',
                'points',
                'settings',
                'personal',
                'address',
                'theme',
                'invite',
                'feedback',
                'about',
                'campaign',
                'logout',
                'reset',
              ].includes(sheet.kind) ? (
                <MembershipSheet {...sheet} />
              ) : (
                <Details {...sheet} />
              )}
            </div>
          )}
          {sheet && toast && (
            <div className="toast" role="status">
              {toast}
            </div>
          )}
        </dialog>
        {!sheet && toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </Ctx.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
