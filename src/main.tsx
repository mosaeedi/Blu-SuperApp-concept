import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn'
import { lookup, storageKey, record, id, type Account } from './model'
import { Art, AssistantIcon, Status, Ctx, tabs, Dock, type AppState, type Sheet, type Route } from './ui'
import { Overview } from './overview'
import { Activity, Order, Details } from './payments'
import { Profile, Club, Plans, Tier, Checkout, MembershipSheet } from './membership'
import { Chat, Recent } from './chat'
import './styles.css'
import './overview.css'
import './details.css'
import './chat.css'

import { Login } from './login'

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
  const [underlay, setUnderlay] = useState<Route>()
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
    // Keep the tab mounted at its current scroll position until the glass fills the screen.
    setUnderlay(
      page === 'chat' &&
        !param?.includes('|') &&
        main &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
        ? route
        : undefined,
    )
    backwards.current = false
    scroll.current = 0
    setRoute({ page, param })
  }
  function pop() {
    close()
    const prev = stack.current.pop()
    setUnderlay(undefined)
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
  useLayoutEffect(() => {
    if (!underlay) return
    const page = panel.current!.parentElement!
    const dock = page.closest('.device')!.querySelector('.ai-tab')!
    const orb = page.querySelector('.orb')
    if (!orb) {
      setUnderlay(undefined)
      return
    }
    // Convert viewport coordinates back to the device's zoomed design space.
    const bounds = page.getBoundingClientRect()
    const scale = bounds.width / page.offsetWidth
    function center(element: Element) {
      const rect = element.getBoundingClientRect()
      return [
        (rect.left + rect.width / 2 - bounds.left) / scale,
        (rect.top + rect.height / 2 - bounds.top) / scale,
      ]
    }
    const [x, y] = center(dock)
    const [endX, endY] = center(orb)
    const radius = Math.hypot(page.offsetWidth / 2, Math.max(endY, page.offsetHeight - endY)) + 48
    for (const [key, value] of Object.entries({ x, y, endX, endY, radius })) {
      page.style.setProperty('--glass-' + key, value + 'px')
    }
    page.style.setProperty('--glass-start', String(25 / radius))
  }, [underlay])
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
  const context = {
    phone,
    a,
    save,
    go,
    back,
    open,
    close,
    notify,
    route,
    bank,
    setBank,
    ask,
    logout,
    pay,
  }
  function layer(current: Route, behind: boolean) {
    const tab = tabs.some((t) => t === current.page)
    const Screen = tab ? Overview : screens[current.page as keyof typeof screens]
    const fromTab =
      current.page === 'chat' &&
      !current.param?.includes('|') &&
      !backwards.current &&
      tabs.some((t) => t === stack.current.at(-1)?.route.page)
    const chat = ['chat', 'support'].includes(current.page)
    return (
      <Ctx.Provider
        key={current.page + current.param}
        value={behind ? { ...context, route: current } : context}
      >
        <div className={behind ? 'tab-underlay' : undefined} inert={behind}>
          <main
            onAnimationEnd={(event) => {
              if (event.animationName === 'glass-expand') setUnderlay(undefined)
            }}
            className={
              'page ' +
              current.page +
              (bank === 1 && current.page === 'wallet' ? ' red' : '') +
              (backwards.current ? ' returning' : '') +
              (fromTab ? ' from-tab' : '') +
              (!behind && underlay ? ' chat-opening' : '')
            }
          >
            {!tab && <Status />}
            <section
              ref={behind ? undefined : panel}
              className={'scroller ' + (chat ? 'conversation' : '') + (tab ? ' primary-page' : '')}
            >
              {tab && (
                <>
                  <div className="backdrop">
                    {current.page === 'home' && (
                      <>
                        <Art name="glow2" className="wash left-wash" />
                        <Art name="glow3" className="wash right-wash" />
                      </>
                    )}
                    {current.page === 'invest' && <Art name="investGlow" className="wash investing" />}
                    {current.page === 'everyday' && <Art name="shopGlow" className="wash shopping" />}
                  </div>
                  <Status
                    light={current.page === 'home'}
                    variant={
                      current.page === 'everyday' ? 'E' : current.page === 'wallet' && bank ? 'M' : ''
                    }
                  />
                </>
              )}
              <Screen />
            </section>
            {!behind && underlay && (
              <span className="flying-icon">
                <AssistantIcon size={40} />
              </span>
            )}
          </main>
          {tab && <Dock />}
        </div>
      </Ctx.Provider>
    )
  }
  const startY = useRef(0)
  return (
    <Ctx.Provider value={context}>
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
            {underlay && layer(underlay, true)}
            {layer(route, false)}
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
