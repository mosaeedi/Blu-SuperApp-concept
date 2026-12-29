import { createContext, useContext, useState, type ReactNode, type TouchEvent } from 'react'
import { art, data, digits, memberTier, number, type Icon, type Account, type Entry } from './model'
export const tabs = ['home', 'everyday', 'invest', 'wallet'] as const
export type Page =
  | (typeof tabs)[number]
  | 'shop'
  | 'profile'
  | 'inbox'
  | 'announcement'
  | 'club'
  | 'activity'
  | 'order'
  | 'plans'
  | 'tier'
  | 'checkout'
  | 'chat'
  | 'recent'
  | 'support'
export type Route = { page: Page; param?: string }
export type Sheet = { kind: string; value?: string }
export type AppState = {
  a: Account
  phone: string
  route: Route
  bank: number
  setBank: (n: number) => void
  save: (patch: Partial<Account>) => void
  go: (page: Page, param?: string, replace?: boolean) => void
  back: () => void
  open: (kind: string, value?: string) => void
  close: () => void
  notify: (s: string) => void
  ask: (q?: string) => void
  logout: () => void
  pay: (e: Entry, patch?: Partial<Account>) => void
}
export const Ctx = createContext<AppState>(null!)
export const useApp = () => useContext(Ctx)
export function AssistantIcon({ size }: { size: number }) {
  return (
    <span
      className="assistant-icon"
      aria-hidden="true"
      style={{ width: size, height: size, backgroundImage: `url(${art.frostedAssistant})` }}
    />
  )
}
export function Art({
  name,
  size,
  className = '',
  alt = '',
}: {
  name: string
  size?: number
  className?: string
  alt?: string
}) {
  if (name === 'filimoMark' || name === 'digiPlus')
    return (
      <span className={'brand-crop ' + name} style={{ width: size, height: size }}>
        <img src={art[name]} alt={alt} />
      </span>
    )
  return (
    <img
      src={art[name as Icon]}
      alt={alt}
      draggable="false"
      className={className}
      width={size}
      height={size}
    />
  )
}
export function MemberAvatar({ profile = false }: { profile?: boolean }) {
  const { a } = useApp()
  const tier = memberTier(a.membership)
  return (
    <span className="member-avatar" data-tier={tier}>
      <span className="portrait">
        <Art name="avatar" />
      </span>
      {tier !== 'base' && (
        <>
          <Art name={tier + (profile ? 'Ring' : 'Rim')} className="member-ring" />
          {profile && <Art name={tier + 'Orbit'} className="member-ring" />}
          <span className="member-badge" dir="ltr">
            {tier.toUpperCase()}
          </span>
        </>
      )}
    </span>
  )
}
export function Status({ light = false, variant = '' }: { light?: boolean; variant?: string }) {
  const suffix = light ? 'Light' : variant
  return (
    <div className={'status ' + (light ? 'light' : '')} aria-hidden>
      <span>9:41</span>
      <div>
        <Art name={'signal' + suffix} />
        <Art name={'wifi' + suffix} />
        <span className="battery">
          <Art name={suffix === 'M' ? 'batteryM' : 'battery'} />
        </span>
      </div>
    </div>
  )
}
export function Head({
  title,
  action,
  backIcon = 'back',
}: {
  title: string
  action?: ReactNode
  backIcon?: string
}) {
  const { back } = useApp()
  return (
    <header className="head">
      <button className="circle" onClick={back} aria-label="بازگشت">
        <Art name={backIcon} />
      </button>
      <h1>{title}</h1>
      {action}
    </header>
  )
}
export function Title({
  children,
  link,
  onClick,
}: {
  children: ReactNode
  link?: string
  onClick?: () => void
}) {
  return (
    <div className="section-title">
      <h2>{children}</h2>
      {link && (
        <button className="link" onClick={onClick}>
          {link.replace('  ‹', '')}
          {link.endsWith('‹') && <Art name="seeAll" />}
        </button>
      )}
    </div>
  )
}
export function Row({
  title,
  sub,
  icon,
  end,
  onClick,
}: {
  title: ReactNode
  sub?: ReactNode
  icon?: string
  end?: ReactNode
  onClick?: () => void
}) {
  const body = (
    <>
      {icon && <Art name={icon} size={44} className="tile" />}
      <span className="grow">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      {end === undefined && onClick ? <Art name="blueArrow" /> : end}
    </>
  )
  return onClick ? (
    <button className="row" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="row">{body}</div>
  )
}
export function Pair({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pair">
      <span>{label}</span>
      <b>{children}</b>
    </div>
  )
}
export function Amount({
  value,
  onChange,
  label = 'مبلغ به ریال',
}: {
  value: number
  onChange: (n: number) => void
  label?: string
}) {
  return (
    <label className="field">
      {label}
      <input
        inputMode="numeric"
        dir="ltr"
        placeholder="۰"
        value={value ? number(value) : ''}
        onChange={(e) => onChange(Number(digits(e.target.value).slice(0, 12)))}
      />
    </label>
  )
}
export function useSwipe(change: (dir: number) => void) {
  const [start, set] = useState<number[]>([])
  return {
    onTouchStart: (e: TouchEvent) => set([e.touches[0].clientX, e.touches[0].clientY]),
    onTouchEnd: (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - start[0],
        dy = e.changedTouches[0].clientY - start[1]
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) change(Math.sign(dx))
    },
  }
}
export function Dock() {
  const { route, go, bank, ask } = useApp()
  const activeTab = tabs.findIndex((tab) => tab === (route.page === 'shop' ? 'everyday' : route.page))
  return (
    <nav className="dock">
      <Art name="dockShade" className="dock-shade" />
      <div className="tabs" style={{ '--active-tab': activeTab } as React.CSSProperties}>
        {tabs.map((tab, i) => {
          const active = i === activeTab
          return (
            <button key={tab} aria-current={active ? 'page' : undefined} onClick={() => go(tab)}>
              {active && tab === 'wallet' ? (
                bank === 0 ? (
                  <span className="mini-logo">
                    <Art name="bMini" />
                  </span>
                ) : (
                  <Art name="mellat" size={20} />
                )
              ) : (
                <Art name={tab + (active ? 'On' : '')} size={active && tab === 'everyday' ? 24 : 20} />
              )}
              <span>{['خانه', 'روزمره', 'سرمایه', 'کیف پول'][i]}</span>
            </button>
          )
        })}
      </div>
      <button className="ai-tab" onClick={() => ask()} aria-label="دستیار بلو">
        <AssistantIcon size={32} />
      </button>
    </nav>
  )
}
export function BankChoice({ bank, set }: { bank: number; set: (n: number) => void }) {
  return (
    <div className="segments">
      {data.accounts.map((account, i) => (
        <button type="button" className={bank === i ? 'on' : ''} key={i} onClick={() => set(i)}>
          {account.title}
        </button>
      ))}
    </div>
  )
}
