import { catalog, cashback } from './catalog'
import { AttachExamples } from './chat'
import { useState } from 'react'
import { data, digits, fa, fee, number, money, share, type Entry } from './model'
import { Art, Head, Pair, Row, Amount, BankChoice, useApp, type Sheet } from './ui'
import { daily, Grid, labels } from './overview'

const categories = {
  all: 'همه',
  payment: 'پرداخت و انتقال',
  shopping: 'خرید و خدمات',
  invest: 'سرمایه‌گذاری',
  rewards: 'پاداش‌ها',
}
export function Activity() {
  const { a, route, go, open } = useApp()
  const scope = route.param || 'all'
  const [category, choose] = useState(scope.startsWith('bank') ? 'all' : scope)
  const [query, search] = useState('')
  const [filter, setFilter] = useState(false),
    [type, select] = useState(0),
    [account, bank] = useState(scope.startsWith('bank') ? +scope.slice(-1) : -1)
  const items = a.transactions.filter(
    (t) =>
      (category === 'all' || category === t.category) &&
      (account < 0 || account === t.account) &&
      (!type || t.amount > 0 === (type === 1)) &&
      (t.title + t.detail + money(Math.abs(t.amount)) + t.id).includes(query.trim()),
  )
  return (
    <>
      <Head title="فعالیت‌ها" />
      <button className="activity-hero" onClick={() => open('points')}>
        <span>
          بلوکلاب<strong>{number(a.points)} امتیاز</strong>
          <b>
            تاریخچه امتیازات <Art name="ptsArrow" />
          </b>
        </span>
        <span className="activity-cup">
          <Art name="glint1" />
          <Art name="glint2" />
          <Art name="cup" size={93} />
        </span>
        <i />
      </button>
      <div className="search-bar">
        <label className="search">
          <Art name="find" />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="جست‌وجوی نام یا فروشگاه"
          />
        </label>
        <button
          aria-label="فیلترها"
          className={filter || type || account !== -1 ? 'on' : ''}
          onClick={() => setFilter(!filter)}
        >
          <Art name="filter" />
        </button>
      </div>
      {filter && (
        <div className="filters">
          {[
            ['همه کارت‌ها', 'کارت بلو', 'بانک ملت'],
            ['همه مبالغ', 'واریز', 'برداشت'],
          ].map((row, i) => (
            <div className="segments" key={i}>
              {row.map((v, j) => (
                <button
                  key={j}
                  className={(i ? type : account + 1) === j ? 'on' : ''}
                  onClick={() => (i ? select(j) : bank(j - 1))}
                >
                  {v}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="categories">
        {Object.entries(categories).map(([k, v]) => (
          <button aria-pressed={category === k} key={k} onClick={() => choose(k)}>
            {v}
          </button>
        ))}
      </div>
      {items.map((t) => (
        <button
          className="activity-card"
          key={t.id}
          onClick={() => (t.order ? go('order') : open('receipt', t.id))}
        >
          <span className="between">
            <Art
              name={
                t.order
                  ? 'activityBag'
                  : t.icon === 'outgoing'
                    ? 'activityTransfer'
                    : t.icon === 'incoming'
                      ? 'activityCash'
                      : t.icon
              }
              size={32}
            />
            <span className="grow">
              {t.order ? t.detail : t.title}
              {t.order && <Art name="coin" size={18} className="reward-coin" />}
              {t.category === 'rewards' && <small>{t.detail}</small>}
            </span>
            {t.status && <em>{t.order && a.orderCancelled ? 'لغو شد' : t.status}</em>}
          </span>
          <Art name="rule" />
          <span className="between">
            <small>{t.date}</small>
            <b className={t.amount > 0 ? 'positive' : ''}>
              <bdi dir="ltr">{(t.amount > 0 ? '+ ' : '') + number(Math.abs(t.amount))}</bdi>{' '}
              <Art name={t.amount > 0 ? 'rialGreen' : 'rial'} />
            </b>
          </span>
        </button>
      ))}
      {!items.length && <p className="empty">فعالیتی پیدا نشد.</p>}
    </>
  )
}
export function Order() {
  const { a, open, ask } = useApp(),
    order = data.order,
    t = a.transactions.find((t) => t.order)!
  return (
    <>
      <Head title="جزئیات سفارش" />
      <article>
        <Pair label="کد سفارش">{order.id}</Pair>
        <Pair label="تاریخ ثبت سفارش">{order.date}</Pair>
        <Pair label="زمان تحویل">{a.orderCancelled ? 'لغو شده' : order.eta}</Pair>
      </article>
      <article>
        <Pair label="تحویل گیرنده">{order.recipient}</Pair>
        <p>آدرس</p>
        <b>{a.address}</b>
      </article>
      <article>
        <Pair label="مبلغ کل">{money(Math.abs(t.amount))}</Pair>
      </article>
      <button className="campaign" onClick={() => open('campaign')}>
        <span>
          <small>امتیاز بلوکلاب</small>۱۰۰ بلور
        </span>
        ورود به کمپین دیجی‌لند <Art name="orderArrow" />
        <Art name="coin" size={50} />
      </button>
      <article>
        <div className="between">
          <b>{a.orderCancelled ? 'سفارش لغو شد' : 'مرسوله به پیک سپرده شد'}</b>
          <span>ارسال عادی</span>
          <Art name="truck" />
        </div>
        <progress value={a.orderCancelled ? 0 : 68} max={100} />
        <Pair label="شناسه تحویل">{order.tracking}</Pair>
      </article>
      {!a.orderCancelled && (
        <button className="link" onClick={() => ask('سفارش هدفونم کجاست؟')}>
          پیگیری سفارش با دستیار بلو
        </button>
      )}
      <div className="bottom-action">
        <button className="soft" onClick={() => open('receipt', t.id)}>
          جزئیات تراکنش
        </button>
      </div>
    </>
  )
}

const services: Record<string, [string, number, string]> = {
  car: ['پرداخت عوارض آزادراه', 450000, 'تهران – قم'],
  insurance: ['تمدید بیمه مسافرتی', 2500000, 'ازکی · ۷ روزه'],
  health: ['رزرو ویزیت', 3200000, 'مشاوره آنلاین'],
  travel: ['رزرو بلیت اتوبوس', 4900000, 'تهران – رشت · فردا، ۹ صبح'],
  grocery: ['خرید سوپرمارکت', 1890000, 'بسته صبحانه · نان، شیر و پنیر'],
}
function Payment({ kind, value }: Sheet) {
  const { a, bank, pay } = useApp()
  const product = kind === 'product' ? catalog.find((p) => p.title === value) : undefined
  const f = data.funds[Number(value)]
  const service = services[kind]
  const [amount, change] = useState(product?.price || service?.[1] || (kind === 'bill' ? 850000 : 0))
  const [destination, setDest] = useState('')
  const [source, set] = useState(['fundBuy', 'junior'].includes(kind) ? 0 : bank)
  const [review, check] = useState(false)
  const charge = kind === 'fundBuy' ? fee(amount) : 0
  const topup = kind === 'topup'
  const bonus = kind === 'bill' && !a.transactions.some((t) => t.icon === 'bill')
  const total = amount + charge
  const valid =
    amount > 0 &&
    (kind !== 'transfer' || destination.trim().length > 1) &&
    (kind !== 'bill' || digits(destination).length > 2)
  const insufficient = !topup && total > a.balances[source]
  const title = product
    ? 'خرید ' + product.title
    : service?.[0] ||
      (
        {
          fundBuy: 'خرید ' + f?.title,
          transfer: 'انتقال به ' + destination,
          topup: 'شارژ حساب',
          bill: 'پرداخت قبض',
          junior: 'واریز به حساب شایان',
        } as Record<string, string>
      )[kind]
  const cash = product ? cashback(product) : 0
  const entry: Entry = {
    title,
    amount: topup ? amount : -total,
    detail: service?.[2] || destination || (product ? product.vendor : data.accounts[source].title),
    category: kind === 'fundBuy' ? 'invest' : product || service ? 'shopping' : 'payment',
    icon: product?.icon || (service && kind) || f?.icon || kind,
    account: source,
  }
  function confirm() {
    if (!valid || insufficient) return
    if (kind === 'fundBuy') entry.status = 'در انتظار انجام معامله'
    if (product) entry.status = 'در حال آماده‌سازی'
    pay(
      entry,
      bonus ? { points: a.points + 80 } : kind === 'junior' ? { junior: a.junior + amount } : {},
    )
  }
  return (
    <>
      <h1>
        {review
          ? 'تأیید پرداخت'
          : product?.title || service?.[0] || (kind === 'fundBuy' ? 'خرید ' + f.title : labels[kind])}
      </h1>
      {review ? (
        <>
          <Pair label="عنوان">{title}</Pair>
          <Pair label="حساب">{data.accounts[source].title}</Pair>
          {kind === 'bill' && <Pair label="شناسه قبض">{fa(destination)}</Pair>}
          <Pair label="مبلغ">{money(amount)}</Pair>
          {charge > 0 && <Pair label="کارمزد">{money(charge)}</Pair>}
          <Pair label="موجودی پس از تراکنش">{money(a.balances[source] + entry.amount)}</Pair>
          {bonus && <p>با پرداخت اولین قبض ۸۰ بلور هدیه می‌گیری.</p>}
          <button className="primary" onClick={confirm}>
            تأیید و {topup ? 'شارژ حساب' : kind === 'transfer' ? 'انتقال' : 'پرداخت'} {money(total)}
          </button>
          <button className="soft" onClick={() => check(false)}>
            ویرایش
          </button>
        </>
      ) : (
        <>
          {product && (
            <>
              {product.photo ? (
                <img className="product-art" alt="" src={'./shop/' + product.photo + '.webp'} />
              ) : (
                <Art name={product.icon} className="product-art" />
              )}
              {cash > 0 && <Pair label="برگشت پول پس از تحویل">{money(cash)}</Pair>}
            </>
          )}
          {service && <Row title={service[0]} icon={kind} sub={service[2]} />}
          {kind === 'transfer' && (
            <label className="field">
              نام گیرنده یا شماره کارت
              <input
                placeholder="مثلاً آرش"
                value={destination}
                onChange={(e) => setDest(e.target.value)}
                maxLength={40}
              />
            </label>
          )}
          {kind === 'bill' && (
            <label className="field">
              شناسه قبض
              <input
                inputMode="numeric"
                placeholder="مثلاً ۱۲۳۴۵۶"
                value={destination}
                onChange={(e) => setDest(digits(e.target.value).slice(0, 16))}
              />
            </label>
          )}
          {kind === 'junior' && <Pair label="موجودی شایان">{money(a.junior)}</Pair>}
          {product || service ? (
            <Pair label="مبلغ خرید">{money(amount)}</Pair>
          ) : (
            <Amount value={amount} onChange={change} />
          )}
          {!['fundBuy', 'junior'].includes(kind) && <BankChoice bank={source} set={set} />}
          <Pair label={'موجودی ' + data.accounts[source].title}>{money(a.balances[source])}</Pair>
          {insufficient && <p role="alert">موجودی این حساب کافی نیست.</p>}
          <button className="primary" disabled={!valid || insufficient} onClick={() => check(true)}>
            بررسی و ادامه
          </button>
        </>
      )}
    </>
  )
}
export function Details({ kind, value }: Sheet) {
  const { a, bank, open, close, save, go, notify, ask } = useApp()
  const [input, update] = useState(''),
    [amount, change] = useState(0)
  const [order, reorder] = useState(value === 'quick' ? a.quick : a.services)
  const [index, select] = useState(0)
  const [copied, show] = useState('')
  const t = a.transactions.find((t) => t.id === value)
  const account = data.accounts[bank],
    store = data.stores.find((s) => s.title === value)
  const fund = data.funds[Number(value)]
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s)
      notify('کپی شد')
    } catch {
      show(s)
    }
  }
  if (kind in services || ['transfer', 'bill', 'topup', 'junior', 'fundBuy', 'product'].includes(kind))
    return <Payment kind={kind} value={value} />
  if (t && ['receipt', 'success'].includes(kind))
    return (
      <>
        <h1>{kind === 'success' ? 'تراکنش موفق' : 'جزئیات تراکنش'}</h1>
        <Row title={t.title} sub={t.detail} icon={t.icon} />
        <Pair label="مبلغ">{money(Math.abs(t.amount))}</Pair>
        <Pair label="حساب">{data.accounts[t.account].title}</Pair>
        <Pair label="زمان">{t.date}</Pair>
        <Pair label="شماره پیگیری">{fa(t.id)}</Pair>
        <Pair label="وضعیت">{t.order && a.orderCancelled ? 'بازپرداخت شد' : t.status || 'موفق'}</Pair>
        <button className="primary" onClick={close}>
          تمام
        </button>
        <button
          className="soft"
          onClick={() => copy(t.title + ' · ' + money(Math.abs(t.amount)) + ' · ' + fa(t.id))}
        >
          کپی رسید
        </button>
        {copied && <p>{copied}</p>}
      </>
    )
  switch (kind) {
    case 'card':
    case 'b':
      return (
        <>
          <h1>{account.title}</h1>
          <p>شماره کارت</p>
          <button className="soft" onClick={() => copy(account.number)}>
            <bdi dir="ltr">{fa(account.number.match(/.{4}/g)!.join(' '))}</bdi> · کپی
          </button>
          <p>شماره شبا</p>
          <button className="soft" onClick={() => copy(account.iban)}>
            {account.iban} · کپی
          </button>
          {copied && <input readOnly value={copied} onFocus={(e) => e.target.select()} />}
          <button className="primary" onClick={() => go('activity', 'bank' + bank)}>
            مشاهده تراکنش‌ها
          </button>
        </>
      )
    case 'fund':
      return (
        <>
          <h1>{fund.title}</h1>
          <Row icon={fund.icon} title={fund.title} sub={fund.description} />
          <Pair label="ارزش دارایی">{money(fund.value)}</Pair>
          <Pair label="سهم در سبد">{share(fund.value)}</Pair>
          <Pair label="تغییر این ماه">{money(fund.gain)}</Pair>
          <button className="primary" onClick={() => open('fundBuy', value)}>
            خرید {fund.title}
          </button>
          <button
            className="soft"
            onClick={() =>
              ask(value === '0' ? 'اگه ۵۰ میلیون ریال صندوق طلا بخرم چی؟' : 'صندوق‌ها رو مقایسه کن')
            }
          >
            بررسی با دستیار
          </button>
        </>
      )
    case 'more':
      return (
        <>
          <h1>خدمات کیف پول</h1>
          <Grid
            items={[
              'transfer',
              'topup',
              'card',
              'bill',
              'auto',
              'chequeBook',
              'junior',
              'split',
              'mandate',
              'receipts',
              'refund',
            ]}
          />
        </>
      )
    case 'allDaily':
      return (
        <>
          <h1>همه خدمات</h1>
          <Grid items={[...daily.slice(0, 7), 'receipts', 'laptop', 'phone', 'camera', 'console']} />
        </>
      )
    case 'edit': {
      const list =
        value === 'quick'
          ? [
              'send',
              'bills',
              'receipts',
              'moreHome',
              'topup',
              'card',
              'junior',
              'auto',
              'chequeBook',
              'refund',
              'split',
              'store',
            ]
          : [
              'auto',
              'chequeBook',
              'mandate',
              'junior',
              'refund',
              'split',
              'bill',
              'moreWallet',
              'topup',
              'transfer',
              'card',
              'receipts',
            ]
      return (
        <>
          <h1>ویرایش دسترسی‌ها</h1>
          <p>اول جایگاه را انتخاب کن، بعد خدمت مورد نظر را بزن.</p>
          <div className="slots">
            {order.map((k, i) => (
              <button className={index === i ? 'on' : ''} key={k} onClick={() => select(i)}>
                {labels[k]}
              </button>
            ))}
          </div>
          <Grid
            items={list}
            action={(key) => {
              const next = [...order],
                old = next.indexOf(key)
              if (old !== -1) next[old] = next[index]
              next[index] = key
              reorder(next)
              select((index + 1) % next.length)
            }}
          />
          <button
            className="primary"
            onClick={() => {
              save(value === 'quick' ? { quick: order } : { services: order })
              close()
              notify('تغییرات ذخیره شد')
            }}
          >
            ذخیره تغییرات
          </button>
        </>
      )
    }
    case 'chequeBook':
      return (
        <>
          <h1>مشخصات چک صیادی</h1>
          <Row
            title={'در وجه ' + data.cheque.name}
            icon="cheque"
            sub={'پایان شناسه ' + data.cheque.end}
          />
          <Pair label="تاریخ سررسید">{data.cheque.date}</Pair>
          <Pair label="مبلغ چک">{money(data.cheque.amount)}</Pair>
          <Pair label="موجودی حساب بلو">{money(a.balances[0])}</Pair>
          <button className="primary" onClick={() => open('topup')}>
            شارژ حساب
          </button>
        </>
      )
    case 'auto':
      return (
        <>
          <h1>پرداخت خودکار</h1>
          {a.schedule > 0 && (
            <Row
              icon="gold"
              title={money(a.schedule)}
              sub="خرید خودکار طلا · یکم هر ماه"
              end={
                <button className="link" onClick={() => save({ schedule: 0 })}>
                  توقف خرید
                </button>
              }
            />
          )}
          {a.reminder && (
            <Row
              title="یادآوری خرید طلا"
              end={
                <button className="link" onClick={() => save({ reminder: false })}>
                  حذف
                </button>
              }
            />
          )}
          {!a.schedule && !a.reminder && <p>هنوز برنامه‌ای ثبت نکردی.</p>}
          <button className="primary" onClick={() => ask('می‌خوام هر ماه طلا بخرم')}>
            برنامه‌ریزی با دستیار
          </button>
        </>
      )
    case 'budget':
      return (
        <>
          <h1>{value}</h1>
          <Pair label="سقف فعلی">{money(a.budgets[value!])}</Pair>
          <Amount value={amount} onChange={change} />
          <button
            className="primary"
            disabled={!amount}
            onClick={() => {
              save({ budgets: { ...a.budgets, [value!]: amount } })
              close()
            }}
          >
            ذخیره سقف جدید
          </button>
          <button
            className="danger"
            onClick={() => {
              const budgets = { ...a.budgets }
              delete budgets[value!]
              save({ budgets })
              close()
            }}
          >
            حذف سقف هزینه
          </button>
        </>
      )
    case 'split':
      return (
        <>
          <h1>تقسیم دُنگ</h1>
          <Amount value={amount} onChange={change} />
          <label className="field">
            تعداد نفرات
            <input
              inputMode="numeric"
              value={input}
              onChange={(e) => update(digits(e.target.value).slice(0, 3))}
            />
          </label>
          {+input > 0 && <Pair label="سهم هر نفر">{money(Math.ceil(amount / +input))}</Pair>}
          <button
            className="primary"
            disabled={!amount || +input < 2}
            onClick={() => copy('سهم هر نفر ' + money(Math.ceil(amount / +input)))}
          >
            کپی سهم هر نفر
          </button>
          {copied && <p>{copied}</p>}
        </>
      )
    case 'mandate':
      return (
        <>
          <h1>حساب وکالتی</h1>
          <Row icon="mandate" title="حساب اصلی بلو" sub="در حال حاضر وکالتی به این حساب متصل نیست." />
          <button className="primary" onClick={() => go('support')}>
            گفت‌وگو با پشتیبانی بلو
          </button>
        </>
      )
    case 'catalog':
    case 'scan':
      return (
        <>
          <h1>{kind === 'scan' ? 'جست‌وجو با بارکد' : value || 'فروشگاه بلو'}</h1>
          {kind === 'scan' && (
            <label className="field">
              بارکد آزمایشی ۱۰۰۱ تا ۱۰۰۴
              <input
                inputMode="numeric"
                value={input}
                onChange={(e) => update(digits(e.target.value))}
              />
            </label>
          )}
          {data.products.map(
            (p, i) =>
              (!value || value === p.type) &&
              String(1001 + i).startsWith(input) && (
                <Row
                  icon={p.icon}
                  title={p.title}
                  key={i}
                  sub={money(p.price)}
                  onClick={() => open('product', p.title)}
                />
              ),
          )}
          {input && !data.products.some((_, i) => String(1001 + i).startsWith(input)) && (
            <p>بارکد پیدا نشد.</p>
          )}
        </>
      )
    case 'stores':
      return (
        <>
          <h1>فروشگاه‌های نزدیک</h1>
          {data.stores.map((s) => (
            <Row
              key={s.title}
              icon={s.icon}
              title={s.title}
              sub={s.address}
              end={number(s.rate) + '٪'}
              onClick={() => open('storeInfo', s.title)}
            />
          ))}
        </>
      )
    case 'storeInfo':
      if (store)
        return (
          <>
            <h1>{store.title}</h1>
            <Row
              icon={store.icon}
              title={store.address}
              sub={number(store.rate) + '٪ برگشت پول هنگام پرداخت با بلوکارت'}
            />
            <button className="primary" onClick={() => open('stores')}>
              همه فروشگاه‌ها
            </button>
          </>
        )
      break
    case 'attach':
      return (
        <>
          <h1>ایده برای گفت‌وگو</h1>
          <AttachExamples />
          <h2>پیوست تراکنش</h2>
          {a.transactions.slice(0, 5).map((tx) => (
            <Row
              key={tx.id}
              icon={tx.icon}
              title={tx.title}
              sub={money(Math.abs(tx.amount))}
              onClick={() => ask(tx.order ? 'سفارش هدفونم کجاست؟' : 'رسید ' + tx.title + ' ' + tx.id)}
            />
          ))}
        </>
      )
  }
  return <h1>جزئیات</h1>
}
