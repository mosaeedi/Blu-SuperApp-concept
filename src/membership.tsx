import { ClubReplay } from './stories'
import { useState } from 'react'
import {
  data,
  fa,
  fresh,
  memberTier,
  money,
  number,
  pointCode,
  record,
  toman,
  type Plan,
} from './model'
import { Art, AssistantIcon, Head, MemberAvatar, Pair, Row, Title, useApp, type Sheet } from './ui'
import { InboxEntry } from './announcements'

const settings = [
  ['identity', 'اطلاعات شخصی', 'personal'],
  ['bell', 'تنظیمات اعلان‌ها', 'alerts'],
  ['pin', 'نشانی‌های من', 'address'],
  ['mode', 'نمایش برنامه', 'theme'],
  ['headset', 'پشتیبانی', 'support'],
  ['invite', 'دعوت از دوستان', 'invite'],
  ['feedback', 'بازخورد و پیشنهادها', 'feedback'],
  ['info', 'درباره بلو و شرایط استفاده', 'about'],
]
const services = [
  ['karafs', 'کرفس', 'برنامه غذایی و پیگیری سلامت'],
  ['filimoMark', 'فیلیمو', 'تماشای فیلم‌ها و سریال‌ها'],
  ['digiPlus', 'دیجی‌پلاس', 'مزایای خرید از دیجی‌کالا'],
  ['digiland', 'دیجی‌لند', 'موبایل و لوازم دیجیتال'],
  ['snapp', 'اسنپ پرو', 'خدمات سفر و سفارش‌های روزمره'],
  ['fidibo', 'فیدیبو', 'خواندن و شنیدن کتاب'],
  ['navak', 'نواک', 'شنیدن موسیقی و آلبوم‌ها'],
]
function PlanShortcut() {
  const { a, go } = useApp()
  const tier = memberTier(a.membership)
  const active = tier !== 'base'
  return (
    <button className="plan-shortcut" data-tier={tier} onClick={() => go('plans')}>
      {tier === 'base' && <Art name="crown" />}
      {tier === 'plus' && <Art name="plusMembership" />}
      {tier === 'pro' && (
        <span className="pro-deck" aria-hidden>
          <span />
          <span />
          <span>
            <Art name="proLogo" />
          </span>
        </span>
      )}
      <b>{data.plans[tier].name}</b>
      <strong>{active ? 'اشتراک فعال' : 'انتخاب پلاس یا پرو'}</strong>
      <span className="member-action">
        مدیریت اشتراک
        <Art name={tier === 'base' ? 'proArrow' : tier === 'plus' ? 'plusChevron' : 'clubArrow'} />
      </span>
    </button>
  )
}

export function Profile() {
  const { a, open, go, save, notify } = useApp()
  return (
    <>
      <Head title="پروفایل" />
      <button className="identity" onClick={() => open('personal')}>
        <MemberAvatar profile />
        <b>
          {a.name} <Art name="edit" />
        </b>
        <small>حساب شخصی</small>
      </button>
      <InboxEntry />
      <button aria-label="جشنواره تولد بلو" className="birthday" onClick={() => open('campaign')}>
        <Art name="birthday" />
      </button>
      <Title>عضویت و پاداش‌ها</Title>
      <div className="members">
        <button onClick={() => go('club')}>
          <Art name="coins" />
          <b>بلوکلاب</b>
          <strong>{number(a.points)} بلور</strong>
          <span className="member-action">
            دیدن پاداش‌ها <Art name="clubArrow" />
          </span>
        </button>
        <PlanShortcut />
      </div>
      {['تنظیمات من', 'ارتباط با بلو'].map((title, i) => (
        <div key={i} className="pref">
          <Title>{title}</Title>
          {settings.slice(i * 4, i * 4 + 4).map(([icon, label, key]) => (
            <button
              key={key}
              className="row"
              onClick={() => {
                if (key === 'alerts') {
                  save({ alerts: !a.alerts })
                  notify(a.alerts ? 'اعلان‌ها خاموش شد' : 'اعلان‌ها روشن شد')
                } else if (key === 'support') go('support')
                else open(key)
              }}
            >
              <span className="circle">
                <Art name={icon} />
              </span>
              <b className="grow">{label}</b>
              {key === 'theme' && <small>{a.theme}</small>}
              {key === 'alerts' && !a.alerts && <small>خاموش</small>}
              <Art name="chevron" />
            </button>
          ))}
        </div>
      ))}
      <button className="danger" onClick={() => open('logout')}>
        خروج از حساب
      </button>
      <button className="link" onClick={() => open('reset')}>
        بازنشانی داده‌های نمایشی
      </button>
    </>
  )
}

function PointLog() {
  const { a } = useApp()
  return (
    <>
      {a.redeemed.map((r) => (
        <Row key={r.code} title={r.title} sub={r.code} icon="coins" end={'−' + number(r.cost)} />
      ))}
      {a.transactions.some((t) => t.icon === 'bill') && (
        <Row title="اولین قبض" sub="پاداش پرداخت" icon="bill" end="+۸۰" />
      )}
      {['خرید از بلومارکت', 'دعوت موفق دوست', 'دریافت اعتبار کافه'].map((title, i) => (
        <Row
          key={i}
          title={title}
          icon={['historyShop', 'historyInvite', 'cashback'][i]}
          sub={['پاداش خرید · ۳ آذر', 'پاداش معرفی · ۲ آذر', 'خرج امتیاز · ۲ آذر'][i]}
          end={<bdi dir="ltr">{['+۱۰۰', '+۱۰۰', '−۵۰۰'][i]}</bdi>}
        />
      ))}
    </>
  )
}
export function Club() {
  const { a, open } = useApp()
  const rewards = data.rewards,
    goal = rewards[2]
  return (
    <>
      <Head title="بلوکلاب" />
      <button className="points-card" onClick={() => open('points')}>
        <Art name="coins" />
        <span>موجودی بلور</span>
        <strong>{number(a.points)}</strong>
        <b>گردش بلور</b>
      </button>
      <ClubReplay />
      <button className="goal" onClick={() => open('reward', '2')}>
        <span className="between">
          <Art name="hotel" size={68} />
          <span className="grow">
            ۱ شب اقامت هتل ایران رشت
            <progress max={goal.cost} value={a.points} />
            <span className="between">
              <b>{number(goal.cost)} بلور</b>
              <small>
                {a.points < goal.cost
                  ? number(goal.cost - a.points) + ' بلور دیگر لازم داری'
                  : 'آماده دریافت'}
              </small>
            </span>
          </span>
        </span>
        <small>تا ۱۵ آذر فرصت داری بلور کافی برای گرفتن این آفر کسب کنی.</small>
      </button>
      <Title link="همه پاداش‌ها  ‹" onClick={() => open('rewards')}>
        به اعتبار بلو
      </Title>
      <div className="ticket-rail">
        {rewards.slice(0, 3).map((r, i) => (
          <button className="ticket" key={i} onClick={() => open('reward', String(i))}>
            <Art name={r.icon} />
            <b>{r.title}</b>
            <Art name="tear" />
            <Art name="notch" />
            <Art name="notch" />
            <span className="between">
              {number(r.cost)} بلور <Art name="redeem" />
            </span>
          </button>
        ))}
      </div>
      <Title link="همه پیشنهادات  ‹" onClick={() => open('rewards')}>
        پیشنهادات این هفته
      </Title>
      {rewards.slice(3).map((r, i) => (
        <Row
          key={i}
          title={r.title}
          sub={r.detail}
          icon={r.icon}
          end={
            <span className="cost">
              {number(r.cost)} بلور <Art name="experience" />
            </span>
          }
          onClick={() => open('reward', String(i + 3))}
        />
      ))}
      <button className="earn" onClick={() => open('bill')}>
        <Art name="billReward" />
        <small>
          <AssistantIcon size={18} /> دستیار بلوکلاب
        </small>
        <b>۸۰ بلور هدیه</b>
        <small>با اولین پرداخت موفق قبض در بلو</small>
        <strong>
          پرداخت قبض <Art name="pay" />
        </strong>
      </button>
      <button className="invite" onClick={() => open('invite')}>
        <span>
          <b>دوستت را به بلو دعوت کن</b>
          <small>با اولین خرید دوستت، ۱۰۰ بلور بگیر.</small>
          <strong>
            دعوت از دوستان <Art name="inviteArrow" />
          </strong>
        </span>
        <span>
          <Art name="invitation" />
        </span>
      </button>
      <Title link="همه فعالیت‌ها  ‹" onClick={() => open('points')}>
        گردش امتیاز
      </Title>
      <PointLog />
    </>
  )
}

export function Plans() {
  const { a, go } = useApp()
  return (
    <>
      <div className="tiers">
        <Art name="tiers" />
      </div>
      <Head title="اشتراک‌های بلو" />
      <div className="tier-copy">
        <h1>
          کدام اشتراک
          <br />
          برای توست؟
        </h1>
        <p>اشتراک فعلی‌ات {data.plans[a.membership].name} است.</p>
      </div>
      {(['plus', 'pro'] as const).map((key, i) => (
        <button
          key={key}
          className={'plan ' + key}
          aria-current={a.membership === key || undefined}
          onClick={() => go('tier', key)}
        >
          <Art name={i ? 'premium' : 'plus'} />
          <strong>{data.plans[key].name}</strong>
          <b>{i ? 'همهٔ امکانات پلاس، به‌علاوهٔ' : 'دستیار خرید و سرمایه‌گذاری'}</b>
          <span>
            {i ? 'دستیار پیشرفته‌تر و بازگشت پول بیشتر' : 'مقایسهٔ قیمت‌ها و پرداخت قبض'}
            <br />
            {i ? 'فیلیمو، دیجی‌پلاس و ۱۵ رنگ کارت' : 'اشتراک کرفس و ۱۰ رنگ کارت'}
          </span>
          <b>
            ماهانه {toman(data.plans[key].price)}
            {a.membership === key && ' · فعال'}
          </b>
        </button>
      ))}
      <button
        className="plan annual"
        aria-current={a.membership === 'annual' || undefined}
        onClick={() => go('checkout', 'annual')}
      >
        <Art name="metal" />
        <span>ویژهٔ پرو سالانه</span>
        <strong>بلوکارت فلزی</strong>
        <p>با اشتراک سالانه می‌تونی سفارشش بدی.</p>
        <div className="between">
          <b>{toman(data.plans.annual.price)} در سال</b>
          <b>{a.membership === 'annual' ? 'اشتراک فعال' : 'بررسی پرو سالانه'}</b>
        </div>
      </button>
    </>
  )
}
const benefits = [
  ['compare', 'مقایسه سرمایه‌گذاری‌ها', 'پیشنهادهای سرمایه‌گذاری بلو را کنار هم ببین.'],
  ['price', 'پیدا کردن بهترین قیمت', 'قیمت و پیشنهادهای یک کالا را مقایسه کن.'],
  ['payBill', 'پرداخت قبض با دستیار', 'شناسه قبض را بفرست و پرداخت را تأیید کن.'],
  ['colors', 'رنگ‌های بلوکارت', '۱۰ رنگ برای انتخاب'],
]
export function Tier() {
  const { route, open, go, ask } = useApp()
  const pro = route.param === 'pro',
    kind = pro ? 'pro' : 'plus'
  function demo(i: number) {
    if (i === 2) open('bill')
    else ask(i ? 'پیشنهادهای خرید رو مقایسه کن' : 'صندوق‌ها رو مقایسه کن')
  }
  return (
    <>
      <Head title={data.plans[kind].name} />
      <button
        className={'plan ' + kind}
        onClick={() => (pro ? open('period') : go('checkout', 'plus'))}
      >
        <Art name={pro ? 'premium' : 'plus'} />
        <strong>{data.plans[kind].name}</strong>
        <b>{pro ? 'بازگشت پول بیشتر و سه اشتراک همراه' : 'برای خرید و سرمایه‌گذاری'}</b>
        <b>{toman(data.plans[kind].price)} در ماه</b>
        {pro && <span>انتخاب ماهانه یا سالانه</span>}
      </button>
      <h1>با این اشتراک چه کار می‌کنی؟</h1>
      {benefits.map(([icon, title, sub], i) => (
        <Row
          key={i}
          icon={icon}
          title={title}
          sub={i === 3 && pro ? '۱۵ رنگ برای انتخاب' : sub}
          onClick={i < 3 ? () => demo(i) : undefined}
          end={
            i === 3 ? (
              <div className="palette">
                {[1, 2, 3, 4, 5].map((x) => (
                  <Art key={x} name={'color' + x} />
                ))}
              </div>
            ) : null
          }
        />
      ))}
      <h2>سرویس‌های همراه</h2>
      <button className="row" onClick={() => open('services', kind)}>
        <span className="palette">
          {services.slice(0, pro ? 3 : 1).map(([icon]) => (
            <Art key={icon} name={icon} size={39} />
          ))}
        </span>
        <span className="grow">
          <b>{pro ? 'کرفس، فیلیمو، دیجی‌پلاس' : 'کرفس'}</b>
          <small>{pro ? 'و ۴ سرویس دیگر' : 'تغذیه و تندرستی'}</small>
        </span>
        {pro && <Art name="listArrow" />}
      </button>
      {!pro && (
        <button className="soft" onClick={() => go('tier', 'pro')}>
          فیلیمو و دیجی‌پلاس با اشتراک پرو <Art name="toPro" />
        </button>
      )}
      <div className="bottom-action">
        <button className="primary" onClick={() => (pro ? open('period') : go('checkout', 'plus'))}>
          بررسی ماهانه · {toman(data.plans[kind].price)}
        </button>
      </div>
    </>
  )
}
export function Checkout() {
  const { a, save, route, go } = useApp()
  const kind = route.param as Plan,
    plan = data.plans[kind],
    annual = kind === 'annual',
    plus = kind === 'plus'
  const [done, set] = useState(false)
  const current = a.membership === kind,
    short = a.balances[0] < plan.price * 10
  const reviewing = current && !done
  function confirm() {
    if (current || short) return
    const next = record(
      a,
      {
        category: 'payment',
        title: 'اشتراک ' + plan.name,
        detail: annual ? 'سالانه' : 'ماهانه',
        amount: -plan.price * 10,
        icon: 'colors',
      },
      { membership: kind },
    )
    if (next) {
      save(next)
      set(true)
    }
  }
  return (
    <>
      <Head title={done ? 'پرداخت موفق' : reviewing ? 'اشتراک فعال' : 'تأیید پرداخت'} />
      <div className="invoice">
        <div className={'receipt-top ' + kind}>
          <Art name={annual ? 'metalCard' : plus ? 'plusCards' : 'premium'} />
          <strong>{annual ? 'بلو پرو' : plan.name}</strong>
          <p>
            {annual
              ? 'امکان سفارش بلوکارت فلزی'
              : plus
                ? 'دستیار پیشرفته و اشتراک کرفس'
                : 'دستیار پیشرفته و برگشت پول بیشتر'}
          </p>
          <b>{annual ? 'سالانه' : 'ماهانه'}</b>
        </div>
        <div className="invoice-price">
          <p>{done ? 'مبلغ پرداخت شده' : reviewing ? 'هزینهٔ اشتراک' : 'مبلغ قابل پرداخت'}</p>
          <strong>{toman(plan.price)}</strong>
        </div>
        <Art name="perforation" />
        <div className="invoice-info">
          <Pair label="اشتراک فعلی">{data.plans[a.membership].name}</Pair>
          {!reviewing && (
            <Pair label={done ? 'شماره پیگیری' : 'اشتراک جدید'}>
              {done ? fa(a.transactions[0].id) : plan.name + ' · ' + (annual ? 'یک‌ساله' : 'یک‌ماهه')}
            </Pair>
          )}
        </div>
      </div>
      {!reviewing && (
        <>
          <h2>محل برداشت</h2>
          <div className="debit">
            <Row icon="logoBlue" title="حساب بلو" sub="برداشت خودکار از حساب" />
            <small>
              {done
                ? 'اشتراک با موفقیت فعال شد.'
                : 'با تأیید، این مبلغ به‌صورت خودکار از حساب بلو برداشت می‌شود.'}
            </small>
          </div>
        </>
      )}
      {annual && !current && (
        <p className="notice">
          مبلغ سالانه کامل پرداخت می‌شود. روزهای باقی‌ماندهٔ اشتراک ماهانه از آن کم نمی‌شود.
        </p>
      )}
      {short && !current && <p role="alert">موجودی حساب کافی نیست.</p>}
      <div className="bottom-action">
        {current ? (
          <button className="primary" onClick={() => go('profile', undefined, true)}>
            {done ? 'تمام' : 'این اشتراک فعال است · بازگشت به پروفایل'}
          </button>
        ) : (
          <button className="primary" disabled={short} onClick={confirm}>
            تأیید و پرداخت {toman(plan.price)}
          </button>
        )}
      </div>
    </>
  )
}

export function MembershipSheet({ kind, value }: Sheet) {
  const { a, phone, notify, go, open, save, close, logout } = useApp()
  const [input, update] = useState(kind === 'personal' ? a.name : kind === 'address' ? a.address : '')
  const [code, setCode] = useState('')
  const r = data.rewards[Number(value)]
  const invite = 'BLU-' + phone.slice(-4)
  function finish() {
    close()
    notify('تغییرات ذخیره شد')
  }
  switch (kind) {
    case 'services':
      return (
        <>
          <h1>سرویس‌های همراه بلو {value === 'plus' ? 'پلاس' : 'پرو'}</h1>
          <p>{value === 'plus' ? '۱' : '۷'} سرویس همراه اشتراک شما</p>
          {services.slice(0, value === 'plus' ? 1 : 7).map(([icon, title, sub]) => (
            <Row key={icon} icon={icon} title={title} sub={sub} />
          ))}
        </>
      )
    case 'period':
      return (
        <>
          <h1>انتخاب دوره اشتراک</h1>
          {(['pro', 'annual'] as const).map((k) => (
            <Row
              key={k}
              icon={k === 'annual' ? 'metalCard' : 'premium'}
              title={k === 'annual' ? 'سالانه · همراه با کارت فلزی' : 'ماهانه'}
              sub={toman(data.plans[k].price) + (a.membership === k ? ' · فعال' : '')}
              onClick={() => go('checkout', k)}
            />
          ))}
        </>
      )
    case 'reward':
      return (
        <>
          <h1>{r.title}</h1>
          <Art name={r.icon} className="sheet-art" />
          <p>{r.detail}</p>
          {code ? (
            <>
              <Pair label="کد دریافت پاداش">{code}</Pair>
              <button className="primary" onClick={() => open('points')}>
                گردش بلور
              </button>
            </>
          ) : (
            <>
              <Pair label="موجودی بلور">{number(a.points)}</Pair>
              <button
                className="primary"
                disabled={a.points < r.cost}
                onClick={() => {
                  const c = pointCode()
                  save({
                    points: a.points - r.cost,
                    redeemed: [{ title: r.title, cost: r.cost, code: c }, ...a.redeemed],
                  })
                  setCode(c)
                }}
              >
                {a.points >= r.cost
                  ? 'دریافت با ' + number(r.cost) + ' بلور'
                  : number(r.cost - a.points) + ' بلور دیگر لازم داری'}
              </button>
            </>
          )}
        </>
      )
    case 'rewards':
      return (
        <>
          <h1>همه پاداش‌ها</h1>
          {data.rewards.map((r, i) => (
            <Row
              title={r.title}
              icon={r.icon}
              key={i}
              sub={number(r.cost) + ' بلور'}
              onClick={() => open('reward', String(i))}
            />
          ))}
        </>
      )
    case 'points':
      return (
        <>
          <h1>گردش بلور</h1>
          <Pair label="موجودی">{number(a.points)} بلور</Pair>
          <PointLog />
          <button className="primary" onClick={() => go('club')}>
            بلوکلاب
          </button>
        </>
      )
    case 'theme':
      return (
        <>
          <h1>نمایش برنامه</h1>
          {['مطابق دستگاه', 'روشن', 'تیره'].map((s) => (
            <Row
              key={s}
              title={s}
              end={s === a.theme ? '✓' : ''}
              onClick={() => {
                save({ theme: s })
                finish()
              }}
            />
          ))}
        </>
      )
    case 'invite':
      return (
        <>
          <h1>دعوت از دوستان</h1>
          <p>با اولین خرید دوستت، ۱۰۰ بلور بگیر.</p>
          <Pair label="کد دعوت">{invite}</Pair>
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(invite)
                notify('کد دعوت کپی شد')
              } catch {
                notify(invite)
              }
            }}
          >
            کپی کد دعوت
          </button>
        </>
      )
    case 'personal':
    case 'address':
    case 'feedback':
      return (
        <>
          <h1>{settings.find((s) => s[2] === kind)?.[1]}</h1>
          {kind === 'personal' && <Pair label="شماره موبایل">{fa(phone)}</Pair>}
          <label className="field">
            {kind === 'personal'
              ? 'نام و نام خانوادگی'
              : kind === 'address'
                ? 'نشانی تحویل'
                : 'پیشنهادت اینجا ذخیره می‌شه'}
            <textarea
              value={input}
              rows={3}
              maxLength={kind === 'personal' ? 32 : 220}
              onChange={(e) => update(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!input.trim()}
            onClick={() => {
              save(
                kind === 'personal'
                  ? { name: input.trim() }
                  : kind === 'address'
                    ? { address: input.trim() }
                    : { feedback: [input, ...a.feedback] },
              )
              finish()
            }}
          >
            ذخیره
          </button>
          {kind === 'feedback' && a.feedback.map((s, i) => <p key={i}>{s}</p>)}
        </>
      )
    case 'campaign':
      return (
        <>
          <h1>جشنواره بلو</h1>
          <p>با هر خرید از فروشگاه‌های منتخب، بلور جمع کن و پاداش بگیر.</p>
          <button className="primary" onClick={() => go('club')}>
            دیدن پاداش‌ها
          </button>
        </>
      )
    case 'logout':
      return (
        <>
          <h1>از حساب خارج می‌شی؟</h1>
          <p>برای ورود دوباره همین شماره و کد 111111 رو وارد کن.</p>
          <button className="danger" onClick={logout}>
            خروج از حساب
          </button>
        </>
      )
    case 'reset':
      return (
        <>
          <h1>بازنشانی حساب نمایشی</h1>
          <p>تغییرات، تراکنش‌ها و گفت‌وگوهای این شماره پاک می‌شن.</p>
          <button
            className="danger"
            onClick={() => {
              save(fresh())
              finish()
            }}
          >
            بازنشانی
          </button>
        </>
      )
    default:
      return (
        <>
          <h1>درباره بلو</h1>
          <p>
            این نسخه برای نمایش ایده‌های بلو ساخته شده. همهٔ عملیات و پاسخ‌های دستیار شبیه‌سازی شدن و
            هیچ پرداخت یا پیام واقعی ارسال نمی‌شه.
          </p>
        </>
      )
  }
}
