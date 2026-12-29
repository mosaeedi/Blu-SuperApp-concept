import { readFileSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).last()
const click = (p: Page, name: string) => button(p, name).click()
const match = (p: Page, name: string) => p.getByRole('button', { name, disabled: false }).last().click()
const visible = (p: Page, s: string) => expect(p.getByText(s, { exact: false }).last()).toBeVisible()
async function signIn(p: Page, phone = '09120000123', wrong = false) {
  await p.locator('input[type=tel]').fill(phone)
  await click(p, 'دریافت کد تأیید')
  const otp = p.getByLabel('کد تأیید')
  if (wrong) {
    await otp.fill('000000')
    await click(p, 'تأیید و ورود')
    await expect(p.getByRole('alert')).toBeVisible()
  }
  await otp.fill('۱۱۱۱۱۱')
  await click(p, 'تأیید و ورود')
  await click(p, 'ورود به بلو')
  await expect(p.locator('.home')).toBeVisible()
}
async function login(p: Page, phone?: string, wrong = false) {
  await signIn(p, phone, wrong)
  if (await p.locator('.announcement-popup').count()) await click(p, 'بعداً می‌خونم')
}
async function say(p: Page, msg: string) {
  await p.getByLabel('پیام', { exact: true }).fill(msg)
  await click(p, 'ارسال')
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (err) => {
    throw err
  })
  page.on('response', (r) => {
    if (r.status() >= 400) throw Error('HTTP ' + r.status() + ': ' + r.url())
  })
  await page.goto('/')
})
test('Home and BluClub badges use the same frosted mark as the AI button', async ({ page: p }) => {
  await login(p)
  const artwork = new URL('/art/frostedAssistant.webp', p.url()).href
  await expect(p.locator('link[rel="icon"]')).toHaveJSProperty('href', artwork)
  async function checkIcon(parent: string, size: number) {
    const icon = p.locator(parent + ' .assistant-icon')
    await expect(icon).toBeVisible()
    await expect(icon).toHaveCSS('background-image', `url("${artwork}")`)
    await expect(icon).toHaveCSS('width', size + 'px')
    await expect(icon).toHaveCSS('height', size + 'px')
  }
  await checkIcon('.ai-tab', 32)
  await checkIcon('.ask-badge', 20)
  await click(p, 'داستان بعدی')
  await expect(p.locator('.ask-badge')).toHaveText('دستیار بلو')
  await checkIcon('.ask-badge', 20)
  await click(p, 'بلوکلاب')
  await checkIcon('.earn', 18)
})
test('OTP, profile persistence, isolation and reset', async ({ page: p }) => {
  await login(p, '+44 (20) ۰۹۱۲', true)
  await click(p, 'پروفایل')
  await click(p, 'اطلاعات شخصی')
  await p.locator('textarea').fill('نگار')
  await click(p, 'ذخیره')
  await p.reload()
  await click(p, 'پروفایل')
  await visible(p, 'نگار')
  await click(p, 'خروج از حساب')
  await click(p, 'خروج از حساب')
  await login(p, '321')
  await click(p, 'پروفایل')
  await visible(p, 'محمدرضا سعیدی')
  await click(p, 'خروج از حساب')
  await click(p, 'خروج از حساب')
  await login(p, '44200912')
  await click(p, 'پروفایل')
  await visible(p, 'نگار')
  await click(p, 'بازنشانی داده‌های نمایشی')
  await click(p, 'بازنشانی')
  await visible(p, 'محمدرضا سعیدی')
})
test('transfer, filter, receipt, separate banks, overdraft', async ({ page: p }) => {
  await login(p)
  await click(p, 'کیف پول')
  await click(p, 'تغییر کارت')
  await visible(p, '۲۱۳٬۷۸۰٬۰۰۰ ریال')
  await click(p, 'انتقال پول')
  await p.getByPlaceholder('مثلاً آرش').fill('نادر')
  await p.getByLabel('مبلغ به ریال').fill('999999999')
  await expect(button(p, 'بررسی و ادامه')).toBeDisabled()
  await p.getByLabel('مبلغ به ریال').fill('200000')
  await click(p, 'بررسی و ادامه')
  await match(p, 'تأیید و انتقال')
  await visible(p, 'تراکنش موفق')
  await click(p, 'تمام')
  await visible(p, '۲۱۳٬۵۸۰٬۰۰۰ ریال')
  await click(p, 'همه تراکنش‌های این کارت')
  await p.getByRole('searchbox').fill('نادر')
  await match(p, 'انتقال به نادر')
  await visible(p, 'شماره پیگیری')
  await click(p, 'بستن')
  await click(p, 'بازگشت')
  await click(p, 'تغییر کارت')
  await visible(p, '۷۲۰٬۴۵۰٬۰۰۰ ریال')
})
test('tab changes preserve the dock, AI button and continuous icon animation', async ({ page: p }) => {
  await login(p)
  const dock = p.locator('.dock')
  await dock.evaluate((nav) => Promise.all(nav.getAnimations().map((a) => a.finished)))
  const original = await dock.evaluateHandle((nav) => ({
    nav,
    tabs: nav.querySelector('.tabs'),
    button: nav.querySelector('.ai-tab'),
    breath: nav.querySelector('.assistant-icon')!.getAnimations()[0],
  }))
  const bounds = await dock.boundingBox()
  for (const tab of ['کیف پول', 'سرمایه', 'روزمره', 'خانه']) {
    await click(p, tab)
    await expect(button(p, tab)).toHaveAttribute('aria-current', 'page')
    await expect(p.locator('.tabs [aria-current]')).toHaveCount(1)
    expect(await dock.evaluate((nav, prev) =>
      nav === prev.nav &&
      nav.querySelector('.tabs') === prev.tabs &&
      nav.querySelector('.ai-tab') === prev.button &&
      prev.breath instanceof CSSAnimation && prev.breath.animationName === 'breathe' &&
      nav.querySelector('.assistant-icon')!.getAnimations()[0] === prev.breath &&
      nav.getAnimations().length === 0, original)).toBe(true)
    expect(await dock.boundingBox()).toEqual(bounds)
  }
  await original.dispose()
})
test('tab changes keep the header and story rotation in place during soft lift', async ({ page: p }) => {
  await login(p)
  const header = p.locator('.main-head')
  await header.locator('.story-covers.ready').waitFor()
  const original = await header.evaluateHandle((head) => {
    const rotation = head.querySelector('.incoming-cover')!.getAnimations()[0]
    // Keep this cover on screen so a natural end of the loop cannot mask a restart.
    for (const animation of head.getAnimations({ subtree: true })) animation.pause()
    return {
      head,
      buttons: [...head.querySelectorAll('button')],
      rotation,
    }
  })
  const bounds = await header.boundingBox()
  for (const [tab, title] of [
    ['کیف پول', 'کیف پول'],
    ['سرمایه', 'سرمایه'],
    ['روزمره', 'هر روز با بلو'],
    ['خانه', 'خانه'],
  ]) {
    await click(p, tab)
    await expect(header.locator('h1')).toHaveText(title)
    await expect(p.locator('.page')).toHaveCSS('animation-name', 'none')
    await expect(p.locator('.primary-page .tab-in')).toHaveCSS('animation-name', 'tab-lift')
    expect(
      await header.evaluate(
        (head, prev) =>
          head === prev.head &&
          prev.buttons.every((button) => head.contains(button)) &&
          head.querySelector('.incoming-cover')!.getAnimations()[0] === prev.rotation,
        original,
      ),
    ).toBe(true)
    expect(await header.boundingBox()).toEqual(bounds)
  }
  await original.dispose()
})
test('rapid tab changes settle on one screen and reduced motion skips transitions', async ({ page: p }) => {
  await login(p)
  await p.evaluate(async () => {
    const buttons = document.querySelectorAll<HTMLButtonElement>('.tabs button')
    for (const index of [1, 3, 0, 3, 2]) {
      buttons[index].click()
      await new Promise(requestAnimationFrame)
    }
  })
  await expect(p.locator('.tab-panels > div')).toHaveCount(1)
  await expect(p.locator('.backdrop .lit')).toHaveAttribute('data-sky', 'invest')
  await expect(p.locator('.invest .portfolio')).toBeVisible()
  await expect(p.locator('.main-head h1')).toHaveText('سرمایه')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await click(p, 'کیف پول')
  await expect(p.locator('.wallet .card')).toBeVisible()
  await expect(p.locator('.tab-out, .tab-in, .tab-heading span')).toHaveCount(0)
  await click(p, 'پروفایل')
  await expect(p.locator('.profile')).toBeVisible()
  await expect(p.locator('.screen-layer[data-motion]')).toHaveCount(0)
})

test('detail screens slide over an opaque page and restore the original scroll on Back', async ({ page: p }) => {
  await login(p)
  await p.addStyleTag({ content: '.screen-layer[data-motion] { animation-play-state: paused }' })
  await p.locator('.primary-page').evaluate(el => el.scrollTop = 90)
  await p.locator('.avatar').evaluate((el: HTMLButtonElement) => el.click())
  for (const direction of ['push', 'pop']) {
    const layers = p.locator('.screen-layer[data-motion="' + direction + '"]')
    await expect(layers).toHaveCount(2)
    await expect(p.locator('.screen-layer[inert]')).toHaveCount(1)
    await expect(p.locator('.home .scroller')).toHaveJSProperty('scrollTop', 90)
    const complete = await layers.evaluateAll((screens) => {
      const animations = screens.flatMap((screen) => screen.getAnimations())
      const covered = [0, 50, 130, 225, 315].every((time) => {
        animations.forEach((animation) => (animation.currentTime = time))
        const [left, right] = screens.map((screen) => screen.getBoundingClientRect()).sort((a,b) => a.x - b.x)
        return left.left <= 0 && right.right >= innerWidth && left.right >= right.left &&
          screens.every((screen) => getComputedStyle(screen).opacity === '1')
      })
      animations.forEach((animation) => animation.finish())
      return covered
    })
    expect(complete).toBe(true)
    await expect(p.locator('.screen-layer')).toHaveCount(1)
    if (direction === 'push') await p.goBack()
  }
  await expect(p.locator('.home .scroller')).toHaveJSProperty('scrollTop', 90)
})

test('glass expands from the AI button and respects reduced motion', async ({ page: p }) => {
  await login(p)
  await p.locator('.home .scroller').evaluate((el) => (el.scrollTop = 90))
  for (const target of ['.tabs', '.ai-tab']) {
    await expect(p.locator(target)).toHaveCSS('backdrop-filter', /blur/)
  }
  await click(p, 'دستیار بلو')
  const opening = p.locator('.chat-opening')
  await expect(opening).toHaveCSS('clip-path', 'none')
  expect(await opening.evaluate((el) => getComputedStyle(el, '::before').animationName)).toBe(
    'glass-lens',
  )
  await expect(p.locator('.tab-underlay')).toHaveCSS('filter', 'none')
  await expect(p.locator('.flying-icon')).toBeVisible()
  await expect(p.locator('.tab-underlay[inert] .scroller')).toHaveJSProperty('scrollTop', 90)
  await expect(p.locator('.tab-underlay')).toHaveCount(0)
  expect((await p.locator('.chat').boundingBox())!.y).toBe(0)
  await click(p, 'بازگشت')
  await expect(p.locator('.chat-closing .flying-icon')).toBeVisible()
  await expect(p.locator('.chat')).toHaveCount(0)
  await expect(p.locator('.home .scroller')).toHaveJSProperty('scrollTop', 90)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await click(p, 'دستیار بلو')
  await expect(p.locator('.chat')).toBeVisible()
  await expect(p.locator('.chat-opening, .tab-underlay')).toHaveCount(0)
  await click(p, 'بازگشت')
  await expect(p.locator('.home')).toBeVisible()
  await expect(p.locator('.chat-closing, .tab-underlay')).toHaveCount(0)
})
test('browser back collapses an active chat into the wallet dock', async ({ page: p }) => {
  await login(p)
  await click(p, 'کیف پول')
  await click(p, 'دستیار بلو')
  await say(p, 'الان موجودی من چقدره؟')
  await expect(
    p.locator('.chat .messages').getByText('۷۲۰٬۴۵۰٬۰۰۰ ریال', { exact: false }).last(),
  ).toBeVisible()
  await p.goBack()
  await expect(p.locator('.chat-closing .flying-icon')).toBeVisible()
  await expect(p.locator('.chat')).toHaveCount(0)
  await expect(button(p, 'کیف پول')).toHaveAttribute('aria-current', 'page')
  await click(p, 'دستیار بلو')
  await expect(p.locator('.chat-opening')).toBeVisible()
})
test('chat order quote, resize and execute exactly once', async ({ page: p }) => {
  await login(p)
  await click(p, 'دستیار بلو')
  await match(p, 'مقایسه طلا و صندوق')
  await match(p, 'خرید صندوق طلا رو بررسی کن')
  await visible(p, '۵۶٫۵٪')
  await match(p, 'با ۲۵ میلیون')
  await match(p, 'جزئیات سفارش رو ببینم')
  await visible(p, '۲۵٬۰۲۵٬۰۰۰ ریال')
  await match(p, 'تأیید و ثبت سفارش')
  await visible(p, 'رسید ثبت سفارش')
  await match(p, 'رفتن به سبد سرمایه')
  await visible(p, 'خرید صندوق طلا')
  await click(p, 'کیف پول')
  await visible(p, '۶۹۵٬۴۲۵٬۰۰۰ ریال')
  await click(p, 'دستیار بلو')
  await click(p, 'گفت‌وگوهای قبلی')
  await match(p, 'صندوق طلا و درآمد ثابت چه فرقی دارن؟')
  await visible(p, 'رسید ثبت سفارش')
  await expect(button(p, 'تأیید و ثبت سفارش پرداخت از کیف پول بلو')).toBeDisabled()
})
test('free text monthly gold in tomans, edit and stop', async ({ page: p }) => {
  await login(p)
  await click(p, 'دستیار بلو')
  await say(p, 'هر ماه طلا بخرم؟')
  await match(p, 'خرید اتوماتیک طلا')
  await match(p, 'تغییر مبلغ ماهانه')
  await visible(p, 'چه مبلغی')
  await say(p, 'هر ماه ۱۵ میلیون تومان طلا بخر')
  await visible(p, '۱۵۰٬۰۰۰٬۰۰۰ ریال')
  await match(p, 'تأیید خرید اتوماتیک')
  await match(p, 'مدیریت خرید خودکار')
  await click(p, 'توقف خرید')
  await visible(p, 'هنوز برنامه‌ای ثبت نکردی')
})
test('spending, café list and delivery cancellation', async ({ page: p }) => {
  await login(p)
  await click(p, 'دستیار بلو')
  await match(p, 'مرور خرج‌های این ماه')
  await visible(p, '۸۴٬۵۰۰٬۰۰۰ ریال')
  await match(p, 'ماه پیش چقدر هزینه کافه')
  await visible(p, 'کافه ویونا')
  await say(p, 'هدفونم هنوز نرسیده')
  await match(p, 'می‌خوام سفارشم رو لغو کنم')
  await match(p, 'ارتباط با پشتیبانی دیجی‌لند')
  await match(p, 'تأیید لغو و بازگشت وجه')
  await match(p, 'مشاهده تراکنش')
  await visible(p, 'بازپرداخت خرید هدفون')
})
test('subscriptions are confirmed in toman and debited in rial', async ({ page: p }) => {
  await login(p)
  await click(p, 'پروفایل')
  await match(p, 'مدیریت اشتراک')
  await match(p, 'همهٔ امکانات')
  await match(p, 'سرویس دیگر')
  await visible(p, 'نواک')
  await click(p, 'بستن')
  await match(p, 'بررسی ماهانه')
  await match(p, 'سالانه · همراه')
  await match(p, 'تأیید و پرداخت')
  await visible(p, 'پرداخت موفق')
  await click(p, 'تمام')
  await visible(p, 'اشتراک فعال')
  await expect(p.locator('.identity .member-badge')).toHaveText('PRO')
  await click(p, 'بازگشت')
  await expect(p.locator('.home .member-badge')).toHaveText('PRO')
  await p.reload()
  await click(p, 'کیف پول')
  await visible(p, '۶۹۰٬۵۵۰٬۰۰۰ ریال')
})
test('club redemption and checkout', async ({ page: p }) => {
  await login(p)
  const gift = button(p, 'بلوکلاب').locator('img')
  await expect(gift).toHaveJSProperty('currentSrc', new URL('/art/clubWrapped.webp', p.url()).href)
  await click(p, 'بلوکلاب')
  await match(p, 'یک آیتم لمیز')
  await match(p, 'دریافت با')
  await visible(p, 'کد دریافت پاداش')
  await match(p, 'گردش بلور')
  await visible(p, '۴۵۰ بلور')
  await click(p, 'بستن')
  await click(p, 'بازگشت')
  await click(p, 'روزمره')
  await p.getByRole('searchbox').fill('مک‌بوک')
  await match(p, 'مک‌بوک پرو ۲۰۲۳')
  await click(p, 'بررسی و ادامه')
  await match(p, 'تأیید و پرداخت')
  await click(p, 'تمام')
  await p.getByRole('searchbox').clear()
  await match(p, 'خریدهای من')
  await visible(p, 'خرید مک‌بوک پرو ۲۰۲۳')
})
for (const [width, height] of [
  [360, 740],
  [430, 932],
]) {
  test('mobile fit ' + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height })
    await login(p)
    await click(p, 'انتقال پول')
    const rect = await p.locator('.sheet').boundingBox()
    expect(Math.abs(rect!.width - width)).toBeLessThan(2)
    expect(Math.abs(rect!.x)).toBeLessThan(2)
    await click(p, 'بستن')
    for (const name of ['کیف پول', 'سرمایه', 'روزمره', 'خانه', 'دستیار بلو']) {
      await click(p, name)
      await p.waitForTimeout(360)
      expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      expect(
        await p.evaluate(() =>
          [...document.images].filter((el) => !el.naturalWidth || !el.offsetHeight).map((el) => el.src),
        ),
      ).toEqual([])
    }
  })
}
test('shortcut editing and one-time rewards for bill payment', async ({ page: p }) => {
  await login(p)
  await click(p, 'ویرایش')
  await p.locator('dialog').getByRole('button', { name: 'شارژ حساب' }).click()
  await click(p, 'ذخیره تغییرات')
  await click(p, 'شارژ حساب')
  await p.getByLabel('مبلغ به ریال').fill('۲۰۰۰۰۰۰')
  await click(p, 'بررسی و ادامه')
  await match(p, 'تأیید و شارژ حساب')
  await click(p, 'تمام')
  for (let i = 0; i < 2; i++) {
    await click(p, 'پرداخت قبض')
    await p.getByLabel('شناسه قبض').fill('11223344')
    await click(p, 'بررسی و ادامه')
    await match(p, 'تأیید و پرداخت')
    await click(p, 'تمام')
  }
  await click(p, 'بلوکلاب')
  await visible(p, '۱٬۳۳۰')
  await p.reload()
  await click(p, 'کیف پول')
  await visible(p, '۷۲۰٬۷۵۰٬۰۰۰ ریال')
})
test('search offers from chat and resume the conversation', async ({ page: p }) => {
  await login(p)
  await click(p, 'دستیار بلو')
  await match(p, 'پیشنهادهای برگشت پول')
  await match(p, 'آیفون ۱۶ ایر')
  await visible(p, '۸٬۰۰۰٬۰۰۰ ریال')
  await click(p, 'بستن')
  await say(p, 'الان موجودی من چقدره؟')
  await visible(p, '۷۲۰٬۴۵۰٬۰۰۰ ریال')
  await click(p, 'گفت‌وگوهای قبلی')
  await match(p, 'برگشت پول پیشنهادهای بلومارکت چقدره؟')
  await visible(p, 'الان موجودی من چقدره؟')
})
test('main shortcut grids use the latest transparent Figma artwork and spacing', async ({ page: p }) => {
  await login(p)
  const assets = new Set<string>()
  for (const [tab, count] of [
    ['خانه', 4],
    ['کیف پول', 12],
    ['روزمره', 8],
  ] as const) {
    if (tab !== 'خانه') await click(p, tab)
    const icons = p.locator('.grid button > img')
    await expect(icons).toHaveCount(count)
    // Wait for the tab transform to finish before comparing exact pixel dimensions.
    await p.locator('.page').evaluate((page) =>
      Promise.all(page.getAnimations().map((animation) => animation.finished)),
    )
    const tiles = await icons.evaluateAll(async (images) =>
      Promise.all(
        images.map(async (node) => {
          const image = node as HTMLImageElement
          await image.decode()
          const style = getComputedStyle(image.parentElement!)
          const rect = image.getBoundingClientRect()
          return {
            src: image.currentSrc,
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            resolution: image.naturalWidth,
            font: style.fontSize,
            weight: style.fontWeight,
          }
        }),
      ),
    )
    for (const [i, tile] of tiles.entries()) {
      assets.add(tile.src)
      expect(tile).toMatchObject({ width: 60, height: 60, resolution: 240, font: '10px', weight: '500' })
      if (i % 4) expect(tiles[i - 1].x - tile.x).toBeCloseTo(92)
    }
  }
  expect(assets.size).toBe(20)
})
test('valid data and locally served assets', async ({ page: p }) => {
  const assets: Record<string, string> = JSON.parse(readFileSync('src/art.json', 'utf8'))
  const failed = await p.evaluate(async (urls) => {
    const result = await Promise.all(
      urls.map(async (url) => {
        const img = new Image()
        img.src = url
        try {
          await img.decode()
        } catch {
          return url
        }
        return img.naturalWidth && img.naturalHeight ? null : url
      }),
    )
    return result.filter(Boolean)
  }, Object.values(assets))
  expect(failed).toEqual([])
})
test('edit phone, expire, resend and enter the verified account', async ({ page: p }) => {
  await p.clock.install()
  await p.locator('[type=tel]').fill('1234')
  await click(p, 'دریافت کد تأیید')
  await click(p, 'ویرایش شماره')
  await p.locator('[type=tel]').fill('9876')
  await click(p, 'دریافت کد تأیید')
  await visible(p, '۹۸۷۶')
  await p.clock.fastForward(46000)
  await click(p, 'ارسال مجدد کد')
  await p.getByLabel('کد تأیید').fill('111111')
  await click(p, 'تأیید و ورود')
  await visible(p, 'خوش اومدی!')
  await expect(p.locator('.login-art')).toHaveCount(1)
  await click(p, 'ورود به بلو')
  await expect(p.locator('.home')).toBeVisible()
})

test('AI cards type together, overlap the action and settle without replaying on scroll', async ({
  page: p,
}) => {
  await login(p)
  for (const tab of ['کیف پول', 'سرمایه']) {
    await click(p, tab)
    const card = p.locator('[data-tab]:not([inert]) .ai-banner')
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('b .typing')).toBeVisible()
    await expect(card.locator('small .typing')).toBeVisible()
    const action = card.locator('.banner-action')
    await expect(card.locator('canvas.halo')).toBeVisible()
    await expect(card).toHaveCSS('overflow', 'hidden')
    await expect(action).toHaveCSS('opacity', '0')
    await p.waitForFunction(() => {
      const button = document.querySelector('[data-tab]:not([inert]) .banner-action')
      return button && Number(getComputedStyle(button).opacity) > 0.1
    })
    await expect(action.locator('.typed')).toHaveCount(0)
    await expect(action.locator('img')).toHaveCSS('opacity', '1')
    expect((await card.getAttribute('aria-label'))!.endsWith((await action.innerText()).trim())).toBe(true)
    await expect(card.locator('small .typing')).toBeVisible({ timeout: 300 })
    await expect(card).toHaveClass(/done/)
    await expect(card.locator('.halo')).toHaveCount(0)
    const lines = await card.locator('.typed, .banner-action').allTextContents()
    expect(lines.join(' ')).toBe(await card.getAttribute('aria-label'))
    await p.locator('.primary-page').evaluate((el) => (el.scrollTop = el.scrollHeight))
    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveClass(/done/)
  }
})
test('reduced motion presents the complete AI card and opens the wallet question', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await login(p)
  await click(p, 'کیف پول')
  const card = p.locator('[data-tab]:not([inert]) .ai-banner')
  await expect(card).toHaveClass(/done/)
  await expect(card).toContainText('مرور هزینه‌ها با دستیار بلو')
  await card.click()
  await visible(p, 'این ماه بیشتر کجا خرج کردم؟')
})

test('campaign opens the guide, hands off to the assistant and remembers the read state', async ({
  page: p,
}) => {
  await signIn(p)
  const popup = p.getByRole('dialog', { name: 'هر ماه، کمی طلا' })
  await expect(popup).toBeVisible()
  await click(p, 'آشنایی با خرید خودکار')
  await expect(popup).toHaveCount(0)
  await expect(p.locator('.announcement li')).toHaveCount(3)
  await click(p, 'برنامه‌ریزی با دستیار بلو')
  await visible(p, 'تأیید خرید اتوماتیک')
  await click(p, 'بازگشت')
  await click(p, 'بازگشت')
  await expect(p.locator('.home')).toBeVisible()
  await p.reload()
  await click(p, 'پروفایل')
  await expect(p.locator('.inbox-count')).toHaveText('۱')
  await match(p, 'پیام‌های بلو')
  await expect(p.locator('.inbox-item')).toHaveCount(6)
  await expect(p.locator('.inbox-item[data-unread=true]')).toContainText('لمیز')
  await click(p, 'خواندن همه')
  await expect(p.locator('.unread-dot')).toHaveCount(0)
  await click(p, 'بازگشت')
  await expect(p.locator('.inbox-count')).toHaveCount(0)
  await click(p, 'بازگشت')
  await expect(p.locator('.inbox-dot')).toHaveCount(0)
  await p.reload()
  await expect(p.locator('.home')).toBeVisible()
  await expect(p.locator('.inbox-dot')).toHaveCount(0)
})

test('read later keeps the campaign in history and other accounts get their own inbox', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 740 })
  await signIn(p)
  const card = await p.locator('.announcement-popup article').boundingBox()
  expect(Math.abs(card!.x + card!.width / 2 - 180)).toBeLessThan(2)
  await click(p, 'بعداً می‌خونم')
  await click(p, 'روزمره')
  await expect(p.locator('.inbox-dot')).toBeVisible()
  await p.reload()
  await click(p, 'پروفایل')
  await expect(p.locator('.inbox-count')).toHaveText('۲')
  await match(p, 'پیام‌های بلو')
  await match(p, 'صبحانه با لمیز')
  await click(p, 'دیدن شعبهٔ لمیز')
  await visible(p, 'میدان ونک')
  await click(p, 'بستن')
  await click(p, 'بازگشت')
  await visible(p, '۱ پیام خوانده‌نشده')
  for (const [title, next] of [
    ['شب‌های بلند', 'سینما آزادی'],
    ['آخر هفته بریم', 'هتل ایران'],
    ['تجربهٔ تازه', 'ساخت کاسه'],
    ['فیلیمو به بلو', 'سرویس‌های همراه'],
  ]) {
    await match(p, title)
    await p.locator('.announcement .primary').click()
    await visible(p, next)
    await click(p, next === 'سرویس‌های همراه' ? 'بازگشت' : 'بستن')
    await click(p, 'بازگشت')
  }
  await match(p, 'هر ماه، کمی طلا')
  await click(p, 'بازگشت')
  await visible(p, 'همهٔ پیام‌ها رو خوندی')
  await click(p, 'بازگشت')
  await click(p, 'خروج از حساب')
  await click(p, 'خروج از حساب')
  await signIn(p, '09120000124')
  await click(p, 'بستن')
  await click(p, 'پروفایل')
  await expect(p.locator('.inbox-count')).toHaveText('۲')
})

test('existing accounts retain settings and can read campaigns with popups disabled', async ({
  page: p,
}) => {
  await login(p)
  await click(p, 'پروفایل')
  await match(p, 'تنظیمات اعلان‌ها')
  await p.evaluate(() => {
    const key = Object.keys(localStorage).find((key) => key.startsWith('blu:v'))!
    const account = JSON.parse(localStorage.getItem(key)!)
    delete account.readAnnouncements
    delete account.dismissedAnnouncements
    localStorage.setItem(key, JSON.stringify(account))
  })
  await p.reload()
  await expect(p.locator('.home')).toBeVisible()
  await expect(p.locator('.announcement-popup')).toHaveCount(0)
  await click(p, 'پروفایل')
  await expect(p.locator('.inbox-count')).toHaveText('۲')
  await match(p, 'تنظیمات اعلان‌ها')
  await click(p, 'بازگشت')
  await expect(p.locator('.announcement-popup')).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(p.locator('.announcement-popup')).toHaveCount(0)
  await click(p, 'کیف پول')
  await expect(p.locator('.announcement-popup')).toHaveCount(0)
})

for (const tier of ['plus', 'pro'] as const) {
  test('Basic to ' + tier + ' updates Profile and all four headers without losing unread state', async ({
    page: p,
  }) => {
    await p.setViewportSize(tier === 'plus' ? { width: 360, height: 740 } : { width: 430, height: 932 })
    await login(p)
    await expect(p.locator('.avatar .member-badge')).toHaveCount(0)
    await click(p, 'پروفایل')
    await expect(p.locator('.plan-shortcut')).toContainText('بلو پایه')
    await expect(p.locator('.identity .member-badge')).toHaveCount(0)
    const review = async () => {
      await match(p, 'مدیریت اشتراک')
      await p.locator('.plans .plan.' + tier).click()
      await match(p, 'بررسی ماهانه')
      if (tier === 'pro') await match(p, 'ماهانه')
    }
    await review()
    await match(p, 'تأیید و پرداخت')
    await visible(p, 'پرداخت موفق')
    await click(p, 'تمام')
    const badge = p.locator('.identity .member-badge')
    await expect(badge).toHaveText(tier.toUpperCase())
    await expect(p.locator('.plan-shortcut')).toHaveAttribute('data-tier', tier)
    await expect(p.locator('.plan-shortcut')).toContainText('اشتراک فعال')
    await expect(p.locator('.inbox-count')).toHaveText('۲')
    await review()
    await expect(p.locator('.checkout h1')).toHaveText('اشتراک فعال')
    await expect(p.getByRole('button', { name: /تأیید و پرداخت/ })).toHaveCount(0)
    await match(p, 'بازگشت به پروفایل')
    await expect(badge).toBeVisible()
    await click(p, 'بازگشت')
    await expect(p.locator('.home')).toBeVisible()
    for (const tab of ['خانه', 'روزمره', 'سرمایه', 'کیف پول']) {
      if (tab !== 'خانه') await click(p, tab)
      await expect(button(p, tab)).toHaveAttribute('aria-current', 'page')
      await expect(p.locator('.avatar .member-badge')).toHaveText(tier.toUpperCase())
      await expect(p.locator('.avatar .inbox-dot')).toBeVisible()
      const ring = p.locator('.avatar .member-ring')
      await expect(ring).toHaveJSProperty('naturalWidth', 42)
      // CSS zoom on narrow phones rounds resolved dimensions to fractional pixels.
      await expect(ring).toHaveJSProperty('offsetWidth', 32)
      await expect(ring).toHaveJSProperty('offsetHeight', 32)
      await expect(p.locator('.avatar .portrait')).toHaveCSS('border-top-width', '0px')
    }
    await visible(p, tier === 'plus' ? '۷۱۸٬۹۶۰٬۰۰۰ ریال' : '۷۱۷٬۴۶۰٬۰۰۰ ریال')
    await p.reload()
    await expect(p.locator('.home .member-badge')).toHaveText(tier.toUpperCase())
    await click(p, 'پروفایل')
    await match(p, 'پیام‌های بلو')
    await click(p, 'خواندن همه')
    await click(p, 'بازگشت')
    await expect(badge).toBeVisible()
    await click(p, 'بازگشت')
    await expect(p.locator('.avatar .member-badge')).toHaveText(tier.toUpperCase())
    await expect(p.locator('.avatar .inbox-dot')).toHaveCount(0)
    await click(p, 'پروفایل')
    await click(p, 'خروج از حساب')
    await click(p, 'خروج از حساب')
    await login(p, '09120000234')
    await expect(p.locator('.avatar .member-badge')).toHaveCount(0)
  })
}

test('gift and story have independent targets on every tab', async ({ page: p }) => {
  await login(p)
  for (const tab of ['خانه', 'روزمره', 'سرمایه', 'کیف پول']) {
    await click(p, tab)
    const entry = p.locator('.main-head .club-entry')
    await expect(entry.locator('button')).toHaveCount(2)
    for (const [target, art] of [
      ['.gift', 'img'],
      ['.story-entry', '.story-covers'],
      ['.avatar', '.member-avatar'],
    ]) {
      const control = p.locator('.main-head ' + target)
      for (const dimension of ['width', 'height']) {
        await expect(control).toHaveCSS(dimension, '44px')
        await expect(control.locator(art)).toHaveCSS(dimension, '32px')
      }
    }
    await expect(entry).toHaveCSS('gap', '4px')
    await click(p, 'بلوکلاب')
    await expect(p.locator('.points-card')).toBeVisible()
    await expect(p.locator('.story-modal')).toHaveCount(0)
    await click(p, 'بازگشت')
    await expect(button(p, tab)).toHaveAttribute('aria-current', 'page')
    await click(p, 'تازه‌های بلوکلاب')
    await expect(p.locator('.story-modal .story-action')).toHaveCount(1)
    await expect(p.locator('.story-modal')).not.toContainText('رفتن به بلوکلاب')
    await click(p, 'بستن')
  }
})

test('soft focus rotates covers without marking them seen and opens the visible story', async ({ page: p }) => {
  await login(p)
  const entry = p.locator('.story-entry')
  const cover = entry.locator('img:first-child')
  await expect(cover).toHaveAttribute('src', './stories/lamiz-cover.webp')
  await expect(cover).toHaveAttribute('src', './stories/crystals-cover.webp', { timeout: 5500 })
  await entry.tap()
  await visible(p, '۸۰ بلور هدیه بگیر')
  await click(p, 'بستن')
  await expect(cover).toHaveAttribute('src', './stories/lamiz-cover.webp')

  // Hold the next dissolve just past its midpoint to exercise taps during the transition.
  await entry.locator('.story-covers.ready').waitFor()
  await entry.evaluate((el) => {
    for (const animation of el.getAnimations({ subtree: true })) {
      animation.pause()
      animation.currentTime = 2460 + 410
    }
  })
  await entry.tap()
  await visible(p, '۸۰ بلور هدیه بگیر')
})

test('one cover follows unread stories and BluClub replays the set', async ({ page: p }) => {
  await login(p)
  const cover = p.locator('.story-entry img:first-child')
  await expect(cover).toHaveAttribute('src', './stories/lamiz-cover.webp')
  await click(p, 'تازه‌های بلوکلاب')
  await visible(p, 'امروز لمیز مهمون مایی')
  await expect(p.locator('.story-modal')).toHaveCSS('height', '844px')
  await p.locator('.story-tap.next').tap()
  await visible(p, '۸۰ بلور هدیه بگیر')
  await click(p, 'استوری قبلی')
  await visible(p, 'امروز لمیز مهمون مایی')
  await click(p, 'بستن')
  await p.reload()
  await expect(cover).toHaveAttribute('src', './stories/cinema-cover.webp')
  await click(p, 'تازه‌های بلوکلاب')
  await visible(p, 'دو تا بلیت، یه شب سینما')
  await click(p, 'دیدن بلیت سینما')
  await click(p, 'دریافت بلیت سینما')
  await visible(p, 'دریافت با ۱٬۲۰۰ بلور')
  await click(p, 'بستن')
  await expect(cover).toHaveAttribute('src', './stories/lamiz-cover.webp')
  await click(p, 'بلوکلاب')
  await p.locator('.club-replay').click()
  await click(p, 'دیدن اعتبار لمیز')
  await click(p, 'دریافت اعتبار لمیز')
  await visible(p, 'دریافت با ۸۰۰ بلور')
})

test('reduced motion, single action layout and first bill destination', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await login(p)
  await expect(p.locator('.story-covers.ready .incoming-cover')).toHaveCSS('animation-name', 'none')
  await click(p, 'تازه‌های بلوکلاب')
  await expect(p.locator('.elapsed')).toHaveCSS('animation-name', 'none')
  for (const [width, height] of [[360, 630], [390, 844], [430, 930]]) {
    await p.setViewportSize({ width, height })
    const modal = p.locator('.story-modal')
    await expect.poll(async () => Math.round((await modal.boundingBox())!.width)).toBe(width)
    await expect.poll(async () => {
      const art = (await modal.locator('.story-art').boundingBox())!
      return Math.round(art.x + art.width / 2)
    }).toBe(width / 2)
    await expect(modal.locator('.story-action')).toBeInViewport({ ratio: 1 })
  }
  await click(p, 'استوری بعدی')
  await click(p, 'چطور بلور بگیرم؟')
  await click(p, 'پرداخت قبض')
  await expect(p.getByLabel('شناسه قبض')).toBeVisible()
})

test('stories pause on hold, advance at eight seconds and finish back on the same tab', async ({ page: p }) => {
  await login(p)
  await click(p, 'سرمایه')
  await click(p, 'تازه‌های بلوکلاب')
  const elapsed = p.locator('.elapsed')
  await expect(elapsed).toHaveCSS('animation-duration', '8s')
  await p.mouse.move(90, 280)
  await p.mouse.down()
  await expect(elapsed).toHaveCSS('animation-play-state', 'paused')
  await p.waitForTimeout(380)
  await p.mouse.up()
  await expect(elapsed).toHaveCSS('animation-play-state', 'running')
  await visible(p, 'امروز لمیز مهمون مایی')
  await expect(p.locator('.story-message')).toContainText('۸۰ بلور هدیه بگیر', { timeout: 10000 })
  await click(p, 'استوری بعدی')
  await expect(p.locator('.story-modal')).not.toBeVisible({ timeout: 10000 })
  await expect(p.locator('.invest .main-head .gift')).toBeVisible()
})

test('slow artwork does not lose story progress when moving on immediately', async ({ page: p }) => {
  await login(p)
  await p.route('**/stories/lamiz.webp', () => {})
  await click(p, 'تازه‌های بلوکلاب')
  await expect(p.locator('.elapsed')).toHaveCSS('animation-play-state', 'paused')
  await click(p, 'استوری بعدی')
  await visible(p, '۸۰ بلور هدیه بگیر')
  await expect(p.locator('.elapsed')).toHaveCSS('animation-play-state', 'running')
  await click(p, 'بستن')
  await expect(p.locator('.story-entry img:first-child')).toHaveAttribute(
    'src',
    './stories/cinema-cover.webp',
  )
})

test('Everyday has two modes, a shoppable Instagram gallery, and seller drafts', async ({ page: p }) => {
  await login(p)
  await click(p, 'روزمره')
  await expect(p.locator('.shop-tabs button')).toHaveCount(2)
  await match(p, 'خرید از اینستاگرام')
  await click(p, 'مکث')
  await click(p, 'عکس بعدی')
  await click(p, 'کیف زیتونی')
  await click(p, 'جاکارتی')
  await click(p, 'آماده کردن پیام')
  await expect(p.getByLabel('متن پیام')).toHaveValue(/جاکارتی/)
  await p.getByLabel('متن پیام').fill('')
  await expect(button(p, 'کپی پیام')).toBeDisabled()
  await click(p, 'برگشت به گالری')
  await click(p, 'بازگشت')
  await click(p, 'حضوری')
  await click(p, 'نقشه کامل')
  await click(p, 'گل بهار')
  await visible(p, 'خیابان برزیل')
  await click(p, 'فروشگاه بعدی')
  await visible(p, 'ملاصدرا، مرکز خرید ونک')
  await click(p, 'راهنمای پرداخت')
  await visible(p, 'بارکد پرداخت')
  await click(p, 'برگشت به خرید حضوری')
  await click(p, 'بستن')
  await expect(button(p, 'حضوری')).toHaveAttribute('aria-pressed', 'true')
})
test('Everyday trainer appears on scroll, goes straight to chat, and stays dismissed on return', async ({
  page: p,
}) => {
  await login(p)
  await click(p, 'روزمره')
  await expect(p.locator('.ai-banner,.buy-tip')).toHaveCount(0)
  await click(p, 'Oakley')
  await visible(p, 'Sutro')
  await p.locator('.primary-page').evaluate((n) => (n.scrollTop = 510))
  await match(p, 'قیمت‌ها رو برات')
  await visible(p, 'دنبال چه کالایی')
  await say(p, 'ساعت')
  await visible(p, 'ساعت هوشمند ورزشی')
  await click(p, 'بازگشت')
  await visible(p, 'Sutro')
  await p.locator('.primary-page').evaluate((n) => (n.scrollTop = 620))
  await p.waitForTimeout(900)
  await expect(p.locator('.buy-tip')).toHaveCount(0)
})
test('Everyday trainer closes manually or after eight seconds and store filters open Digikala', async ({
  page: p,
}) => {
  await login(p)
  for (const manual of [true, false]) {
    await click(p, 'روزمره')
    await p.locator('.market-search').waitFor()
    await p.waitForTimeout(500)
    await p.locator('.primary-page').evaluate((n) => (n.scrollTop = 450))
    await expect(p.locator('.buy-tip')).toBeVisible()
    if (manual) await click(p, 'بستن راهنما')
    await expect(p.locator('.buy-tip')).toHaveCount(0, { timeout: 9500 })
    if (manual) await click(p, 'خانه')
  }
  await click(p, 'دیجیتال')
  await match(p, 'دیجی‌کالا')
  await click(p, 'پوشیدنی')
  await match(p, 'ساعت هوشمند ورزشی')
  await visible(p, '۱٬۷۰۰٬۰۰۰ ریال')
})
