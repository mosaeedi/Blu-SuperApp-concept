import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { data, fa, fee, gain, money, number, share, sum, total, type Message } from './model'
import { answer, starters, examples } from './assistant'
import { Art, AssistantIcon, Head, Pair, Row, useApp } from './ui'
import { TxRow } from './overview'

const defaults = [
  'سود این ماه از کجا اومد؟',
  'بیشتر کجا خرج کردم؟',
  'کدوم پیشنهاد برگشت پول بیشتری داره؟',
]
const history = [
  'دستیار سرمایه · سود و زیان سه صندوق',
  'دستیار کیف پول · مخارج آبان',
  'دستیار خرید · دو پیشنهاد بلومارکت',
]
function Suggestions({ recent = false }: { recent?: boolean }) {
  const { ask } = useApp()
  return (
    <div className="prompts">
      {starters.map(([icon, title, sub, question], i) => (
        <button key={icon} onClick={() => ask(question)}>
          <Art name={icon} size={54} />
          <span className="grow">
            <b>{recent ? defaults[i] : title}</b>
            <small>{recent ? history[i] : sub}</small>
          </span>
          <Art name="prompt" />
        </button>
      ))}
    </div>
  )
}
export function Recent() {
  const { a, go, ask } = useApp()
  return (
    <>
      <Head
        title="دستیار بلو"
        action={
          <button className="chat-pill" onClick={() => ask()}>
            گفت‌وگوی جدید <Art name="newChat" />
          </button>
        }
      />
      <h1>گفت‌وگوهای اخیر</h1>
      <div className="prompts">
        {a.threads
          .filter((t) => !t.id.startsWith('support'))
          .map((t) => (
            <button key={t.id} onClick={() => go('chat', t.id)}>
              <AssistantIcon size={34} />
              <span className="grow">
                <b>{t.messages[0].question}</b>
                <small>{t.messages.at(-1)?.answer}</small>
              </span>
              <Art name="prompt" />
            </button>
          ))}
      </div>
      <Suggestions recent />
    </>
  )
}

function Result({ msg }: { msg: Message }) {
  const { a, open } = useApp()
  const { kind, amount = 0 } = msg
  const spend = sum(data.spending.map((c) => c.amount))
  const title = (
    { mix: 'ارزش کل سبد', profit: 'سود خالص این ماه', spend: 'مجموع هزینه آبان' } as Record<
      string,
      string
    >
  )[kind]
  const rows =
    kind === 'spend'
      ? data.spending.map((c) => ({ title: c.title, value: c.amount }))
      : data.funds.slice(0, 3)
  if (title)
    return (
      <div className="result">
        <div className="between">
          <span>
            <small>{title}</small>
            <strong>{money(kind === 'spend' ? spend : kind === 'profit' ? gain : total)}</strong>
          </span>
          <em>{kind === 'spend' ? 'آبان' : kind === 'profit' ? 'تا امروز' : '۳ صندوق'}</em>
        </div>
        <hr />
        {rows.map(({ title, value }, i) => (
          <div className="breakdown" key={i}>
            <div className="between">
              <b>{title}</b>
              <small>
                {kind === 'profit'
                  ? money(Math.abs(data.funds[i].gain)) + (data.funds[i].gain < 0 ? ' زیان' : ' سود')
                  : money(value) +
                    ' · ' +
                    (kind === 'mix' ? share(value) : number(Math.round((value / spend) * 100)) + '٪')}
              </small>
            </div>
            {kind !== 'profit' && (
              <div className="bar">
                <i
                  style={{
                    width: (100 * value) / rows[0].value + '%',
                    background: (kind === 'mix'
                      ? ['#f5aa36', '#447fff', '#91a9c5']
                      : ['#2b65ee', '#8ba2bd', '#bdcbd9'])[i],
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    )
  if (kind === 'cafe')
    return (
      <div className="cafes">
        {data.cafes.map(([title, cost, day]) => (
          <Row key={day} title={title} sub={fa(day) + ' مهر · ۱۶:۳۰'} end={money(+cost)} />
        ))}
      </div>
    )
  if (kind === 'transactions')
    return (
      <div className="result">
        {a.transactions.slice(0, 3).map((tx) => (
          <TxRow tx={tx} key={tx.id} />
        ))}
      </div>
    )
  if (kind === 'balance')
    return (
      <div className="result">
        {data.accounts.map((account, i) => (
          <Pair label={account.title} key={i}>
            {money(a.balances[i])}
          </Pair>
        ))}
      </div>
    )
  if (kind === 'compare')
    return (
      <div className="result">
        {data.funds.slice(0, 3).map((f, i) => (
          <Row key={i} title={f.title} icon={f.icon} sub={f.description} />
        ))}
      </div>
    )
  if (kind === 'cash')
    return (
      <div className="result">
        {[1, 0].map((i) => {
          const p = data.products[i]
          return (
            <Row
              key={i}
              icon={i ? 'offerPhone' : 'offerMac'}
              title={p.title + ' · ' + number(p.rate) + '٪ برگشت پول'}
              sub={'قیمت ' + money(p.price) + ' · برگشت ' + money(Math.round((p.price * p.rate) / 100))}
              end={false}
              onClick={() => open('product', p.title)}
            />
          )
        })}
      </div>
    )
  if (['order', 'cancel'].includes(kind))
    return (
      <div className="result">
        <Row icon="shopping" title={data.order.name} sub={'فروشگاه دیجی‌لند · کد ' + data.order.id} />
        <Pair label="زمان تحویل فعلی">{data.order.eta}</Pair>
      </div>
    )
  if (kind === 'gold')
    return (
      <div className="result">
        <Row icon="gold" title={money(data.market.gold)} sub="قیمت یک گرم طلا" />
        <Pair label="میانگین پول راکد در حساب">{money(data.market.idleBalance)}</Pair>
        <Pair label="تغییر قیمت در یک ماه">{number(data.market.returns[1])}٪</Pair>
      </div>
    )
  if (kind === 'plan' || kind === 'schedule')
    return (
      <div className="result">
        <Row icon="gold" title={(kind === 'plan' ? 'پیشنهاد ' : '') + 'خرید اتوماتیک طلا'} />
        <Pair label="زمان خرید">یکم هر ماه</Pair>
        <Pair label="مقدار خرید">{money(amount)}</Pair>
        <Pair label="ادامه تا">۱۲ ماه آینده</Pair>
      </div>
    )
  if (kind === 'impact')
    return (
      <div className="result">
        <div className="between">
          <span>
            <small>سهم طلا بعد از خرید</small>
            <strong>{number(((data.funds[0].value + amount) / (total + amount)) * 100)}٪</strong>
          </span>
          <em>اکنون {share(data.funds[0].value)}</em>
        </div>
        <hr />
        <Pair label="مبلغ خرید">{money(amount)}</Pair>
        <Pair label="ارزش طلا بعد از خرید">{money(data.funds[0].value + amount)}</Pair>
        <Pair label="ارزش کل سبد بعد از خرید">{money(total + amount)}</Pair>
      </div>
    )
  if (kind === 'review' || kind === 'submit')
    return (
      <div className="result">
        <Row title={kind === 'review' ? 'خرید صندوق طلا' : 'رسید ثبت سفارش'} icon="gold" />
        {kind === 'submit' && <Pair label="وضعیت">در انتظار انجام معامله</Pair>}
        <Pair label="مبلغ خرید">{money(amount)}</Pair>
        {kind === 'review' ? (
          <>
            <Pair label="کارمزد سفارش">{money(fee(amount))}</Pair>
            <Pair label="پرداخت از کیف پول">{money(amount + fee(amount))}</Pair>
          </>
        ) : (
          <Pair label="شماره پیگیری">{fa(msg.ref!)}</Pair>
        )}
      </div>
    )
  return null
}
const investment = [
  'mix',
  'profit',
  'compare',
  'gold',
  'plan',
  'impact',
  'review',
  'submit',
  'schedule',
]
const loading: Record<string, string> = {
  compare: 'در حال مقایسه صندوق‌ها',
  spend: 'در حال بررسی هزینه‌ها',
  cafe: 'جست‌وجوی تراکنش‌ها',
  order: 'در حال پیگیری سفارش',
  cancel: 'بررسی امکان لغو سفارش',
  gold: 'بررسی روند قیمت طلا',
  plan: 'آماده‌سازی برنامه خرید طلا',
  schedule: 'ثبت خرید اتوماتیک طلا',
  cash: 'بررسی پیشنهادهای بلومارکت',
}
function Response({
  msg,
  play,
  finished,
  act,
  disabled,
  support,
}: {
  msg: Message
  play: boolean
  finished: () => void
  act: (name: string, action: string) => void
  disabled: boolean
  support: string
}) {
  const [length, set] = useState(play ? 0 : msg.answer.length)
  const complete = length >= msg.answer.length
  useEffect(() => {
    if (!play) return
    let n = 0
    const interval = setInterval(() => {
      n += 4
      set(n)
      if (n >= msg.answer.length) {
        clearInterval(interval)
        finished()
      }
    }, 23)
    return () => clearInterval(interval)
  }, [])
  const title =
    support ||
    (investment.includes(msg.kind)
      ? 'دستیار سرمایه'
      : msg.kind === 'spend'
        ? 'دستیار کیف پول'
        : ['order', 'cash', 'cancel'].includes(msg.kind)
          ? 'دستیار خرید'
          : 'دستیار بلو')
  return (
    <div className="response">
      <b>{title}</b>
      <div className="bubble">
        <p>{msg.answer.slice(0, length)}</p>
        {complete && (
          <>
            <Result msg={msg} />
            {msg.actions.length > 0 && (
              <div className="follow">
                <p>
                  {['profit', 'mix', 'compare', 'impact', 'submit'].includes(msg.kind)
                    ? 'ادامه گفت‌وگو'
                    : 'بهترین اقدام بعدی'}
                </p>
                {msg.actions.map(([name, action, detail]) => (
                  <button
                    key={action}
                    disabled={disabled && !action.includes(':')}
                    onClick={() => act(name, action)}
                  >
                    <span className="grow">
                      <b>{name}</b>
                      {detail && <small>{detail}</small>}
                    </span>
                    <Art name="reply" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
export function Chat() {
  const { a, route, save, go, open, ask, notify } = useApp()
  const support = route.page === 'support'
  const merchant = support && !!route.param
  const [thread, initial] = (route.param || '').split('|')
  const key = support ? 'support-' + (merchant ? 'merchant' : 'blu') : thread
  const shopping = thread.startsWith('shopping-')
  const messages = a.threads.find((t) => t.id === key)?.messages || []
  const [draft, write] = useState(''),
    [pending, wait] = useState(false),
    [typing, type] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    end = useRef<HTMLDivElement>(null)
  const active = !!messages.length || support
  const last = messages.at(-1)
  function send(q: string, action?: string) {
    if (!q.trim() || pending || typing) return
    const supportKind =
      support && !action
        ? merchant
          ? /لغو|کنسل/.test(q)
            ? 'confirmCancel'
            : 'merchant'
          : 'support'
        : shopping && !action
          ? 'shoppingPrices'
          : ''
    const { message, patch } = answer(a, q.trim(), last, action, supportKind)
    save({
      ...patch,
      threads: [
        { id: key, messages: [...messages, message] },
        ...a.threads.filter((t) => t.id !== key),
      ].slice(0, 30),
    })
    write('')
    wait(true)
  }
  function act(q: string, action: string) {
    const [method, name, param] = action.split(':')
    if (method === 'go') go(name as Parameters<typeof go>[0], param)
    else if (method === 'open') open(name, param)
    else if (action === 'new') ask()
    else send(q, action)
  }
  useEffect(() => {
    if (initial && !last) send(initial)
    else if (
      merchant &&
      route.param === 'cancel' &&
      !a.orderCancelled &&
      last?.kind !== 'confirmCancel'
    )
      send('می‌خوام سفارش هدفونم رو لغو کنم.', 'confirmCancel')
  }, [])
  useEffect(() => {
    if (!pending) return
    const t = setTimeout(
      () => {
        wait(false)
        type(true)
      },
      650 + Math.random() * 350,
    )
    return () => clearTimeout(t)
  }, [pending])
  useLayoutEffect(() => {
    const el = end.current?.parentElement
    if (!el) return
    if (active)
      el.scrollTo({ top: el.scrollHeight, behavior: pending || !typing ? 'smooth' : 'instant' })
  }, [messages.length, pending, typing])
  function voice() {
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!Speech || !('processLocally' in Speech.prototype)) {
      notify('برای گفتار از میکروفون صفحه‌کلید استفاده کن')
      input.current?.focus()
      return
    }
    const rec = new Speech()
    rec.lang = 'fa-IR'
    rec.processLocally = true
    rec.onresult = (event: any) => write(event.results[0][0].transcript)
    rec.onerror = () => notify('امکان شنیدن صدا نیست. دوباره امتحان کن.')
    try {
      rec.start()
      notify('گوش می‌دم…')
    } catch {
      notify('برای گفتار از میکروفون صفحه‌کلید استفاده کن')
    }
  }
  const title = support ? (merchant ? 'پشتیبانی دیجی‌لند' : 'پشتیبانی بلو') : 'دستیار بلو'
  return (
    <>
      <Head
        title={title}
        backIcon={active ? 'chatBack' : 'back'}
        action={
          !support && (
            <div className="chat-tools">
              <button className="chat-pill" onClick={() => go('recent')}>
                {!active && 'گفت‌وگوهای قبلی'}
                <Art name="history" alt={active ? 'گفت‌وگوهای قبلی' : ''} />
              </button>
              {active && (
                <button aria-label="گفت‌وگوی جدید" className="chat-pill" onClick={() => ask()}>
                  <Art name="newChat" />
                </button>
              )}
            </div>
          )
        }
      />
      <div className="messages" role="log" aria-label="گفت‌وگو">
        {!active ? (
          <div className="welcome">
            <div className="orb">
              <AssistantIcon size={40} />
            </div>
            <h1>{shopping ? 'دنبال چه کالایی می‌گردی؟' : 'سلام، چطور می‌تونم کمکت کنم؟'}</h1>
            {shopping ? (
              <div className="prompts">
                {[
                  ['tech1', 'مقایسه قیمت ساعت', 'ساعت‌های هوشمند', 'ساعت'],
                  ['gucci1', 'عینک آفتابی ری‌بن', 'مدل‌ها و قیمت‌ها', 'ری‌بن'],
                  ['accessory7', 'لوازم جانبی موبایل', 'شارژر و کابل', 'شارژ'],
                ].map(([img, title, sub, query]) => (
                  <button key={title} onClick={() => send(query)}>
                    <img alt="" src={'./shop/' + img + '.webp'} width="54" height="54" />
                    <span className="grow">
                      <b>{title}</b>
                      <small>{sub}</small>
                    </span>
                    <Art name="prompt" />
                  </button>
                ))}
              </div>
            ) : (
              <Suggestions />
            )}
          </div>
        ) : (
          <>
            {support && (
              <div className="support-intro">
                <small>{title} به چت پیوست.</small>
                <p>سلام، چطور می‌تونم کمکتون کنم؟</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={m.time}>
                <div className="question" dir="auto">
                  {m.question}
                </div>
                {pending && i === messages.length - 1 ? (
                  <div role="status" className="thinking">
                    <AssistantIcon size={18} />
                    {loading[m.kind] || 'در حال بررسی'}
                    <span>…</span>
                  </div>
                ) : (
                  <Response
                    msg={m}
                    act={act}
                    support={support ? title : ''}
                    disabled={i < messages.length - 1 || pending}
                    play={i === messages.length - 1 && typing}
                    finished={() => type(false)}
                  />
                )}
              </div>
            ))}
          </>
        )}
        <div ref={end} />
      </div>
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
      >
        <button type="button" aria-label="ورودی صوتی" onClick={voice}>
          <Art name="mic" />
        </button>
        <input
          ref={input}
          aria-label="پیام"
          placeholder={
            shopping ? 'اسم یا مدل کالا رو بگو...' : support ? 'پیام بنویس…' : 'از دستیار بلو بپرس...'
          }
          value={draft}
          maxLength={500}
          onChange={(e) => write(e.target.value)}
        />
        <button type="button" aria-label="پیوست تراکنش" onClick={() => open('attach')}>
          <Art name="attach" />
        </button>
        <button aria-label="ارسال" disabled={!draft.trim() || pending || typing}>
          <Art name="sendChat" />
        </button>
      </form>
    </>
  )
}
export function AttachExamples() {
  const { ask } = useApp()
  return (
    <>
      {examples.map((q) => (
        <Row key={q} title={q} onClick={() => ask(q)} />
      ))}
    </>
  )
}
