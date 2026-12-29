import { data, latin } from './model'

// Shop displays toman. The shared wallet and checkout store amounts in rial.
function item(title: string, photo: string, toman: number, vendor = 'بلومارت', rate = 0, type = 'دیجیتال') {
  return { title, photo, price: toman * 10, vendor, rate, type, icon: 'shopping' }
}
export const tech = [
  item('هدفون بی‌سیم', 'tech3', 6400000),
  item('اسپیکر مینی', 'tech2', 2800000, 'ریتم'),
  item('هندزفری بلوتوثی', 'tech0', 3200000),
  item('ساعت هوشمند', 'tech1', 5900000),
]
export const charging = [
  item('پاوربانک ۱۰ هزار', 'accessory8', 1480000, 'شیائومی‌شاپ'),
  item('شارژر ۲۰ وات', 'accessory7', 890000, 'تکنولایف', 6),
  item('کابل شارژ سریع', 'accessory6', 320000, 'جانبی'),
]
export const digi = [
  item('گوشی ۲۵۶ گیگابایتی', 'accessory0', 27000000, 'دیجی‌کالا', 5, 'موبایل'),
  item('ساعت هوشمند ورزشی', 'accessory2', 3400000, 'دیجی‌کالا', 5, 'پوشیدنی'),
  item('اسپرسوساز', 'accessory3', 12600000, 'دیجی‌کالا', 5, 'خانه و آشپزخانه'),
  item('قهوه‌ساز کپسولی', 'accessory4', 7800000, 'دیجی‌کالا', 5, 'خانه و آشپزخانه'),
  item('آسیاب دستی', 'accessory5', 1400000, 'دیجی‌کالا', 5, 'خانه و آشپزخانه'),
  item('هدفون بی‌سیم لایت', 'accessory1', 950000, 'دیجی‌کالا', 5, 'لوازم جانبی'),
  item('شارژر دیواری', 'accessory7', 800000, 'دیجی‌کالا', 5, 'لوازم جانبی'),
  item('کابل شارژ', 'accessory6', 280000, 'دیجی‌کالا', 5, 'لوازم جانبی'),
]
export const brands = ['Ray-Ban', 'Oakley', 'Prada', 'Persol', 'Gucci']
export const eyewear = [
  [
    ['Wayfarer', 12400, 'gucci1'],
    ['Aviator', 11800, 'gucci0'],
    ['Clubmaster', 14500, 'gucci2'],
  ],
  [
    ['Radar EV', 15800, 'prada5'],
    ['Holbrook', 9900, 'prada4'],
    ['Sutro', 13350, 'prada3'],
  ],
  [
    ['PR 17WS', 21500, 'prada0'],
    ['PR 26ZS', 24800, 'prada1'],
    ['PR 19WS', 19200, 'prada2'],
  ],
  [
    ['PO 0649', 16400, 'prada8'],
    ['PO 0714', 18200, 'prada7'],
    ['PO 3092', 15700, 'prada6'],
  ],
  [
    ['GG 0956', 22300, 'gucci3'],
    ['GG 0811', 27500, 'gucci5'],
    ['GG 0061', 25900, 'gucci4'],
  ],
].map((row, i) =>
  row.map(([model, cost, pic]) =>
    item(
      brands[i] + ' ' + model,
      String(pic),
      Number(cost) * 1000,
      'بلومارت',
      0,
      'عینک آفتابی ' + ['ری‌بن', 'اوکلی', 'پرادا', 'پرسول', 'گوچی'][i],
    ),
  ),
)
export const catalog = [
  ...data.products.map((p) => ({ ...p, photo: '', vendor: 'بلومارت' })),
  ...tech,
  ...charging,
  ...digi,
  ...eyewear.flat(),
]
export type Product = (typeof catalog)[number]
export const cashback = (p: Product) =>
  Math.min(Math.round((p.rate * p.price) / 100), p.vendor === 'دیجی‌کالا' ? 3000000 : Infinity)
export const normalize = (s: string) =>
  latin(s)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s‌-]/g, '')
export const matches = (s: string, q: string) => normalize(s).includes(normalize(q))
export const productText = (p: Product) => p.title + ' ' + p.vendor + ' ' + p.type
