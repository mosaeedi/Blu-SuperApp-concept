import { useEffect, useRef, useState, type RefObject } from 'react'
import { Art, AssistantIcon, Head, Row, Title, useApp, useSwipe, type Route } from './ui'
import { daily, Grid } from './overview'
import {
  brands,
  catalog,
  charging,
  digi,
  eyewear,
  matches,
  productText,
  tech,
  type Product,
} from './catalog'
import { fa, id as threadId, toman } from './model'

const photo = (name: string) => './shop/' + name + '.webp'
const visited = new WeakSet<Route>()
export function Trainer({ panel }: { panel: RefObject<HTMLElement | null> }) {
  const { route, go } = useApp()
  const [visible, show] = useState(false)
  useEffect(() => {
    const el = panel.current
    if (!el || visited.has(route)) return
    let timer: number
    const engage = () => {
      clearTimeout(timer)
      if (el.scrollTop < 240 || visited.has(route)) return
      timer = window.setTimeout(() => {
        if (
          document.activeElement?.matches('input,textarea') ||
          document.querySelector('dialog[open],.announcement-popup')
        )
          return
        visited.add(route)
        show(true)
        el.removeEventListener('scroll', engage)
        timer = window.setTimeout(() => show(false), 8000)
      }, 650)
    }
    el.addEventListener('scroll', engage, { passive: true })
    return () => {
      clearTimeout(timer)
      el.removeEventListener('scroll', engage)
    }
  }, [panel, route])
  return visible ? (
    <aside className="buy-tip">
      <button onClick={() => go('chat', 'shopping-' + threadId())}>
        <AssistantIcon size={21} />
        <span>
          قیمت‌ها رو برات مقایسه کنم؟<small>فقط اسم کالا رو بگو</small>
        </span>
      </button>
      <button aria-label="بستن راهنما" onClick={() => show(false)}>
        <svg width="21" height="21" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 2L10 10M10 2L2 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </aside>
  ) : null
}

// Keep each history entry's filters and search results when returning from a product.
const views = new WeakMap<Route, Map<string, string>>()
function useView(key: string, initial = '') {
  const { route } = useApp()
  const [value, set] = useState(() => views.get(route)?.get(key) ?? initial)
  return [
    value,
    (v: string) => {
      if (!views.has(route)) views.set(route, new Map())
      views.get(route)!.set(key, v)
      set(v)
    },
  ] as const
}
function Search({
  hint,
  q,
  set,
  scan = false,
}: {
  hint: string
  q: string
  set: (s: string) => void
  scan?: boolean
}) {
  const { open } = useApp()
  return (
    <div className="market-search">
      <Art name="search" size={18} />
      <input
        aria-label={hint}
        placeholder={hint}
        type="search"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {scan && (
        <button aria-label="بارکد" onClick={() => open('scan')}>
          <Art name="scan" size={18} />
        </button>
      )}
    </div>
  )
}
function History() {
  const { go } = useApp()
  return (
    <Row
      title="خریدهای من"
      icon="shopping"
      sub="پیگیری سفارش‌ها و دیدن رسید خرید"
      end={<Art name="purchaseArrow" />}
      onClick={() => go('activity', 'shopping')}
    />
  )
}
function ProductArt({ p }: { p: Product }) {
  return p.photo ? <img alt="" src={photo(p.photo)} /> : <Art name={p.icon} />
}
function Shelf({
  items,
  featured = false,
  offers = [],
}: {
  items: Product[]
  featured?: boolean
  offers?: string[]
}) {
  const { go, open } = useApp()
  return (
    <div className="shelf">
      {featured && (
        <button className="mart-cover" onClick={() => go('shop', 'mart')}>
          <b>بلومارت</b>خرید در ۴ قسط
        </button>
      )}
      {items.map((p, i) => (
        <button key={p.title} onClick={() => open('product', p.title)}>
          {!featured && <small>{p.vendor}</small>}
          <ProductArt p={p} />
          <span>{p.title}</span>
          <b>{toman(p.price / 10)}</b>
          {offers[i] && <em>{offers[i]}</em>}
        </button>
      ))}
    </div>
  )
}
function Glasses() {
  const { open } = useApp()
  const [selected, select] = useView('eyewear')
  const row = selected ? eyewear[brands.indexOf(selected)] : [eyewear[0][0], eyewear[2][0], eyewear[4][2]]
  return (
    <section className="eyewear">
      <div className="between">
        <strong>
          <AssistantIcon size={18} />
          عینک آفتابی برای تو
        </strong>
        {selected && <button onClick={() => select('')}>همه برندها</button>}
      </div>
      <div>
        {['ray.svg', 'oakley.webp', 'pradalogo.svg', 'persol.webp', 'guccilogo.webp'].map((src, i) => (
          <button
            key={src}
            aria-pressed={selected === brands[i]}
            onClick={() => select(selected === brands[i] ? '' : brands[i])}
          >
            <img src={'./shop/' + src} alt={brands[i]} />
          </button>
        ))}
      </div>
      <div>
        {row.map((p) => (
          <button key={p.title} onClick={() => open('product', p.title)}>
            <ProductArt p={p} />
            <small>{p.title.split(' ')[0]}</small>
            <b dir="ltr">{p.title.slice(p.title.indexOf(' ') + 1)}</b>
            <b>{toman(p.price / 10)}</b>
          </button>
        ))}
      </div>
    </section>
  )
}
const vendors = [
  ['دیجی‌کالا', 'فروشگاه اینترنتی', '۵٪ برگشت پول', 'digi', 'digi'],
  ['شیائومی‌شاپ', 'گوشی و کالای دیجیتال', '۴ قسط', 'accessory0', 'mart'],
  ['جانبی', 'لوازم جانبی موبایل', 'ارسال رایگان', 'accessory6', 'mart'],
  ['ریتم', 'صدا و موسیقی', '۳٪ برگشت پول', 'tech2', 'mart'],
  ['علی‌بابا', 'بلیط و اقامت', 'سفر قسطی', 'trip', 'travel'],
  ['ازکی', 'بیمه', '۱۰٪ برگشت پول', 'azki', 'insurance'],
  ['جین‌وست', 'پوشاک', '۱۲٪ برگشت پول', 'jean', 'map:3'],
  ['لمیز', 'قهوه و نوشیدنی', '۲۰٪ برگشت پول', 'lamiz', 'map:0'],
  ['کلانا', 'نان و شیرینی', '۱۵٪ برگشت پول', 'kalana', 'map:1'],
]
function VendorRows({ ids }: { ids: number[] }) {
  const { go, open } = useApp()
  return (
    <div className="vendor-rows">
      {ids.map((i) => {
        const [name, desc, offer, pic, to] = vendors[i]
        return (
          <button
            key={i}
            onClick={() =>
              ['travel', 'insurance'].includes(to)
                ? open(to)
                : go('shop', to === 'mart' ? 'vendor:' + name : to)
            }
          >
            <img alt="" src={photo(pic)} />
            <span>
              {name}
              <small>{desc}</small>
            </span>
            <em>{offer}</em>
            <Art name="purchaseArrow" />
          </button>
        )
      })}
    </div>
  )
}
const groups = ['برترین‌ها', 'دیجیتال', 'سفر و خدمات', 'سبک زندگی']
const sets = [
  [0, 4, 7, 2],
  [0, 1, 2, 3],
  [4, 5],
  [6, 7, 8],
]
function Directory({ full = false }) {
  const { go } = useApp()
  const [g, pick] = useView('group', groups[0]),
    [q, set] = useView('directory')
  return full ? (
    <>
      <Search hint="جست‌وجوی نام فروشگاه" q={q} set={set} />
      {groups.slice(1).map((name, i) => {
        const list = sets[i + 1].filter((j) => matches(vendors[j].join(' '), q))
        return list.length ? (
          <section key={name}>
            <h2>{i ? name : 'دیجیتال و لوازم جانبی'}</h2>
            <VendorRows ids={list} />
          </section>
        ) : null
      })}
      {!vendors.some((v) => matches(v.join(' '), q)) && <Empty />}
    </>
  ) : (
    <section>
      <Title link="همه" onClick={() => go('shop', 'directory')}>
        فروشگاه‌ها
      </Title>
      <Chips items={groups} value={g} set={pick} />
      <VendorRows ids={sets[groups.indexOf(g)]} />
    </section>
  )
}
function Chips({ items, value, set }: { items: string[]; value: string; set: (s: string) => void }) {
  return (
    <div className="market-chips">
      {items.map((x) => (
        <button key={x} aria-pressed={value === x} onClick={() => set(x)}>
          {x}
        </button>
      ))}
    </div>
  )
}
function Empty() {
  return <p className="empty">نتیجه‌ای پیدا نشد. یه اسم دیگه رو امتحان کن.</p>
}
function Results({
  q,
  items = catalog,
  stores = false,
}: {
  q: string
  items?: Product[]
  stores?: boolean
}) {
  const { open } = useApp()
  const rows = items.filter((p) => matches(productText(p), q)),
    ids = vendors.flatMap((v, i) => (stores && matches(v[0], q) ? [i] : []))
  return (
    <>
      {!!ids.length && <VendorRows ids={ids} />}
      <div className="market-results">
        {rows.map((p) => (
          <button key={p.title} onClick={() => open('product', p.title)}>
            <ProductArt p={p} />
            <span>
              {p.title}
              <small>{p.vendor}</small>
            </span>
            <b>{toman(p.price / 10)}</b>
          </button>
        ))}
        {!rows.length && !ids.length && <Empty />}
      </div>
    </>
  )
}

function Campaigns() {
  const { go, open } = useApp()
  const [page, show] = useState(0)
  const swipe = useSwipe((d) => show((page + d + 3) % 3))
  const offers = [
    ['digi', '۵٪ برگشت پول با بلو', 'خرید با اعتبار بلو'],
    ['trip', 'بلیط و اقامت در ۴ قسط', 'دیدن شرایط'],
    ['campaign', 'شگفت‌انگیزهای امروز', 'دیدن پیشنهادها'],
  ]
  return (
    <div {...swipe}>
      <button
        className={'shop-banner slide-' + page}
        onClick={() => (page === 1 ? open('travel') : go('shop', 'digi'))}
      >
        <img alt="" src={photo(offers[page][0])} />
        {page === 1 ? (
          <b>علی‌بابا</b>
        ) : (
          <img width="103" className="digi-logo" alt="دیجی‌کالا" src="./shop/wordmark.png" />
        )}
        <strong>{offers[page][1]}</strong>
        <span>{offers[page][2]}　‹</span>
      </button>
      <div className="market-dots">
        {offers.map((a, i) => (
          <button key={a[0]} aria-label={a[1]} aria-pressed={i === page} onClick={() => show(i)} />
        ))}
      </div>
    </div>
  )
}
function InstagramLink() {
  const { go } = useApp()
  return (
    <button className="insta-link" onClick={() => go('shop', 'instagram')}>
      <strong>
        <img src="./shop/insta.png" alt="" />
        خرید از اینستاگرام
      </strong>
      <small>دیدن ویترین پیج‌ها　←</small>
      {['gold', 'leather', 'clay'].map((s) => (
        <img key={s} alt="" src={photo(s)} />
      ))}
    </button>
  )
}
export function Everyday() {
  const [mode, pick] = useView('mode', 'اینترنتی'),
    [q, set] = useView('search' + mode)
  const local = mode === 'حضوری'
  const { open } = useApp()
  return (
    <div className="market content">
      <div>
        <div className="shop-tabs">
          {['اینترنتی', 'حضوری'].map((m, i) => (
            <button key={m} aria-pressed={mode === m} onClick={() => pick(m)}>
              <img alt="" src={'./shop/' + (i ? 'store' : 'globe') + '.svg'} />
              {m}
            </button>
          ))}
        </div>
        <Search
          scan
          q={q}
          set={set}
          hint={local ? 'جست‌وجوی محله یا فروشگاه' : 'جست‌وجوی کالا یا فروشگاه'}
        />
      </div>
      {local ? (
        <Nearby q={q} />
      ) : q ? (
        <Results q={q} stores />
      ) : (
        <>
          <Campaigns />
          <Grid items={daily} badges={{ insurance: 'جدید', travel: 'جدید' }} />
          <InstagramLink />
          <Shelf items={tech} featured offers={['۱۰٪ تخفیف', '۸٪ تخفیف', '۱۵٪ تخفیف', '۱۲٪ تخفیف']} />
          <Glasses />
          <button className="shop-banner travel-offer" onClick={() => open('travel')}>
            <img alt="" src={photo('trip')} />
            <strong>سفر با علی‌بابا</strong>بلیط و اقامت در ۴ قسط<span>دیدن شرایط　‹</span>
          </button>
          <section>
            <h2>برای شارژ گوشی</h2>
            <Shelf items={charging} offers={['۴ قسط', '۶٪ برگشت پول', 'ارسال رایگان']} />
          </section>
          <Directory />
          <History />
        </>
      )}
    </div>
  )
}
const categories = ['موبایل', 'پوشیدنی', 'خانه و آشپزخانه', 'لوازم جانبی']
function Digikala() {
  const { open } = useApp()
  const [q, set] = useView('digi')
  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <>
      <header className="between digi-head">
        <Return />
        <img width="103" alt="دیجی‌کالا" src="./shop/wordmark.png" />
        <button
          onClick={() => {
            set('')
            requestAnimationFrame(() => jump('perks'))
          }}
        >
          مزایای بلو
        </button>
      </header>
      <Search hint="جست‌وجو در دیجی‌کالا" q={q} set={set} />
      {q ? (
        <Results items={digi} q={q} />
      ) : (
        <>
          <button className="shop-banner digi-sale" onClick={() => jump('today')}>
            <img alt="" src={photo('campaign')} />
            ویژهٔ مشتریان بلو<strong>۵٪ برگشت پول</strong>تا سقف ۳۰۰ هزار تومان
            <span>دیدن پیشنهادها　‹</span>
          </button>
          <div className="shop-cats">
            {categories.map((s, i) => (
              <button key={s} onClick={() => set(s)}>
                <ProductArt p={digi[i === 3 ? 6 : i]} />
                {s}
              </button>
            ))}
          </div>
          <section id="today">
            <div className="between">
              <h2>شگفت‌انگیزهای امروز</h2>
              <small>تا ساعت ۲۴</small>
            </div>
            <div className="deals">
              {digi.slice(0, 2).map((p, i) => (
                <button key={p.title} onClick={() => open('product', p.title)}>
                  <ProductArt p={p} />
                  <em>{i ? '۱۵٪' : '۱۰٪'}</em>
                  {p.title}
                  <del>{i ? '۴٬۰۰۰٬۰۰۰' : '۳۰٬۰۰۰٬۰۰۰'}</del>
                  <b>{toman(p.price / 10)}</b>
                  <small>{i ? '۱۷۰' : '۳۰۰'} هزار تومان برگشت پول</small>
                </button>
              ))}
            </div>
          </section>
          <button className="digi-compare" onClick={() => open('product', digi[1].title)}>
            <strong>
              <AssistantIcon size={18} />
              این ساعت رو چطور بخری؟
            </strong>
            <span>
              <ProductArt p={digi[1]} />
              ساعت هوشمند
              <br />
              قیمت امروز ۳٬۴۰۰٬۰۰۰ تومان
            </span>
            <span>
              <span>
                پرداخت با بلوکارت<b>۳٬۲۳۰٬۰۰۰ تومان</b>بعد از برگشت پول
              </span>
              <span>
                خرید قسطی<b>۴ × ۸۵۰٬۰۰۰ تومان</b>بدون برگشت پول
              </span>
            </span>
            <small>با پرداخت نقدی ۱۷۰ هزار تومان کمتر می‌پردازی.</small>
          </button>
          <section>
            <button className="shop-banner coffee-home" onClick={() => set(categories[2])}>
              <img src={photo('promo')} alt="" />
              <strong>کافه‌ی خونه‌ات</strong>از آسیاب تا اسپرسوساز
            </button>
            <Shelf
              items={digi.filter((p) => p.type === categories[2])}
              offers={['۴ قسط', '۴ قسط', '۴ قسط']}
            />
          </section>
          <section>
            <h2>لوازم جانبی زیر یک میلیون</h2>
            <Shelf items={digi.slice(-3)} />
          </section>
          <section className="shop-note" id="perks">
            <h2>شرایط برگشت پول با بلو</h2>خریدت رو با بلوکارت پرداخت کن. تا سقف ۳۰۰ هزار تومان از مبلغ
            خرید، ۷۲ ساعت بعد از تحویل به حسابت برمی‌گرده.
            <button onClick={() => jump('today')}>برگشت به پیشنهادها</button>
          </section>
        </>
      )}
    </>
  )
}
function Return() {
  const { back } = useApp()
  return <button onClick={back}>›　روزمره</button>
}
const places = [
  ['لمیز', 'میدان ونک، ابتدای ملاصدرا', 'کافه', 'flower0', 'lamiz', 20, 250, 4, 72, 37],
  ['کلانا', 'گاندی، خیابان هفدهم', 'نان و شیرینی', 'mall2', 'kalana', 15, 400, 6, 78, 64],
  ['گل بهار', 'خیابان برزیل، پلاک ۲۴', 'گل‌فروشی', 'flower3', 'flower3', 8, 550, 8, 26, 29],
  ['جین‌وست', 'ملاصدرا، مرکز خرید ونک', 'پوشاک', 'mall3', 'jean', 12, 700, 10, 22, 57],
  ['آسمان', 'خیابان ونک، پلاک ۸', 'مرکز خرید', 'mall1', 'mall1', 10, 900, 13, 70, 23],
] as const
function PlaceRows({ q = '' }: { q?: string }) {
  const { go } = useApp()
  const ids = places.flatMap((p, i) => (matches('ونک' + p.slice(0, 3).join(' '), q) ? [i] : []))
  return ids.length ? (
    <div className="vendor-rows">
      {ids.map((i) => {
        const [name, address, , pic, , rate, distance] = places[i]
        return (
          <button key={name} onClick={() => go('shop', 'map:' + i)}>
            <img src={photo(pic)} alt="" />
            <span>
              {name}
              <small>{address}</small>
            </span>
            <em>
              {fa(rate)}٪ برگشت پول
              <br />
              {fa(distance)} متر
            </em>
          </button>
        )
      })}
    </div>
  ) : (
    <Empty />
  )
}
function MapView({ full = false, initial = 0 }: { full?: boolean; initial?: number }) {
  const { go, back } = useApp()
  const [idx, select] = useState(initial)
  const [name, address, , pic, , rate, distance, mins] = places[idx]
  return (
    <div className={full ? 'vanak full-map' : 'vanak'}>
      <img alt="نقشه ونک" src={photo(full ? 'vanak' : 'tehran')} />
      {full ? (
        <>
          <header className="between">
            <button onClick={back}>بستن</button>
            <b>اطراف من در ونک</b>
            <button onClick={() => go('shop', 'nearby')}>فهرست</button>
          </header>
          <span>۵ فروشگاه طرف قرارداد</span>
        </>
      ) : (
        <button className="expand-map" onClick={() => go('shop', 'map:0')}>
          نقشه کامل
        </button>
      )}
      <i />
      {places.map(([title, , , , logo, , , , x, y], i) =>
        !full && [2, 4].includes(i) ? null : (
          <button
            key={title}
            className="map-pin"
            style={{
              left: (full ? x : [69, 80, 0, 24][i]) + '%',
              top: (full ? y : [32, 81, 0, 65][i]) + '%',
            }}
            aria-pressed={idx === i}
            onClick={() => (full ? select(i) : go('shop', 'map:' + i))}
          >
            <img alt="" src={photo(logo)} />
            {title}
          </button>
        ),
      )}
      {full && (
        <section>
          <img src={photo(pic)} alt="" />
          <h2>{name}</h2>
          {address}
          <small>
            {fa(mins)} دقیقه پیاده　·　{fa(distance)} متر فاصله
          </small>
          <b>{fa(rate)}٪ برگشت پول با بلو</b>
          <div>
            <button onClick={() => go('shop', 'guide')}>راهنمای پرداخت</button>
            <button onClick={() => select((idx + 1) % places.length)}>فروشگاه بعدی</button>
          </div>
        </section>
      )}
    </div>
  )
}
function Nearby({ q }: { q: string }) {
  const { go } = useApp()
  if (q) return <PlaceRows q={q} />
  return (
    <>
      <section>
        <Title link="فهرست فروشگاه‌ها" onClick={() => go('shop', 'nearby')}>
          اطراف من در ونک
        </Title>
        <MapView />
      </section>
      <div className="shop-cats">
        {[0, 3, 1, 2, 4].map((i) => (
          <button key={i} onClick={() => go('shop', 'map:' + i)}>
            <img alt="" src={photo(['coffee0', 'mall2', 'flower3', 'mall3', 'mall1'][i])} />
            {places[i][2]}
          </button>
        ))}
      </div>
      <section>
        <Title link="همه نزدیک‌ها" onClick={() => go('shop', 'nearby')}>
          الان بازه
        </Title>
        <div className="near-cards">
          {[1, 0].map((i) => (
            <button key={i} onClick={() => go('shop', 'map:' + i)}>
              <img alt="" src={photo(places[i][3])} />
              <em>{fa(places[i][7])} دقیقه پیاده</em>
              <b>{places[i][0]} ونک</b>
              <small>{fa(places[i][5])}٪ برگشت پول</small>
            </button>
          ))}
        </div>
      </section>
      <button className="shop-banner cafe-ad" onClick={() => go('shop', 'map:0')}>
        <img src={photo('coffee0')} alt="" />
        <strong>یه قهوه همین نزدیکی</strong>۲۰٪ برگشت پول در لمیز<span>دیدن شعبه</span>
      </button>
      <section>
        <Title link="مراکز خرید" onClick={() => go('shop', 'nearby')}>
          یک‌جا خرید کن
        </Title>
        <div className="near-cards malls">
          {['آسمان', 'ونک'].map((n, i) => (
            <button key={n} onClick={() => go('shop', 'map:' + (i ? 3 : 4))}>
              <img alt="" src={photo(i ? 'mall0' : 'mall1')} />
              <b>مرکز خرید {n}</b>
              <small>{i ? '۸' : '۱۲'} فروشگاه طرف قرارداد</small>
            </button>
          ))}
        </div>
      </section>
      <button className="pay-guide" onClick={() => go('shop', 'guide')}>
        <Art name="scan" />
        <span>
          پرداخت در فروشگاه<small>از بارکد صندوق استفاده کن</small>
        </span>
        <b>راهنما</b>
      </button>
      <History />
    </>
  )
}
const scenes = [
  {
    name: 'سفال آبی',
    handle: '@abi.clay',
    pic: 'clay',
    title: 'تازه از کوره‌ی سفال آبی',
    items: ['فنجان لاجوردی', 'گلدان موج'],
    prices: [640000, 980000],
  },
  {
    name: 'چرم برگ',
    handle: '@barg.bag',
    pic: 'leather',
    title: 'چرم دست‌دوز برای هر روز',
    items: ['کیف زیتونی', 'جاکارتی'],
    prices: [2450000, 480000],
  },
  {
    name: 'زیور طلا',
    handle: '@tala.studio',
    pic: 'gold',
    title: 'طلایی روی مخمل',
    items: ['گوشواره صدفی', 'انگشتر گنبدی'],
    prices: [890000, 760000],
  },
  {
    name: 'گل بهار',
    handle: '@bahar.gol',
    pic: 'flower3',
    title: 'گل‌های امروز از پیج بهار',
    items: ['دسته‌گل بهاری', 'رز صورتی'],
    prices: [520000, 750000],
  },
]
function Gallery() {
  const { go } = useApp()
  const [index, set] = useView('scene', '0'),
    [paused, pause] = useView('paused')
  const i = Number(index),
    s = scenes[i]
  const move = (d: number) => set(String((i + d + 3) % 3))
  const swipe = useSwipe(move)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (paused) return
    let timer: number
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (entry.isIntersecting) timer = window.setTimeout(() => move(1), 7000)
      },
      { threshold: 0.5 },
    )
    observer.observe(ref.current!)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [paused, index])
  return (
    <div className="story-shop" ref={ref} {...swipe}>
      <div className="look">
        <img key={i} alt={s.title} src={photo(s.pic)} />
        <div className="story-lines">
          {scenes.slice(0, 3).map((scene, k) => (
            <button
              key={k}
              aria-label={scene.title}
              aria-pressed={i === k}
              onClick={() => set(String(k))}
            />
          ))}
        </div>
        <div className="between">
          <b>{s.name}</b>
          <button onClick={() => pause(paused ? '' : 'yes')}>{paused ? 'پخش' : 'مکث'}</button>
        </div>
        {s.items.map((item, k) => (
          <button
            className="hotspot"
            key={item}
            style={{ left: (k === Number(i === 1) ? 8 : 65) + '%', top: (k ? 67 : 35) + '%' }}
            onClick={() => go('shop', 'maker:' + i + ':' + k)}
          >
            {item}
          </button>
        ))}
      </div>
      <footer className="between">
        <button onClick={() => go('shop', 'maker:' + i + ':0')}>
          {s.title}
          <small>دیدن ۲ محصول این عکس</small>
        </button>
        <button aria-label="عکس بعدی" onClick={() => move(1)}>
          ›
        </button>
        <button aria-label="عکس قبلی" onClick={() => move(-1)}>
          ‹
        </button>
      </footer>
    </div>
  )
}
function Instagram() {
  const { go } = useApp()
  const [q, set] = useView('ig')
  const ids = [0, 1, 3, 2].filter((i) =>
    matches([scenes[i].name, scenes[i].handle, ...scenes[i].items].join(' '), q),
  )
  return (
    <>
      <Head title="خرید از اینستاگرام" />
      <Search scan hint="جست‌وجوی پیج یا محصول" q={q} set={set} />
      {!q && <Gallery />}
      {ids.length ? (
        <section>
          <Title link="ویترین سفال آبی" onClick={() => go('shop', 'maker:0:0')}>
            پیج‌های منتخب بلو
          </Title>
          <div className="shop-cats makers">
            {ids.map((i) => (
              <button
                key={i}
                onClick={() =>
                  go('shop', 'maker:' + i + ':' + Number(!!q && matches(scenes[i].items[1], q)))
                }
              >
                <img alt="" src={photo(scenes[i].pic)} />
                {scenes[i].name}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <Empty />
      )}
      {!q && (
        <>
          <section>
            <Title link="پیج‌های بیشتر" onClick={() => go('shop', 'makers')}>
              از کارگاه تا خونه
            </Title>
            <div className="near-cards">
              {[1, 2].map((i) => (
                <button key={i} onClick={() => go('shop', 'maker:' + i + ':0')}>
                  <img alt="" src={photo(i === 1 ? 'piece0' : 'piece2')} />
                  <b>{scenes[i].items[0]}</b>
                  <small dir="ltr">{scenes[i].handle}</small>
                </button>
              ))}
            </div>
          </section>
          <button className="shop-banner flowers" onClick={() => go('shop', 'maker:3:0')}>
            <img alt="" src={photo('flower3')} />
            برای یک دوست<strong>گل‌های امروز از پیج بهار</strong>
            <span>دیدن دسته‌گل‌ها</span>
          </button>
          <Glasses />
          <History />
        </>
      )}
    </>
  )
}
function Maker({ i, k }: { i: number; k: number }) {
  const { back, notify } = useApp()
  const s = scenes[i]
  const [which, pick] = useState(k),
    [draft, set] = useState<string | null>(null)
  const name = s.items[which]
  async function copy() {
    if (!draft) return
    try {
      await navigator.clipboard.writeText(draft)
      notify('پیام کپی شد')
    } catch {
      notify('متن پیام رو انتخاب و کپی کن')
    }
  }
  return (
    <>
      <header className="head">
        <button onClick={() => (draft !== null ? set(null) : back())} aria-label="برگشت">
          <Art name="back" />
        </button>
        <h1>{draft !== null ? 'پیام به سازنده' : 'ویترین ' + s.name}</h1>
      </header>
      <div className="seller">
        <img alt="" src={photo(s.pic)} />
        <b>
          {s.name}
          <small dir="ltr">{s.handle}</small>
        </b>
        <small>پیج طرف قرارداد</small>
      </div>
      {draft === null && (
        <>
          <img
            className="maker-photo"
            src={photo(i === 1 || i === 2 ? 'piece' + (2 * (i - 1) + which) : s.pic)}
            alt={s.title}
          />
          <Chips items={s.items} value={name} set={(v) => pick(s.items.indexOf(v))} />
        </>
      )}
      <div className="between">
        <h2>{name}</h2>
        <b>{toman(s.prices[which])}</b>
      </div>
      {draft !== null ? (
        <>
          <label>
            متن پیشنهادی بلو
            <textarea aria-label="متن پیام" value={draft} onChange={(e) => set(e.target.value)} />
          </label>
          <small>این پیام پیش‌نویسه و هنوز ارسال نشده.</small>
          <button className="primary" disabled={!draft.trim()} onClick={copy}>
            کپی پیام
          </button>
          <button className="soft" onClick={back}>
            برگشت به گالری
          </button>
        </>
      ) : (
        <>
          {!i && (
            <>
              <div className="between">
                مشخصات<b>{which ? 'سرامیک، ارتفاع ۲۰ سانتی‌متر' : 'سرامیک، ۲۵۰ میلی‌لیتر'}</b>
              </div>
              <div className="between">
                آماده‌سازی<b>۳ روز کاری</b>
              </div>
            </>
          )}
          <section className="shop-note">
            <h2>قبل از سفارش از سازنده بپرس</h2>پیام آماده برای موجودی و هزینه‌ی ارسال
            <button
              onClick={() =>
                set(
                  'سلام، وقتتون بخیر.\nمی‌خواستم «' +
                    name +
                    '» رو سفارش بدم.\nموجوده؟ هزینه و زمان ارسال به ونک چقدره؟',
                )
              }
            >
              آماده کردن پیام
            </button>
          </section>
        </>
      )}
    </>
  )
}
export function Shopping() {
  const { route, go, back } = useApp()
  const [page, id, k] = (route.param || '').split(':')
  const [q, set] = useView('q')
  if (page === 'map') return <MapView full initial={+id} />
  return (
    <div className="market content">
      {page === 'instagram' ? (
        <Instagram />
      ) : page === 'maker' ? (
        <Maker i={+id} k={+k} />
      ) : page === 'makers' ? (
        <>
          <Head title="پیج‌های منتخب بلو" />
          {scenes.map((s, i) => (
            <button key={i} className="seller" onClick={() => go('shop', 'maker:' + i + ':0')}>
              <img src={photo(s.pic)} alt="" />
              {s.name}
              <small dir="ltr">{s.handle}</small>
            </button>
          ))}
        </>
      ) : page === 'digi' ? (
        <Digikala />
      ) : page === 'nearby' ? (
        <>
          <Head
            title="فروشگاه‌های ونک"
            action={
              <button className="link" onClick={() => go('shop', 'map:0')}>
                نقشه
              </button>
            }
          />
          <Search hint="جست‌وجوی محله یا فروشگاه" q={q} set={set} />
          <PlaceRows q={q} />
        </>
      ) : page === 'guide' ? (
        <>
          <Head title="پرداخت حضوری" />
          <h2>کنار صندوق چطور پرداخت کنم؟</h2>
          {[
            'از فروشنده بخواه بارکد پرداخت رو نشونت بده.',
            'در روزمره روی «بارکد» بزن و دوربین رو به سمت بارکد بگیر.',
            'اسم فروشگاه و مبلغ رو قبل از پرداخت چک کن.',
          ].map((s, i) => (
            <section className="shop-note" key={i}>
              <h2>{fa(i + 1)}</h2>
              {s}
            </section>
          ))}
          <button className="primary" onClick={back}>
            برگشت به خرید حضوری
          </button>
        </>
      ) : page === 'directory' ? (
        <>
          <Head title="همهٔ فروشگاه‌ها" />
          <Directory full />
        </>
      ) : (
        <>
          <Head title={id || 'بلومارت'} />
          <Search hint="جست‌وجوی کالا" q={q} set={set} />
          <Results
            items={
              id
                ? catalog.filter((p) => p.vendor === id)
                : catalog.filter((p) => p.vendor === 'بلومارت' || tech.includes(p))
            }
            q={q}
          />
        </>
      )}
    </div>
  )
}
