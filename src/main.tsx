import { Shopping, Trainer } from './everyday'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn'
import { lookup, storageKey, record, id, type Account } from './model'
import { Art, AssistantIcon, Status, Ctx, tabs, Dock, type AppState, type Sheet, type Route } from './ui'
import { Overview, warmTabArt } from './overview'
import { Activity, Order, Details } from './payments'
import { Profile, Club, Plans, Tier, Checkout, MembershipSheet } from './membership'
import { Chat, Recent } from './chat'
import './styles.css'
import './overview.css'
import './banner.css'
import './details.css'
import './chat.css'
import './everyday.css'
import { ClubViewer } from './stories'
import './stories.css'

import { Announcement, AnnouncementPopup, Inbox, AnnouncementOptions } from './announcements'
import './announcements.css'
import { Login } from './login'

const rootRoute: Route = { page: 'home' }
const isTab = (route: Route) => tabs.some((tab) => tab === route.page)
type Handoff = { from: Route; kind: 'tabs' | 'push' | 'pop'; offset: number }

const screens = {
  shop: Shopping,
  activity: Activity,
  order: Order,
  profile: Profile,
  inbox: Inbox,
  announcement: Announcement,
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
  const [handoff, setHandoff] = useState<Handoff>()
  const [glass, setGlass] = useState<{ direction: 'open' | 'close'; other: Route }>()
  const glassPage = useRef<HTMLElement>(null)
  const closing = glass?.direction === 'close'
  const stack = useRef<{ route: Route; scroll: number }[]>([])
  const timer = useRef<number>(0)
  const panel = useRef<HTMLElement>(null),
    modal = useRef<HTMLDialogElement>(null)
  const scroll = useRef(0)
  const navigation = useRef<'forward' | 'back' | 'glass-return'>('forward')
  const latest = useRef(a)
  useEffect(() => {
    if (phone) warmTabArt(latest.current.services)
  }, [phone])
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
    setHandoff(undefined)
    setGlass(undefined)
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
  // Keep the outgoing view visible but inert until the transition finishes.
  // Never queue animations behind rapid taps or compete with the chat lens.
  function navigate(to: Route, top: number, direction: 'push' | 'pop', lens: boolean) {
    const animate = !lens && !glass && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const kind = isTab(route) && isTab(to) ? 'tabs' : direction
    setHandoff(
      animate && route.page !== to.page
        ? { from: route, kind, offset: top - (panel.current?.scrollTop || 0) }
        : undefined,
    )
    scroll.current = top
    setRoute(to)
  }
  const go: AppState['go'] = (page, param, replace = false) => {
    close()
    if (route.page === page && route.param === param) {
      panel.current?.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    // A completed checkout should return to the existing profile, clearing the purchase steps.
    if (replace) {
      const index = stack.current.findLastIndex(
        (entry) => entry.route.page === page && entry.route.param === param,
      )
      if (index >= 0) {
        stack.current[index].scroll = 0
        history.go(index - stack.current.length)
        return
      }
    } else {
      stack.current.push({ route, scroll: panel.current?.scrollTop || 0 })
      history.pushState({ blu: stack.current.length }, '')
    }
    // Keep the tab mounted at its current scroll position until the glass fills the screen.
    const expand =
      page === 'chat' &&
      !param?.includes('|') &&
      main &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    setGlass(expand ? { direction: 'open', other: route } : undefined)
    navigation.current = 'forward'
    navigate({ page, param }, 0, 'push', expand)
  }
  function pop() {
    close()
    const prev = stack.current.pop()
    const toTab = route.page === 'chat' && prev && tabs.some((t) => t === prev.route.page)
    // An immediate Back during entry should just uncover the still-mounted tab.
    const collapse = toTab && !glass && !matchMedia('(prefers-reduced-motion: reduce)').matches
    setGlass(collapse ? { direction: 'close', other: route } : undefined)
    navigation.current = toTab ? 'glass-return' : 'back'
    navigate(prev?.route || rootRoute, prev?.scroll || 0, 'pop', !!toTab)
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
    function handle(event: PopStateEvent) {
      if (sheet) {
        close()
        history.pushState({ blu: stack.current.length }, '')
      } else {
        const depth = event.state?.blu
        if (Number.isInteger(depth) && depth >= 0 && depth < stack.current.length) {
          stack.current.length = depth + 1
        }
        pop()
      }
    }
    window.addEventListener('popstate', handle)
    return () => window.removeEventListener('popstate', handle)
  }, [sheet, route, glass])
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = scroll.current
  }, [route])
  useLayoutEffect(() => {
    if (sheet) modal.current?.showModal()
    else modal.current?.close()
  }, [sheet])
  useLayoutEffect(() => {
    if (!glass) return
    const page = glassPage.current!
    const dock = page.closest('.device')!.querySelector('.ai-tab')!
    const orb = page.querySelector('.orb')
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
    // An active thread has no welcome orb. Gather the conversation into its center.
    const [endX, endY] = orb ? center(orb) : [page.offsetWidth / 2, page.offsetHeight / 2]
    const radius = Math.hypot(page.offsetWidth / 2, Math.max(endY, page.offsetHeight - endY)) + 48
    for (const [key, value] of Object.entries({ x, y, endX, endY })) {
      page.style.setProperty('--glass-' + key, value + 'px')
    }
    page.style.setProperty('--glass-scale', String(radius / 160))
  }, [glass])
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
  const main = isTab(route)
  const changingPage = handoff && handoff.kind !== 'tabs'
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
  function layer(current: Route, secondary = false) {
    const tab = isTab(current)
    const transition = glass && current.page === 'chat'
    const restoring = tab && navigation.current === 'glass-return'
    const Screen = screens[current.page as keyof typeof screens]
    const switching = handoff?.kind === 'tabs' ? handoff : undefined
    const chat = ['chat', 'support'].includes(current.page)
    // The four tabs share one header, scroller and dock. Only their content remounts.
    const pageKey = current.page + current.param
    return (
      <Ctx.Provider key={tab ? 'tabs' : pageKey} value={secondary ? { ...context, route: current } : context}>
        <div
          className={
            'screen-layer' + (tab && glass ? ' tab-underlay' : '') + (restoring ? ' glass-return' : '')
          }
          data-motion={changingPage ? handoff.kind : undefined}
          inert={secondary || closing}
          aria-hidden={secondary || undefined}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && !secondary) setHandoff(undefined)
          }}
        >
          <main
            ref={transition ? glassPage : undefined}
            onAnimationEnd={(event) => {
              if (event.animationName === (closing ? 'glass-lens' : 'glass-expand')) setGlass(undefined)
            }}
            className={
              'page ' +
              current.page +
              (tab ? ' tab-page' : '') +
              (bank === 1 && current.page === 'wallet' ? ' red' : '') +
              (navigation.current === 'back' ? ' returning' : '') +
              (transition ? (closing ? ' chat-glass chat-closing' : ' chat-glass chat-opening') : '')
            }
          >
            {!tab && <Status />}
            <section
              ref={secondary ? undefined : panel}
              className={'scroller ' + (chat ? 'conversation' : '') + (tab ? ' primary-page' : '')}
            >
              {tab ? <Overview leaving={switching} onSettled={() => setHandoff(undefined)} /> : <Screen />}
            </section>
            {transition && (
              <span className="flying-icon">
                <AssistantIcon size={40} />
              </span>
            )}
          </main>
          {(tab || (current.page === 'shop' && !current.param?.startsWith('map:'))) && <Dock />}
          {current.page === 'everyday' && !secondary && !glass && !sheet && <Trainer panel={panel} />}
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
            {changingPage && layer(handoff.from, true)}
            {glass?.direction === 'open' && layer(glass.other, true)}
            {layer(route)}
            {main && !sheet && !glass && <AnnouncementPopup />}
            {glass?.direction === 'close' && layer(glass.other, true)}
          </>
        )}
        <div className="indicator" />
        <dialog
          ref={modal}
          className={sheet?.kind === 'story' ? 'story-modal' : undefined}
          aria-label={sheet?.kind === 'story' ? 'تازه‌های بلوکلاب' : undefined}
          onCancel={(e) => {
            e.preventDefault()
            close()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          {sheet?.kind === 'story' ? (
            <ClubViewer start={Number(sheet.value)} />
          ) : sheet && (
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
              {sheet.kind === 'announcementOptions' ? (
                <AnnouncementOptions />
              ) : [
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
