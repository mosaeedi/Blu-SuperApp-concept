import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
const dir = 'test-results/visual'
await mkdir(dir, { recursive: true })
const page = await browser.newPage({ viewport: { width: 390, height: 874 }, reducedMotion: 'reduce' })
page.setDefaultTimeout(4000)
page.on('pageerror', console.error)
page.on('response', (r) => {
  if (r.status() >= 400) console.log(r.url(), r.status())
})
const click = (name) => page.getByRole('button', { name, exact: true }).first().click()
const match = (name) => page.getByRole('button', { name }).first().click()
async function shot(name) {
  await page.waitForTimeout(140)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
  })
  console.log(
    name,
    await page.evaluate(() =>
      [...document.images].filter((i) => !i.naturalWidth || !i.offsetWidth).map((i) => i.src),
    ),
    await page.evaluate(() =>
      [...document.querySelectorAll('.scroller')].map((e) => [e.scrollWidth, e.scrollHeight]),
    ),
  )
  await page.screenshot({ path: dir + '/' + name + '.png' })
}
const back = () => click('بازگشت')
async function bottom(name) {
  const panel = page.locator('section.scroller')
  await panel.evaluate((el) => (el.scrollTop = el.scrollHeight))
  await shot(name + '-end')
  await panel.evaluate((el) => (el.scrollTop = 0))
}
try {
  await page.goto('http://localhost:5187')
  await shot('login')
  await page.locator('input').fill('۰۹۱۲۳۴۵۶۷۸۹')
  await click('دریافت کد تأیید')
  await shot('otp')
  await page.locator('input').fill('111111')
  await shot('filled')
  await click('تأیید و ورود')
  await shot('success')
  await click('ورود به بلو')
  await shot('announcement')
  await click('بعداً می‌خونم')
  await shot('home')
  await bottom('home')
  await click('داستان بعدی')
  await shot('cheque')
  await click('کیف پول')
  await shot('wallet')
  await bottom('wallet')
  await click('تغییر کارت')
  await shot('mellat')
  await click('سرمایه')
  await shot('invest')
  await bottom('invest')
  await click('روزمره')
  await shot('everyday')
  await bottom('everyday')
  await click('خانه')
  await click('رسیدها')
  await shot('activity')
  await match('خرید از دیجی‌لند')
  await shot('order')
  await back()
  await back()
  await click('بلوکلاب')
  await shot('club')
  await bottom('club')
  await back()
  await click('پروفایل')
  await shot('profile')
  await match('پیام‌های بلو')
  await shot('inbox')
  await match('هر ماه، کمی طلا')
  await shot('monthly-gold')
  await back()
  await back()
  await bottom('profile')
  await match('مدیریت اشتراک')
  await shot('plans')
  await match('همهٔ امکانات')
  await shot('tier')
  await match('سرویس دیگر')
  await shot('services')
  await click('بستن')
  await match('بررسی ماهانه')
  await match('سالانه · همراه')
  await shot('checkout')
  await back()
  await back()
  await back()
  await back()
  await click('دستیار بلو')
  await shot('chat')
  await match('مقایسه طلا و صندوق')
  await page.getByText('ادامه گفت‌وگو').waitFor()
  await shot('compare')
} finally {
  await browser.close()
}
