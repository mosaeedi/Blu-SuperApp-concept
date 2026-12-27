import { ClubEntry } from './stories'
import { unreadAnnouncements } from './announcements'
import { Banner } from './banner'
import { useState } from 'react'
import { art, data, fa, gain, money, number, share, sum, total, type Icon, type Transaction } from './model'
import {
  Art,
  AssistantIcon,
  MemberAvatar,
  Row,
  Status,
  Title,
  tabs,
  useApp,
  useSwipe,
  type Route,
} from './ui'

export const labels: Record<string, string> = {
  send: 'انتقال پول',
  bills: 'پرداخت قبض',
  receipts: 'رسیدها',
  moreHome: 'بیشتر',
  card: 'شماره کارت و شبا',
  transfer: 'انتقال پول',
  topup: 'شارژ حساب',
  b: 'بلو بانک',
  auto: 'پرداخت خودکار',
  chequeBook: 'چک صیادی',
  mandate: 'حساب وکالتی',
  junior: 'جونیور',
  refund: 'برگشت پول',
  split: 'دُنگ',
  bill: 'پرداخت قبض',
  moreWallet: 'بیشتر',
  utility: 'اینترنت، قبض',
  store: 'فروشگاه',
  insurance: 'بیمه',
  car: 'خودرو',
  travel: 'گردشگری',
  grocery: 'سوپرمارکت',
  health: 'سلامت',
  moreShop: 'بیشتر',
  phone: 'تلفن همراه',
  laptop: 'لپ‌تاپ',
  camera: 'دوربین',
  console: 'کنسول',
}
export const daily = ['utility', 'store', 'insurance', 'car', 'travel', 'grocery', 'health', 'moreShop']

// Warm small, above-the-fold images without delaying the first screen or fetching the catalog.
export function warmTabArt(services: string[]) {
  const names = [
    ...daily, ...services, 'phone', 'laptop', 'camera', 'console', 'b', 'topup', 'transfer', 'card',
    'home', 'everydayOn', 'investOn', 'bMini', 'nearby', 'pie', 'goldPlot', 'cardGlow', 'logo',
  ]
  for (const url of new Set(names.map((name) => art[name as Icon]))) {
    if (!url) continue
    const image = new Image()
    image.fetchPriority = 'low'
    image.src = url
  }
}
export function Grid({
  items,
  action,
  badges = {},
}: {
  items: string[]
  action?: (id: string) => void
  badges?: Record<string, string>
}) {
  const { go, open } = useApp()
  function select(key: string) {
    if (action) return action(key)
    switch (key) {
      case 'receipts':
        return go('activity')
      case 'moreHome':
      case 'moreWallet':
        return open('more')
      case 'moreShop':
        return open('allDaily')
      case 'refund':
        return go('activity', 'rewards')
      case 'store':
        return open('catalog')
      case 'bills':
      case 'utility':
        return open('bill')
      case 'send':
        return open('transfer')
      case 'phone':
      case 'camera':
      case 'console':
      case 'laptop':
        return open('catalog', labels[key])
      default:
        return open(key)
    }
  }
  return (
    <div className="grid">
      {items.map((key) => (
        <button key={key} onClick={() => select(key)}>
          <Art
            name={key}
            size={60}
            className={key.startsWith('more') ? 'more-dots' : key === 'b' ? 'blu-logo' : ''}
          />
          {badges[key] && <em>{badges[key]}</em>}
          {labels[key]}
        </button>
      ))}
    </div>
  )
}

type Tab = (typeof tabs)[number]
const titles = { wallet: 'کیف پول', home: 'خانه', invest: 'سرمایه', everyday: 'هر روز با بلو' }
const views = { home: Home, wallet: Wallet, invest: Invest, everyday: Everyday }

export function Overview({
  leaving,
  onSettled,
}: {
  leaving?: { from: Route; offset: number }
  onSettled: () => void
}) {
  const { go, route, a, bank } = useApp()
  const page = route.page as Tab
  const previous = leaving?.from.page as Tab | undefined
  return (
    <>
      <div className="backdrop" aria-hidden="true">
        {tabs.map((tab) => (
          <div key={tab} data-sky={tab} className={page === tab ? 'lit' : previous === tab ? 'last' : ''}>
            {tab === 'home' && (
              <>
                <Art name="glow2" className="wash left-wash" />
                <Art name="glow3" className="wash right-wash" />
              </>
            )}
            {tab === 'invest' && <Art name="investGlow" className="wash investing" />}
            {tab === 'everyday' && <Art name="shopGlow" className="wash shopping" />}
          </div>
        ))}
      </div>
      <Status
        light={page === 'home'}
        variant={page === 'everyday' ? 'E' : page === 'wallet' && bank ? 'M' : ''}
      />
      <header className="head main-head">
        <button
          aria-label="پروفایل"
          aria-description={data.plans[a.membership].name}
          className="avatar"
          onClick={() => go('profile')}
        >
          <MemberAvatar />
          {unreadAnnouncements(a).length > 0 && <Art name="inboxDot" className="inbox-dot" />}
        </button>
        <div className="tab-heading">
          {previous && (
            <span key={previous} aria-hidden="true" className={previous === 'home' ? 'light' : ''}>
              {titles[previous]}
            </span>
          )}
          <h1 key={page}>{titles[page]}</h1>
        </div>
        <ClubEntry />
      </header>
      <div className="tab-panels">
        {(previous ? [previous, page] : [page]).map((tab) => {
          const Content = views[tab]
          const exiting = tab !== page
          return (
            <div
              key={tab}
              data-tab={tab}
              inert={exiting}
              aria-hidden={exiting || undefined}
              className={exiting ? 'tab-out' : previous ? 'tab-in' : ''}
              style={exiting ? { top: leaving?.offset } : undefined}
              onAnimationEnd={(event) => {
                if (event.animationName === 'tab-lift') onSettled()
              }}
            >
              <Content />
            </div>
          )
        })}
      </div>
    </>
  )
}
function Home() {
  const { a, open, go, ask } = useApp()
  const [second, switchSlide] = useState<boolean>()
  const swipe = useSwipe(() => switchSlide(!second))
  const cash = sum(
    a.transactions.filter((t) => t.account === 0 && t.category === 'rewards').map((t) => t.amount),
  )
  const cheque = data.cheque
  return (
    <div className="content">
      <div className="hero" {...swipe}>
        <div className={second === undefined ? 'story' : 'story changed'} key={String(second)}>
          <button className="ask-badge" onClick={() => ask()}>
            <AssistantIcon size={20} />
            {second ? 'دستیار بلو' : 'دستیار سرمایه'}
          </button>
          {second ? (
            <button className="cheque" onClick={() => open('chequeBook')}>
              <span>
                {cheque.date}
                <b>{money(cheque.amount)}</b>
              </span>
              <Art name="cheque" size={91} />
            </button>
          ) : (
            <button
              aria-label="نمودار ارزش سرمایه‌گذاری"
              className="hero-chart"
              onClick={() => go('invest')}
            >
              <Art name="portfolioPlot" />
            </button>
          )}
          <b className="insight">
            {second
              ? 'پیش از سررسید، موجودی حساب بلو را مرور کن.'
              : 'این ماه ارزش سبدت ' + money(gain) + ' بیشتر شده.'}
          </b>
          <button
            className="glass"
            onClick={() => (second ? open('chequeBook') : ask('این ماه چقدر سود کردم؟'))}
          >
            <span>
              <b>{second ? 'مشخصات چک صیادی' : 'چه چیزی ارزش سبدم را تغییر داد؟'}</b>
              <small>
                {second
                  ? 'در وجه ' + cheque.name + ' · پایان شناسه ' + cheque.end
                  : 'سهم هر صندوق را با دستیار ببین.'}
              </small>
            </span>
            <strong>
              {second ? 'مشاهده چک' : 'شروع چت'}
              <Art name="start" />
            </strong>
          </button>
        </div>
        <button aria-label="داستان بعدی" className="dots" onClick={() => switchSlide(!second)}>
          <Art name={second ? 'dots2' : 'dots1'} />
        </button>
      </div>
      <div>
        <Title link="ویرایش" onClick={() => open('edit', 'quick')}>
          دسترسی سریع
        </Title>
        <Grid items={a.quick} />
      </div>
      <button className="promo" onClick={() => go('everyday')}>
        <span>
          <b>برگشت پول در بلومارکت</b>
          <small>با خرید از پیشنهادهای منتخب بلومارکت</small>
          <strong>
            دیدن پیشنهادها <Art name="whiteArrow" />
          </strong>
        </span>
        <Art name={second ? 'shopping' : 'marketBag'} size={88} />
      </button>
      <div>
        <Title>برای شما</Title>
        <div className="duo">
          {[true, false].map((club) => (
            <button
              key={String(club)}
              className={'bento ' + (club ? 'warm' : 'cool')}
              onClick={() => (club ? go('club') : go('activity', 'rewards'))}
            >
              <span className="between">
                <b>{club ? 'بلوکلاب' : 'برگشت پول'}</b>
                <Art size={50} name={club ? 'trophy' : 'cashback'} />
              </span>
              {!club && <em>۵٪</em>}
              <strong>
                {club ? (a.points >= 500 ? '۱ پاداش آماده' : 'جمع کردن بلور') : money(cash)}
              </strong>
              <small className="between">
                {club ? 'قابل دریافت با امتیازها' : 'دریافتی این ماه'}
                <Art name={club ? 'brownArrow' : 'blueArrow'} />
              </small>
            </button>
          ))}
        </div>
      </div>
      <div className="duo">
        {[true, false].map((j) => (
          <button
            key={String(j)}
            className="widget"
            onClick={() => (j ? open('junior') : go('invest'))}
          >
            <span className="between">
              <span>
                <b>{j ? 'موجودی شایان' : 'قیمت طلا'}</b>
                <small>{j ? 'بدون قلک' : 'هر گرم'}</small>
              </span>
              <Art name={j ? 'shayan' : 'gold'} size={52} />
            </span>
            <span className={'tag ' + (j ? 'orange' : '')}>
              {j ? 'جونیور' : '↑ ' + number(data.market.returns[0]) + '٪'}
            </span>
            <strong>{money(j ? a.junior : data.market.gold)}</strong>
          </button>
        ))}
      </div>
      <div>
        <Title>با بلو شروع کن</Title>
        <div className="box discovery">
          <Row
            icon="shop"
            title="فروشگاه‌های نزدیک"
            sub="خرید حضوری از پذیرنده‌های بلو"
            onClick={() => go('everyday')}
          />
          <Row
            icon="gold"
            title="سرمایه‌گذاری در طلا"
            sub="مشاهده صندوق طلا و شرایط خرید"
            onClick={() => go('invest')}
          />
          <button className="soft" onClick={() => go('wallet')}>
            پرداخت و انتقال در کیف پول
          </button>
        </div>
      </div>
    </div>
  )
}
export function TxRow({ tx }: { tx: Transaction }) {
  const { open, go } = useApp()
  return (
    <Row
      icon={tx.icon}
      title={tx.title}
      sub={tx.date}
      end={<span className={tx.amount > 0 ? 'positive' : ''}>{money(Math.abs(tx.amount))}</span>}
      onClick={() => (tx.order ? go('order') : open('receipt', tx.id))}
    />
  )
}
function Wallet() {
  const { a, bank, setBank, save, open, go } = useApp()
  const [changed, setChanged] = useState(false)
  const toggle = () => {
    setChanged(true)
    setBank(1 - bank)
  }
  const swipe = useSwipe(toggle)
  const info = data.accounts[bank]
  return (
    <div className="content">
      <div className="carousel" {...swipe}>
        <button className="edge right" aria-label="کارت بعدی" onClick={toggle} />
        <button className="edge left" aria-label="کارت قبلی" onClick={toggle} />
        <div className={changed ? 'card changed' : 'card'} key={bank}>
          {!bank && <Art name="cardGlow" className="card-glow" />}
          <div className="between">
            <b>
              {info.title} {!bank && <span>حساب اصلی</span>}
            </b>
            <Art name={bank ? 'mellat' : 'logo'} size={bank ? 26 : undefined} />
          </div>
          <button className="balance" onClick={() => save({ privacy: !a.privacy })}>
            <small>موجودی قابل برداشت {!bank && <Art name="eye" />}</small>
            <strong>{a.privacy ? '••••••••' : money(a.balances[bank])}</strong>
          </button>
          <div className="between">
            <button className="masked" onClick={() => open('card')}>
              <bdi dir="ltr">
                {fa(
                  info.number.slice(0, 4) +
                    ' ' +
                    info.number.slice(4, 6) +
                    '** **** ' +
                    info.number.slice(-4),
                )}
              </bdi>
              {!bank && <Art name="copy" />}
            </button>
            {!bank && <Art name="lovely" />}
          </div>
        </div>
        <button aria-label="تغییر کارت" className="dots" onClick={toggle}>
          <Art name="pagination" />
        </button>
      </div>
      <div>
        <Title>دسترسی سریع</Title>
        <Grid
          items={
            bank ? ['topup', 'transfer', 'card', 'moreWallet'] : ['b', 'topup', 'transfer', 'card']
          }
        />
      </div>
      <Banner
        title="این ماه ۸ میلیون تومان بیشتر خرج کردی!"
        body="ببین این ماه بیشتر کجا خرج کردی و رسیدهای کارتت رو مرور کن."
        cta="مرور هزینه‌ها با دستیار بلو"
        question="این ماه بیشتر کجا خرج کردم؟"
      />
      <div>
        <Title link="ویرایش" onClick={() => open('edit', 'services')}>
          خدمات کیف پول
        </Title>
        <Grid items={bank ? a.services.slice(0, 4) : a.services} badges={{ refund: '۵٪' }} />
      </div>
      {Object.keys(a.budgets).length > 0 && (
        <div>
          <Title>سقف هزینه ماهانه</Title>
          {Object.entries(a.budgets).map(([name, n]) => (
            <Row
              key={name}
              title={name}
              icon="receipts"
              sub={money(n)}
              onClick={() => open('budget', name)}
            />
          ))}
        </div>
      )}
      <div>
        <Title>آخرین تراکنش‌های این کارت</Title>
        <div className="box tx-list">
          {a.transactions
            .filter((t) => t.account === bank)
            .slice(0, 3)
            .map((t) => (
              <TxRow key={t.id} tx={t} />
            ))}
          <button className="soft" onClick={() => go('activity', 'bank' + bank)}>
            همه تراکنش‌های این کارت
          </button>
        </div>
      </div>
    </div>
  )
}
function Invest() {
  const { a, open, ask } = useApp()
  const [hide, setHide] = useState(false),
    [period, setRange] = useState<number>()
  const range = period ?? 0
  const swipe = useSwipe((d) => setRange((range + d + 3) % 3))
  const fund = (i: number) => open('fund', String(i))
  const pending = a.transactions.filter((t) => t.status === 'در انتظار انجام معامله')
  return (
    <div className="content">
      <div className="portfolio">
        <div className="between">
          <button onClick={() => setHide(!hide)}>
            <small>
              ارزش کل سبد <Art name="eyeDark" />
            </small>
            <strong>{hide ? '••••••••' : money(total)}</strong>
            <span className="tag">
              {hide ? '••••' : '↑ ' + number(gain) + ' ریال تغییر ارزش در این ماه'}
            </span>
          </button>
          <button aria-label="ترکیب سبد" onClick={() => ask('ترکیب سبدم رو نشون بده')}>
            <Art name="pie" />
          </button>
        </div>
        {data.funds.map(
          (f, i) =>
            f.value > 0 && (
              <button key={i} className="allocation" onClick={() => fund(i)}>
                <Art name={f.icon + 'Dot'} />
                {share(f.value)}
                <b className="grow">{f.title}</b>
                <span>{hide ? '••••' : money(f.value)}</span>
              </button>
            ),
        )}
      </div>
      {!!(pending.length || a.schedule || a.reminder) && (
        <div className="box">
          {a.schedule > 0 && (
            <Row
              title="خرید ماهانه طلا"
              sub={money(a.schedule)}
              icon="gold"
              onClick={() => open('auto')}
            />
          )}
          {a.reminder && <Row title="یادآوری خرید طلا" sub="اول هر ماه" onClick={() => open('auto')} />}
          {pending.map((t) => (
            <TxRow key={t.id} tx={t} />
          ))}
        </div>
      )}
      <Banner
        title="چرا ارزش سبد ها تغییر کرد؟"
        body="میتونم برات دقیق بررسی کنم و بگم که تغییرات مربوط به چی بوده."
        cta="بررسی تغییرات با دستیار سرمایه"
        question="این ماه چقدر سود کردم؟"
      />
      <div className="trend" {...swipe}>
        <div className="between">
          <span>
            <b>بازار طلا</b>
            <small className="positive">
              ↑ {number(data.market.returns[range])}٪ در {['۲۴ ساعت', 'ماه', 'سال'][range]} گذشته
            </small>
          </span>
          <span>
            <small>
              <Art name="live" />
              قیمت هر گرم طلا
            </small>
            <b>{money(data.market.gold)}</b>
          </span>
        </div>
        <button
          key={range}
          aria-label="تغییر بازه نمودار"
          onClick={() => setRange((range + 1) % 3)}
          className={period === undefined ? 'plot' : 'plot changed'}
        >
          {!range ? <Art name="goldPlot" /> : <HistoryPlot index={range} />}
        </button>
        <div className="segments">
          {['۲۴ ساعت', '۱ ماه گذشته', '۱ سال گذشته'].map((s, i) => (
            <button onClick={() => setRange(i)} className={range === i ? 'on' : ''} key={s}>
              {s}
            </button>
          ))}
        </div>
        {range === 0 ? (
          <Art name="periods" />
        ) : (
          <div className="periods">
            {[0, 1, 2].map((n) => (
              <i key={n} className={n === range ? 'current' : ''} />
            ))}
          </div>
        )}
      </div>
      <div className="funds">
        <Title link="مقایسه با دستیار" onClick={() => ask('صندوق طلا و درآمد ثابت چه فرقی دارن؟')}>
          صندوق‌های سرمایه‌گذاری
        </Title>
        <div className="duo">
          {data.funds.slice(0, 2).map((f, i) => (
            <button className={'bento ' + (i ? 'cool' : 'warm')} key={f.title} onClick={() => fund(i)}>
              <span className="between">
                <Art name={f.icon} size={56} />
                <span className={'tag ' + (i ? '' : 'orange')}>در سبد · {share(f.value)}</span>
              </span>
              <strong>{f.title}</strong>
              <small className="between">
                {i ? 'بازده و شرایط برداشت' : 'روند ارزش دارایی'}
                <Art name={i ? 'fundArrow' : 'goldArrow'} />
              </small>
            </button>
          ))}
        </div>
        {data.funds.slice(2).map((f, i) => (
          <Row
            key={i}
            icon={f.icon}
            title={
              <>
                {f.title} <span className="tag">{i ? 'جدید' : 'در سبد · ' + share(f.value)}</span>
              </>
            }
            sub={i ? 'آشنایی با صندوق' : 'مشاهده جزئیات دارایی'}
            end={<Art name={i ? 'bronzeArrow' : 'fundArrow'} />}
            onClick={() => fund(i + 2)}
          />
        ))}
      </div>
      <button className="promo" onClick={() => fund(1)}>
        <span>
          <b>صندوق درآمد ثابت</b>
          <small>شرایط سرمایه‌گذاری و برداشت آنی را ببین.</small>
          <strong>
            جزئیات صندوق <Art name="cta" />
          </strong>
        </span>
        <Art name="income" size={76} />
      </button>
    </div>
  )
}
function HistoryPlot({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 310 90" width="310" height="90">
      <defs>
        <linearGradient id="fill" x2="0" y2="1">
          <stop stopColor="#2b77df" stopOpacity=".15" />
          <stop offset="1" stopColor="#2b77df" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={
          (index === 1
            ? 'M3 70 Q23 65 45 45 T90 40 T140 57 T187 35 T245 33 T303 11'
            : 'M3 79 Q30 78 46 69 T86 71 T135 56 T180 39 T239 30 T303 8') + ' L303 90 H3Z'
        }
        fill="url(#fill)"
        stroke="#2768c9"
        strokeWidth="2.7"
        strokeDasharray="330 600"
      />
    </svg>
  )
}
function Everyday() {
  const { go, open } = useApp()
  const [search, query] = useState('')
  const match = (s: string) => s.toLowerCase().includes(search.trim().toLowerCase())
  const products = data.products.filter((p) => match(p.title + p.type)),
    stores = data.stores.filter((s) => match(s.title))
  return (
    <div className="content">
      <div className="search-bar">
        <label className="search">
          <Art name="search" />
          <input
            type="search"
            value={search}
            onChange={(e) => query(e.target.value)}
            placeholder="جست‌وجوی کالا یا فروشگاه..."
          />
        </label>
        <button onClick={() => open('scan')}>
          <Art name="scan" />
          بارکد
        </button>
      </div>
      {!search && (
        <>
          <Grid items={daily} badges={{ insurance: 'جدید', travel: 'جدید' }} />
          <Row
            title="خریدهای من"
            icon="shopping"
            sub="پیگیری سفارش‌ها و دیدن رسید خرید"
            end={<Art name="purchaseArrow" />}
            onClick={() => go('activity', 'shopping')}
          />
          <button className="promo" onClick={() => open('stores')}>
            <span>
              <b>فروشگاه‌های نزدیک</b>
              <small>خرید حضوری با برگشت پول از فروشگاه‌های منتخب</small>
              <strong>
                دیدن فروشگاه‌ها <Art name="cta" />
              </strong>
            </span>
            <Art name="nearby" size={84} />
          </button>
          <div>
            <Title link="مشاهده همه" onClick={() => open('catalog')}>
              کالای دیجیتال
            </Title>
            <Grid
              items={['phone', 'laptop', 'camera', 'console']}
              badges={{ console: '۱۲٪', laptop: '۴ قسط', phone: '۱۰٪' }}
            />
          </div>
          <Banner
            title="دنبال بهترین پیشنهاد ها هستی؟"
            body="بهم بگو چی میخوای و من برات بهترین قیمت و آفر هارو پیدا میکنم."
            cta="شروع جستجو با دستیار خرید"
            question="کدوم پیشنهاد بلومارکت برگشت پول بیشتری داره؟"
          />
        </>
      )}
      {products.length > 0 && (
        <div>
          <Title link="فروشگاه" onClick={() => open('catalog')}>
            خرید از بلو
          </Title>
          <div className="duo products">
            {products.slice(0, search ? 4 : 2).map((p) => (
              <button key={p.title} onClick={() => open('product', p.title)}>
                <span>۴ قسط</span>
                <em>{number(p.rate)}٪ برگشت پول</em>
                <Art name={p.icon} />
                {p.title}
                <b>{money(p.price)}</b>
              </button>
            ))}
          </div>
        </div>
      )}
      {stores.length > 0 && (
        <div>
          <Title link="همه برندها" onClick={() => open('stores')}>
            جایزه خرید
          </Title>
          <div className="brands">
            {stores.map((s) => (
              <button onClick={() => open('storeInfo', s.title)} key={s.title}>
                {s.icon === 'lamiz' ? (
                  <span className="lamiz-logo">
                    <span>
                      <Art name={s.icon} />
                    </span>
                  </span>
                ) : (
                  <Art name={s.icon} />
                )}
                <em>{number(s.rate)}٪</em>
                {s.title}
              </button>
            ))}
          </div>
        </div>
      )}
      {!products.length && !stores.length && (
        <p className="empty">کالا یا فروشگاهی با این نام پیدا نشد.</p>
      )}
    </div>
  )
}
