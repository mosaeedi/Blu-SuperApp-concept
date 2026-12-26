// Fixed 354 x 118 card coordinates, inset one pixel from the rounded edge.
const route = document.createElementNS('http://www.w3.org/2000/svg', 'path')
route.setAttribute(
  'd',
  'M329 1 H20 A19 19 0 0 0 1 20 V98 A19 19 0 0 0 20 117 H334 A19 19 0 0 0 353 98 V20 A19 19 0 0 0 334 1 Z',
)
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

// Cache the three falloff layers together so mobile frames only composite small images.
function makeTrail() {
  const length = route.getTotalLength()
  const points = Array.from({ length: Math.ceil(length) }, (_, i) => route.getPointAtLength(i))
  const sheet = document.createElement('canvas')
  const tile = 72
  sheet.width = 16 * tile
  sheet.height = 10 * tile
  const ctx = sheet.getContext('2d')!
  const samples = Array.from({ length: 153 }, (_, i) => {
    const offset = i * 2 - 152
    const x = (i % 16) * tile,
      y = Math.floor(i / 16) * tile
    const bell = (center: number, width: number) =>
      Math.exp(-0.5 * ((offset - center) / width) ** 2)
    const fade = bell(0, 68) * (1 - smooth(clamp((Math.abs(offset) - 108) / 44)))
    const pink = bell(58, 36),
      lilac = bell(0, 36),
      blue = bell(-58, 32) * 0.8
    const blend = (a: number, b: number, c: number) =>
      Math.round((a * pink + b * lilac + c * blue) / (pink + lilac + blue))
    const color = `${blend(248, 168, 103)} ${blend(146, 139, 187)} ${blend(192, 244, 251)}`
    for (const [radius, strength] of [
      [18, 0.017],
      [7, 0.047],
      [2.6, 0.075],
    ]) {
      const cx = x + tile / 2,
        cy = y + tile / 2
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 2)
      gradient.addColorStop(0, `rgb(${color})`)
      gradient.addColorStop(1, `rgb(${color} / 0)`)
      ctx.globalAlpha = strength * fade
      ctx.fillStyle = gradient
      ctx.fillRect(x, y, tile, tile)
    }
    return { offset, x, y }
  })
  return { length, points, sheet, tile, samples }
}

let trail: ReturnType<typeof makeTrail> | undefined
export function animateHalo(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { length, points, sheet, tile, samples } = (trail ??= makeTrail())
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  const start = performance.now()
  let frame: number
  function draw(now: number) {
    const t = clamp((now - start - 90) / 3558)
    const distance = length * (0.38 * t + 0.62 * smooth(t))
    ctx!.clearRect(0, 0, 354, 118)
    for (const { offset, x, y } of samples) {
      const d = (distance + offset + length) % length
      const index = Math.floor(d),
        f = d - index
      const a = points[index],
        b = points[(index + 1) % points.length]
      ctx!.drawImage(
        sheet,
        x,
        y,
        tile,
        tile,
        a.x + (b.x - a.x) * f - 18,
        a.y + (b.y - a.y) * f - 18,
        36,
        36,
      )
    }
    if (t < 1) frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}
