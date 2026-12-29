import { catalog, normalize, productText } from './catalog'
import {
  data,
  fee,
  gain,
  latin,
  money,
  number,
  record,
  sum,
  total,
  type Account,
  type Message,
} from './model'
type Action = Message['actions'][number]
const mix: Action = ['ترکیب سبدم رو نشون بده', 'mix', 'ارزش و سهم هر صندوق']
const profit: Action = ['این ماه چقدر سود کردم؟', 'profit', 'سهم هر صندوق در سود و زیان']
const compare: Action = ['صندوق‌ها رو مقایسه کن', 'compare', 'طلا، درآمد ثابت و نقره']
const impact: Action = ['خرید صندوق طلا رو بررسی کن', 'impact', 'اثر خرید ۵۰ میلیون ریالی روی سبد']
const gold: Action = ['خرید ماهانه طلا', 'gold', 'برنامه‌ریزی برای خرید خودکار']
const order: Action = ['سفارش هدفونم کجاست؟', 'order', 'پیگیری خرید از دیجی‌لند']
const cafe: Action = ['ماه پیش چقدر هزینه کافه و رستوران کردم؟', 'cafe', 'مشاهده ریز تراکنش‌ها']
const spend: Action = ['مرور خرج‌های این ماه', 'spend', 'تحلیل تراکنش‌های آبان']
const overview: Action = ['رفتن به سبد سرمایه', 'go:invest', 'مشاهده دارایی‌های فعلی']
const remind: Action = [
  'ارسال یادآوری برای خرید اول هر ماه',
  'remind',
  'خودم خرید می‌کنم، هر ماه یادم بنداز.',
]
const cash: Action = ['پیشنهادهای برگشت پول', 'cash', 'پیشنهادهای بلومارکت']
export const starters: [string, string, string, string][] = [
  ['gold', 'مقایسه طلا و صندوق', 'بررسی سود و ریسک', 'صندوق طلا و درآمد ثابت چه فرقی دارن؟'],
  ['receipts', 'مرور خرج‌های این ماه', 'تحلیل تراکنش‌های آبان', 'این ماه بیشتر کجا خرج کردم؟'],
  ['shopping', 'پیشنهادهای برگشت پول', 'پیشنهادهای بلومارکت', 'برگشت پول پیشنهادهای بلومارکت چقدره؟'],
]
export const examples = [
  'به نظرت اگه هر ماه یه مقدار طلا بخرم چطوره؟',
  'سه روز پیش یه هدفون خریدم که هنوز نرسیده!',
  'خرج‌های این ماهم چطور بوده و چطور می‌تونم بیشتر پس‌انداز کنم؟',
]

export function readAmount(s: string) {
  const t = latin(s).replace(/[٬,]/g, '').replace(/٫/g, '.')
  const n = Number(t.match(/\d+(?:\.\d+)?/)?.[0])
  if (!n) return 0
  const multiplier = /میلیارد|billion/i.test(t)
    ? 1e9
    : /میلیون|million/i.test(t)
      ? 1e6
      : /هزار/.test(t)
        ? 1e3
        : 1
  const value = Math.round(n * multiplier * (/توم|تمن|تومان|toman/i.test(t) ? 10 : 1))
  return Number.isSafeInteger(value) && value <= 1e13 ? value : 0
}

export function answer(a: Account, q: string, previous?: Message, action?: string, support = '') {
  const s = latin(q)
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[‌\s]+/g, ' ')
  const n = readAmount(s)
  const last = previous?.kind
  const monthly = /هر ماه|ماهی|ماهانه|اتومات|خودکار|monthly/.test(s)
  const plan = last === 'plan' || last === 'gold' || last === 'editPlan'
  const orderFlow = last === 'order' || last === 'cancel'
  const tx = a.transactions.find((t) => s.includes(t.id))
  function intent() {
    if (support) return support
    if (action) return action
    if (tx) return 'receipt'
    if (/^(تایید|تأیید|بله|آره|ثبت کن|yes|اوکی)/.test(s) && !n)
      return last === 'review' ? 'submit' : last === 'plan' ? 'schedule' : 'clarify'
    if (/لغو|کنسل|cancel/.test(s) && (orderFlow || /سفارش|هدفون|خرید/.test(s))) return 'cancel'
    if (last === 'impact' && /جزئیات|سفارش|ادامه|بخر|review/.test(s) && !n) return 'review'
    if (
      !/طلا|صندوق/.test(s) &&
      /دیجی لند|هدفون|تحویل|مرسوله|پیک|ارسال|سفارش|نرسید|delivery|headphone|order/.test(s)
    )
      return 'order'
    if (/کافه|قهوه|رستوران|coffee|cafe/.test(s)) return 'cafe'
    if (/خرج|هزینه|پس انداز|expense|spend|saving/.test(s)) return 'spend'
    if (
      /برگشت|کش بک|بازگشت|آیفون|مک بوک|فروشگاه|بلومارکت|پیشنهاد.*خرید|cashback|iphone|macbook/.test(s)
    )
      return 'cash'
    if (/موجودی|balance/.test(s)) return 'balance'
    if (/شماره کارت|شبا/.test(s)) return 'account'
    if (/چک صیادی|چکم|سررسید/.test(s)) return 'cheque'
    if (/قبض|bill/.test(s)) return 'bill'
    if (/انتقال|کارت به کارت|transfer/.test(s)) return 'transfer'
    if (/رسید|تراکنش/.test(s)) return 'transactions'
    if (/اشتراک|پلاس|پرو|subscription/.test(s)) return 'plans'
    if (/بلور|بلوکلاب|امتیاز|پاداش|reward/.test(s)) return 'points'
    if (/یادآور/.test(s)) return 'remindReview'
    if ((monthly || plan) && (/طلا|gold/.test(s) || !!n || monthly))
      return n ? 'plan' : /خودکار|اتومات/.test(s) ? 'plan' : 'gold'
    if (/قیمت|نرخ/.test(s) && /طلا/.test(s)) return 'gold'
    if (n && (/طلا|صندوق|gold|بخر|خرید/.test(s) || ['impact', 'review'].includes(last || '')))
      return 'impact'
    if (/سود|بازده|تغییر|ضرر|profit/.test(s)) return 'profit'
    if (/سبد|ترکیب|دارایی|portfolio/.test(s)) return 'mix'
    if (/صندوق|مقایسه|فرق|سرمایه|fund|invest/.test(s)) return 'compare'
    if (/طلا|gold/.test(s)) return 'gold'
    if (/سلام|درود|hello|hi\b/.test(s)) return 'hello'
    if (/مرسی|ممنون|سپاس|thanks/.test(s)) return 'thanks'
    return 'clarify'
  }
  let kind = intent(),
    response = '',
    actions: Action[] = [],
    amount = n || previous?.amount,
    ref = tx?.id
  let patch: Partial<Account> = {}
  const quote =
    action === 'impact'
      ? 50000000
      : action === 'other'
        ? previous?.amount === 25000000
          ? 50000000
          : 25000000
        : n || previous?.amount || 50000000
  switch (kind) {
    case 'shoppingPrices': {
      const query = normalize(s).replace('ویفرر', 'wayfarer')
      const words = s
        .split(/\s+/)
        .map(normalize)
        .filter((w) => w.length >= 3)
      const hits = catalog
        .map((p) => {
          const key = normalize(productText(p))
          return {
            p,
            score: key.includes(query)
              ? 100
              : words.filter((w) => key.includes(w.replace('ویفرر', 'wayfarer'))).length,
          }
        })
        .filter((x) => x.score)
        .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
        .slice(0, 4)
      response = hits.length
        ? 'این گزینه‌ها رو بین کالاهای روزمره پیدا کردم. قیمت‌ها به تومانه.'
        : 'برای این کالا قیمتی توی روزمره پیدا نکردم. می‌تونی فهرست فروشگاه‌ها رو ببینی.'
      actions = hits.map(({ p }) => [
        p.title,
        'open:product:' + p.title,
        p.vendor + ' · ' + number(p.price / 10) + ' تومان',
      ])
      actions.push(['همهٔ فروشگاه‌ها', 'go:shop:directory'])
      break
    }
    case 'mix':
      response = 'ارزش سبدت ' + money(total) + 'ه. بیشترین سهم رو صندوق طلا داره.'
      actions = [profit, compare, impact]
      break
    case 'profit':
      response =
        'سود این ماهت ' +
        money(gain) +
        'ه. طلا بیشترین سود رو داشته و زیان نقره بخشی از اون رو کم کرده.'
      actions = [['تاریخچه سرمایه‌گذاری', 'go:activity:invest', 'سفارش‌ها و وضعیت تسویه'], mix, impact]
      break
    case 'compare':
      response =
        'تفاوت اصلی توی نوسانه. صندوق درآمد ثابت معمولاً کمتر از صندوق‌های طلا و نقره بالا و پایین می‌ره.'
      actions = [mix, impact, gold]
      break
    case 'spend':
      response =
        'در آبان بیشترین هزینه‌ات برای رستوران و کافه بوده. این دسته ' +
        number(Math.round((data.spending[0].amount / sum(data.spending.map((c) => c.amount))) * 100)) +
        '٪ از خرج ماهت رو تشکیل داده.'
      actions = [
        cafe,
        ['ساخت صندوق رستوران', 'budget0', 'برای غذا و کافه سقف هزینه تعیین کن.'],
        ['ساخت صندوق خرید روزمره', 'budget1', 'هزینه سوپرمارکت رو مدیریت کن.'],
        ['تراکنش‌های این کارت', 'go:activity:bank0'],
        order,
      ]
      break
    case 'cafe':
      response =
        'ماه پیش ' +
        number(data.cafes.length) +
        ' بار توی کافه و رستوران کارت کشیدی. جمعش شد ' +
        money(sum(data.cafes.map((c) => +c[1]))) +
        '. این‌ها پرداخت‌هات بودن.'
      actions = [spend, ['ساخت صندوق رستوران', 'budget0']]
      break
    case 'budget0':
    case 'budget1': {
      const item = data.spending[kind === 'budget0' ? 0 : 1]
      amount = a.budgets[item.title] || Math.round(item.amount * 0.9)
      ref = item.title
      response =
        'برای ' +
        ref +
        ' می‌تونی با ' +
        money(amount) +
        ' در ماه شروع کنی. این سقف رو برای ماه بعد ذخیره کنم؟'
      actions = [['ذخیره سقف هزینه', 'saveBudget'], spend]
      break
    }
    case 'saveBudget':
      ref = previous!.ref
      patch = { budgets: { ...a.budgets, [ref!]: amount! } }
      response = 'سقف ماهانه ' + ref + ' روی ' + money(amount!) + ' تنظیم شد.'
      actions = [['مدیریت در کیف پول', 'go:wallet'], spend]
      break
    case 'cash':
      response =
        'از بین این دو پیشنهاد، مبلغ برگشت پول ' +
        [...data.products.slice(0, 2)].sort((a, b) => b.rate * b.price - a.rate * a.price)[0].title +
        ' بیشتره. این مبلغ بعد از تأیید خرید به کیف پولت واریز می‌شه.'
      actions = [
        ['دیدن پیشنهادهای بلومارکت', 'go:everyday', 'مقایسه کالاها در روزمره'],
        ['پیگیری برگشت پول من', 'go:activity:rewards', 'واریزی‌ها و موارد در انتظار'],
      ]
      break
    case 'order':
    case 'cancel':
      if (a.orderCancelled) {
        kind = 'cancelled'
        response = 'این سفارش لغو شده و مبلغش به کیف پولت برگشته.'
        actions = [['رسیدهای من', 'go:activity']]
        break
      }
      response =
        kind === 'order'
          ? 'سفارشت از فروشگاه «دیجی‌لند» به پیک تحویل داده شده. زمان تحویل به‌روز شده رو برات پیدا کردم.'
          : 'برای لغو سفارش در حال ارسال باید با فروشگاه هماهنگ کنیم.'
      actions =
        kind === 'order'
          ? [
              ['گفت‌وگو با فروشگاه و پیگیری ارسال', 'go:support:merchant'],
              ['می‌خوام سفارشم رو لغو کنم', 'cancel'],
              ['جزئیات سفارش', 'go:order'],
            ]
          : [
              ['ارتباط با پشتیبانی دیجی‌لند', 'go:support:cancel', 'برای هماهنگی و کنسلی'],
              ['منتظر دریافت سفارشم می‌مونم', 'wait'],
            ]
      break
    case 'wait':
      response = 'باشه، سفارشت همچنان در مسیر تحویله.'
      actions = [['جزئیات سفارش', 'go:order']]
      break
    case 'merchant':
    case 'support':
      response =
        kind === 'merchant'
          ? 'سفارش شما رو بررسی کردم. طبق آخرین هماهنگی با پیک، ' +
            data.order.eta +
            ' به دستتون می‌رسه.'
          : 'سلام، خوش اومدی. کدوم مورد رو همراهت بررسی کنم؟'
      actions =
        kind === 'merchant'
          ? [
              ['جزئیات سفارش', 'go:order'],
              ['درخواست لغو سفارش', 'confirmCancel'],
            ]
          : [
              ['پیگیری خرید', 'go:activity:shopping'],
              ['پیگیری تراکنش', 'go:activity'],
              ['گفت‌وگو با دستیار بلو', 'new'],
            ]
      break
    case 'confirmCancel':
      response =
        'امکان لغو با هماهنگی پیک وجود داره. تأیید می‌کنید سفارش لغو و مبلغ به حساب بلو برگرده؟'
      actions = [
        ['تأیید لغو و بازگشت وجه', 'refund'],
        ['منتظر دریافت سفارشم می‌مونم', 'wait'],
      ]
      break
    case 'refund': {
      const t = a.transactions.find((t) => t.order)!
      if (!a.orderCancelled)
        patch = record(
          a,
          {
            title: 'بازپرداخت خرید هدفون',
            amount: Math.abs(t.amount),
            detail: data.order.store,
            icon: 'incoming',
            category: 'payment',
            account: t.account,
          },
          { orderCancelled: true },
        )!
      response = 'سفارش لغو شد و مبلغ ' + money(Math.abs(t.amount)) + ' به حساب برگشت.'
      actions = [['مشاهده تراکنش', 'go:activity']]
      break
    }
    case 'gold':
      response =
        'در سه ماه گذشته، میانگین موجودی حسابت ' +
        money(data.market.idleBalance) +
        ' بوده. می‌تونی یک برنامه ماهانه بسازی یا فقط یادآوری بگیری.'
      actions = [
        [
          'خرید اتوماتیک طلا',
          'plan',
          'هر ماه معادل ' + money(data.market.monthlyGold) + ' طلا خریداری و در صندوق طلا ذخیره می‌شه.',
        ],
        remind,
        impact,
      ]
      break
    case 'editPlan':
      response = 'چه مبلغی برای خرید ماهانه در نظر داری؟ عدد و واحدش رو بنویس، مثلاً «۱۵ میلیون تومان».'
      break
    case 'plan':
      amount = n || data.market.monthlyGold
      response =
        'از ابتدای ماه بعد، می‌خوای هر ماه معادل ' +
        money(amount) +
        ' طلا بخری؟ قبل از تأیید، مبلغ و زمان خرید رو بررسی کن.'
      actions = [
        ['تأیید خرید اتوماتیک', 'schedule', 'روز اول هر ماه، معادل ' + money(amount)],
        ['تغییر مبلغ ماهانه', 'editPlan', 'مبلغ جدید رو برام بنویس.'],
        remind,
      ]
      break
    case 'schedule':
      patch = { schedule: amount! }
      response = 'خرید خودکار برای یکم هر ماه ثبت شد. اولین خرید از ماه بعد انجام می‌شه.'
      actions = [
        ['برای این ماه هم خرید کن', 'now'],
        ['مدیریت خرید خودکار', 'open:auto'],
      ]
      break
    case 'remindReview':
      response = 'برای اول هر ماه یادآور خرید طلا ثبت کنم؟'
      actions = [remind]
      break
    case 'remind':
      patch = { reminder: true }
      response = 'یادآوری خرید طلا برای ابتدای هر ماه توی برنامه‌ات ثبت شد.'
      actions = [['مدیریت یادآور', 'open:auto']]
      break
    case 'now':
    case 'impact':
    case 'other': {
      amount = kind === 'now' ? a.schedule : quote
      kind = 'impact'
      const old = number((data.funds[0].value / total) * 100),
        next = number(((data.funds[0].value + amount) / (total + amount)) * 100)
      response =
        'با پرداخت از کیف پول، سهم طلا از ' +
        old +
        '٪ به حدود ' +
        next +
        '٪ می‌رسه. این برآورد با قیمت فعلیه.'
      actions = [
        ['جزئیات سفارش رو ببینم', 'review', 'مبلغ نهایی و کارمزد'],
        [
          'با ' + number(amount === 25000000 ? 50 : 25) + ' میلیون بررسی کن',
          'other',
          'مقایسه با مبلغ دیگه',
        ],
      ]
      break
    }
    case 'review':
      response = 'این جزئیات سفارشته. اگه درسته، تأییدش کن تا سفارش ثبت بشه.'
      if (amount! + fee(amount!) <= a.balances[0])
        actions = [['تأیید و ثبت سفارش', 'submit', 'پرداخت از کیف پول بلو']]
      else {
        response =
          'موجودی حساب بلو برای این سفارش کافی نیست. می‌تونی مبلغ رو تغییر بدی یا حسابت رو شارژ کنی.'
        actions = [['شارژ حساب', 'open:topup']]
      }
      actions.push(['تغییر مبلغ خرید', 'other', 'بررسی مبلغ دیگر'])
      break
    case 'submit': {
      const result = record(a, {
        title: 'خرید صندوق طلا',
        amount: -amount! - fee(amount!),
        detail: 'سفارش دستیار بلو',
        category: 'invest',
        icon: 'gold',
        status: 'در انتظار انجام معامله',
      })
      if (result) {
        patch = result
        ref = result.transactions[0].id
        response = 'سفارشت ثبت شد. بعد از انجام معامله، واحدهای صندوق طلا به سبدت اضافه می‌شه.'
        actions = [overview, ['مشاهده رسید', 'open:receipt:' + ref]]
      } else {
        kind = 'balance'
        response = 'موجودی حساب برای ثبت این سفارش کافی نیست.'
        actions = [['شارژ حساب', 'open:topup']]
      }
      break
    }
    case 'account':
      response = 'شماره کارت و شبا رو از کارت انتخاب‌شده در کیف پول می‌تونی کپی کنی.'
      actions = [['نمایش شماره کارت و شبا', 'open:card']]
      break
    case 'cheque':
      response =
        'چک به مبلغ ' +
        money(data.cheque.amount) +
        ' در وجه ' +
        data.cheque.name +
        'ه. زمان سررسید ' +
        data.cheque.date +
        'ه.'
      actions = [['مشاهده چک', 'open:chequeBook']]
      break
    case 'balance':
      response = 'موجودی قابل برداشت حساب‌هات رو اینجا می‌بینی.'
      actions = [['رفتن به کیف پول', 'go:wallet'], spend]
      break
    case 'points':
      response = 'الان ' + number(a.points) + ' بلور داری. دوست داری پاداش‌های قابل دریافت رو ببینی؟'
      actions = [['پاداش‌های بلوکلاب', 'go:club']]
      break
    case 'plans':
      response =
        'اشتراک فعلی‌ات ' +
        data.plans[a.membership].name +
        'ه. می‌تونی مزایای پلاس و پرو رو کنار هم ببینی.'
      actions = [['مقایسه اشتراک‌ها', 'go:plans']]
      break
    case 'bill':
    case 'transfer':
      response = 'اطلاعات رو وارد کن تا قبل از پرداخت با هم بررسی کنیم.'
      actions = [[kind === 'transfer' ? 'انتقال پول' : 'پرداخت قبض', 'open:' + kind]]
      break
    case 'receipt':
      response = tx!.title + ' به مبلغ ' + money(Math.abs(tx!.amount)) + '، ' + tx!.date + ' ثبت شده.'
      actions = [['جزئیات تراکنش', 'open:receipt:' + ref]]
      break
    case 'transactions':
      response = 'این‌ها آخرین تراکنش‌هات هستن.'
      actions = [['همه تراکنش‌ها', 'go:activity']]
      break
    case 'hello':
    case 'thanks':
      response =
        kind === 'hello'
          ? 'سلام ' + a.name.split(' ')[0] + '! امروز چطور می‌تونم کمکت کنم؟'
          : 'خواهش می‌کنم! چیز دیگه‌ای رو بررسی کنیم؟'
      actions = [spend, order, gold]
      break
    default:
      response =
        'برای اینکه دقیق‌تر جواب بدم، بگو منظورت کدوم بخشه؟ می‌تونم حساب‌ها، خریدها و سرمایه‌گذاری‌هات رو بررسی کنم.'
      actions = [spend, order, compare, cash]
  }
  const message: Message = {
    question: q,
    answer: response,
    kind,
    amount,
    ref,
    actions,
    time: Date.now(),
  }
  return { message, patch }
}
