import data from './data.json'
import art from './art.json'
export { data, art }
export type Icon = keyof typeof art
export type Plan = keyof typeof data.plans
// Billing period changes the price, but both Pro plans share one visual identity.
export const memberTier = (plan: Plan) => (plan === 'annual' ? 'pro' : plan)
export type Transaction = Entry & { id: string; account: number; date: string; order?: boolean }
export type Message = {
  question: string
  answer: string
  kind: string
  amount?: number
  ref?: string
  fund?: number
  actions: [string, string, string?][]
  time: number
}
export type Thread = { id: string; messages: Message[] }
export type Account = typeof data.profile & {
  balances: number[]
  transactions: Transaction[]
  membership: Plan
  threads: Thread[]
  redeemed: { title: string; code: string; cost: number }[]
  schedule: number
  reminder: boolean
  orderCancelled: boolean
  alerts: boolean
  seenClubStories: string[]
  readAnnouncements: string[]
  dismissedAnnouncements: string[]
  privacy: boolean
  quick: string[]
  services: string[]
  feedback: string[]
  budgets: Record<string, number>
  theme: string
}
export const fa = (n: number | string) => String(n).replace(/[0-9]/g, (s) => '۰۱۲۳۴۵۶۷۸۹'[+s])
export const latin = (s: string) => s.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15))
export const digits = (s: string) => latin(s).replace(/\D/g, '')
export const number = (n: number) =>
  new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(n)
export const money = (n: number) => number(n) + ' ریال'
export const toman = (n: number) => number(n) + ' تومان'
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
export const total = sum(data.funds.map((f) => f.value))
export const gain = sum(data.funds.map((f) => f.gain))
export const share = (value: number) => number((value / total) * 100) + '٪'
export const fee = (n: number) => Math.round(n * data.market.feeRate)
export const id = () => String(Date.now()).slice(-8) + Math.floor(Math.random() * 100)
export const storageKey = (phone: string) => 'blu:v' + data.version + ':' + phone
export function fresh(): Account {
  return {
    ...data.profile,
    balances: data.accounts.map((a) => a.balance),
    transactions: data.transactions,
    membership: data.profile.membership as Plan,
    threads: [],
    redeemed: [],
    schedule: 0,
    reminder: false,
    orderCancelled: false,
    alerts: true,
    seenClubStories: [],
    readAnnouncements: [],
    dismissedAnnouncements: [],
    privacy: false,
    quick: ['send', 'bills', 'receipts', 'moreHome'],
    services: ['auto', 'chequeBook', 'mandate', 'junior', 'refund', 'split', 'bill', 'moreWallet'],
    feedback: [],
    budgets: {},
    theme: 'روشن',
  }
}
export function lookup(phone: string): Account {
  try {
    const item = localStorage.getItem(storageKey(phone))
    if (item) return { ...fresh(), ...JSON.parse(item) }
  } catch {
    /* Local storage can be disabled. */
  }
  return fresh()
}
export type Entry = {
  title: string
  amount: number
  detail: string
  icon: string
  category: string
  account?: number
  status?: string
}
export function record(a: Account, entry: Entry, patch: Partial<Account> = {}) {
  const bank = entry.account ?? 0
  const tx: Transaction = {
    ...entry,
    account: bank,
    id: id(),
    date: 'امروز · ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
  }
  const balances = a.balances.map((b, i) => (i === bank ? b + tx.amount : b))
  if (balances[bank] < 0 || !Number.isSafeInteger(tx.amount) || !tx.amount) return
  return { ...a, ...patch, balances, transactions: [tx, ...a.transactions] }
}
export function pointCode() {
  return 'BLU-' + id().slice(-6)
}
