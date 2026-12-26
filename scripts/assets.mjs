import sharp from 'sharp'
import { mkdir, readdir, copyFile, stat, writeFile } from 'node:fs/promises'
import { parse } from 'node:path'

// Retain original Figma exports in design/figma. Produce device-sized lossless
// web renditions in public/art, preserving aspect ratios and transparency.
const folder = 'design/figma'
const out = 'public/art'
await mkdir(out, { recursive: true })
const art = {}
// Keep existing action IDs and saved shortcuts while sharing the latest Figma artwork.
const shared = {
  // The legacy assistant SVG exports lose their glass layers at small sizes.
  ai: 'frostedAssistant',
  assistant: 'frostedAssistant',
  clubAi: 'frostedAssistant',
  iris: 'frostedAssistant',
  petal: 'frostedAssistant',
  thinking: 'frostedAssistant',
  b: 'bluBank',
  send: 'transfer',
  bills: 'bill',
  receipts: 'chequeBook',
  moreHome: 'moreDots',
  moreShop: 'moreDots',
  moreWallet: 'walletDots',
  outgoing: 'transfer',
  activityTransfer: 'transfer',
  activityGrocery: 'store',
  historyShop: 'store',
  incoming: 'refund',
  activityCash: 'refund',
  cashback: 'refund',
  offerPhone: 'phone',
  offerMac: 'laptop',
}
const wide = new Set(
  'birthday coins billReward invitation plusCards metalCard plus premium tiers metal monthlyGold loginWallet loginCode loginSuccess'.split(' '),
)
const medium = new Set('plusMembership hotel coffee filimo cinema crown iphone mac'.split(' '))
for (const file of (await readdir(folder)).sort()) {
  const { name, ext } = parse(file)
  if (!['.svg', '.png'].includes(ext)) continue
  if (Object.hasOwn(shared, name)) continue
  const src = folder + '/' + file
  const dest = out + '/' + name + (ext === '.png' ? '.webp' : ext)
  art[name] = './' + dest.slice(7)
  const info = await stat(src)
  if (!info.size) throw Error('Empty export ' + file)
  const last = await stat(dest).catch(() => null)
  if (last?.size && last.mtimeMs >= info.mtimeMs) continue
  if (ext === '.svg') await copyFile(src, dest)
  else
    await sharp(src)
      .resize({ width: wide.has(name) ? 1200 : medium.has(name) ? 600 : 300, withoutEnlargement: true })
      .webp({ lossless: true, effort: 3 })
      .toFile(dest)
}
for (const [action, source] of Object.entries(shared)) {
  if (!art[source]) throw Error('Missing artwork: ' + source)
  art[action] = art[source]
}
await writeFile('src/art.json', JSON.stringify(art, null, 2) + '\n')
