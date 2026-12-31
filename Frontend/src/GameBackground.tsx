import { useEffect, useRef } from 'react'

type Bug = {
  x: number
  y: number
  angle: number
  targetAngle: number
  baseSpeed: number
  size: number
  phase: number
  pauseUntil: number
  nextPauseAt: number
  nextTurnAt: number
  deadUntil: number
}

type SplatDroplet = {
  dx: number
  dy: number
  r: number
}

type SplatHit = {
  x: number
  y: number
  born: number
  droplets: SplatDroplet[]
}

const BUG_YELLOW = '#FACC15'
const FLASHLIGHT_RADIUS = 220
const FLEE_RADIUS = 135
const RESPAWN_MS = 3000
const SPLAT_MS = 1000

// Realistic JavaScript snippets containing real subtle bugs (off-by-one, = vs ===, missing return)
const CODE_SNIPPETS: string[][] = [
  [
    'function findMax(arr) {',
    '  let max = arr[0];',
    '  for (let i = 1; i <= arr.length; i++) { // bug: off-by-one',
    '    if (arr[i] > max) max = arr[i];',
    '  }',
    '  return max;',
    '}',
  ],
  [
    'function isReady(player) {',
    "  if (player.status = 'fixed') { // bug: assignment instead of ===",
    '    return true;',
    '  }',
    '  return false;',
    '}',
  ],
  [
    'function sumPositives(nums) {',
    '  let total = 0;',
    '  for (let i = 0; i < nums.length; i++) {',
    '    if (nums[i] > 0) total += nums[i];',
    '  }',
    '  // bug: missing return statement',
    '}',
  ],
  [
    'const rankStandings = (players) => {',
    '  return [...players].sort((a, b) => {',
    '    if (a.points !== b.points) return b.points - a.points;',
    '    return a.solveTimeMs - b.solveTimeMs;',
    '  });',
    '};',
  ],
  [
    'function parseRoomCode(raw) {',
    "  const clean = raw.replace(/\\D/g, '').slice(0, 6);",
    '  if (clean.length < 6) return null;',
    '  return clean;',
    '}',
  ],
  [
    'async function submitFix(roomId, payload) {',
    '  const res = await fetch(`/api/rooms/${roomId}/submit`, {',
    "    method: 'POST',",
    '    body: JSON.stringify(payload),',
    '  });',
    '  if (!res.ok) throw new Error(`HTTP ${res.status}`);',
    '  return res.json();',
    '}',
  ],
  [
    'function countVowels(str) {',
    '  let count = 0;',
    "  for (const ch of str) if ('aeiou'.includes(ch)) count++;",
    '  return count;',
    '}',
  ],
]

function getSideZoneX(w: number, side: 'left' | 'right'): number {
  const sidebarOffset = w >= 1024 ? 220 : 0
  const usableW = Math.max(320, w - sidebarOffset)
  if (w < 768) {
    return side === 'left'
      ? 18 + Math.random() * (w * 0.22)
      : w * 0.78 + Math.random() * (w * 0.18)
  }
  if (side === 'left') {
    return sidebarOffset + 24 + Math.random() * Math.max(40, usableW * 0.17)
  }
  return w - 24 - Math.random() * Math.max(40, usableW * 0.18)
}

function spawnBug(w: number, h: number, now: number): Bug {
  const side = Math.random() < 0.5 ? 'left' : 'right'
  const angle =
    side === 'left'
      ? (Math.random() - 0.5) * Math.PI * 0.8
      : Math.PI + (Math.random() - 0.5) * Math.PI * 0.8

  return {
    x: getSideZoneX(w, side),
    y: 72 + Math.random() * Math.max(120, h - 130),
    angle,
    targetAngle: angle,
    baseSpeed: 28 + Math.random() * 24,
    size: 8.5 + Math.random() * 3.5,
    phase: Math.random() * Math.PI * 2,
    pauseUntil: 0,
    nextPauseAt: now + 1800 + Math.random() * 3600,
    nextTurnAt: now + 600 + Math.random() * 1400,
    deadUntil: 0,
  }
}

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

function drawBug(ctx: CanvasRenderingContext2D, b: Bug, isPaused: boolean) {
  const s = b.size
  ctx.save()
  ctx.translate(b.x, b.y)
  ctx.rotate(b.angle)

  ctx.strokeStyle = BUG_YELLOW
  ctx.fillStyle = BUG_YELLOW
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // 6 animated legs (tripod gait synced to speed via b.phase)
  ctx.lineWidth = 1.25
  ctx.globalAlpha = 0.72
  for (let i = -1; i <= 1; i++) {
    for (const side of [-1, 1]) {
      const tripodOffset = (i + (side > 0 ? 1 : 0)) * Math.PI
      const stride = isPaused ? 0 : Math.sin(b.phase + tripodOffset) * s * 0.34
      const hipX = i * s * 0.42
      const hipY = side * s * 0.4
      const kneeX = i * s * 0.58 + stride * 0.45
      const kneeY = side * s * 0.92
      const footX = i * s * 0.8 + stride
      const footY = side * s * 1.22

      ctx.beginPath()
      ctx.moveTo(hipX, hipY)
      ctx.lineTo(kneeX, kneeY)
      ctx.lineTo(footX, footY)
      ctx.stroke()
    }
  }

  // 2 curved antennae
  ctx.lineWidth = 1.15
  ctx.globalAlpha = 0.75
  const twitch = isPaused ? 0 : Math.sin(b.phase * 0.45) * s * 0.08
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(s * 0.98, side * s * 0.16)
    ctx.quadraticCurveTo(
      s * 1.38,
      side * s * 0.25,
      s * 1.62,
      side * s * 0.62 + side * twitch,
    )
    ctx.stroke()
  }

  // Body (abdomen + thorax shell)
  ctx.globalAlpha = 0.26
  ctx.beginPath()
  ctx.ellipse(-s * 0.12, 0, s * 0.84, s * 0.56, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalAlpha = 0.85
  ctx.lineWidth = 1.35
  ctx.beginPath()
  ctx.ellipse(-s * 0.12, 0, s * 0.84, s * 0.56, 0, 0, Math.PI * 2)
  ctx.stroke()

  // Center wing split line
  ctx.globalAlpha = 0.55
  ctx.beginPath()
  ctx.moveTo(-s * 0.92, 0)
  ctx.lineTo(s * 0.56, 0)
  ctx.stroke()

  // Head
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.arc(s * 0.84, 0, s * 0.3, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function renderCodeWallOffscreen(
  offscreen: HTMLCanvasElement,
  w: number,
  h: number,
  dpr: number,
) {
  offscreen.width = Math.max(1, Math.floor(w * dpr))
  offscreen.height = Math.max(1, Math.floor(h * dpr))
  const octx = offscreen.getContext('2d')
  if (!octx) return

  octx.setTransform(dpr, 0, 0, dpr, 0, 0)
  octx.clearRect(0, 0, w, h)

  octx.font = '12.5px "JetBrains Mono", ui-monospace, monospace'
  octx.textBaseline = 'top'
  octx.textAlign = 'left'
  octx.fillStyle = '#E2E8F0'

  let maxLineWidth = 0
  for (const snippet of CODE_SNIPPETS) {
    for (const line of snippet) {
      const measured = octx.measureText(line).width
      if (measured > maxLineWidth) {
        maxLineWidth = measured
      }
    }
  }

  const colContentWidth = Math.max(260, Math.ceil(maxLineWidth))
  const colGap = w < 768 ? 36 : 56
  const colStep = colContentWidth + colGap
  const lineHeight = 21
  const startX = w >= 1024 ? 236 : 16
  const cols = Math.max(1, Math.ceil(Math.max(1, w - startX) / colStep))

  for (let col = 0; col < cols; col++) {
    const x = startX + col * colStep
    let y = -((col * 67) % 140)
    let snippetIdx = (col * 2) % CODE_SNIPPETS.length

    octx.save()
    octx.beginPath()
    octx.rect(x, 0, colContentWidth, h)
    octx.clip()

    while (y < h + 40) {
      const lines = CODE_SNIPPETS[snippetIdx % CODE_SNIPPETS.length]
      for (const line of lines) {
        if (y > -lineHeight && y < h) {
          octx.fillText(line, x, y)
        }
        y += lineHeight
      }
      y += lineHeight * 0.9
      snippetIdx++
    }

    octx.restore()
  }

  // Soft ellipse fade behind the centered editor window so no code sits behind the content
  const sidebarOffset = w >= 1024 ? 220 : 0
  const areaW = Math.max(240, w - sidebarOffset)
  const cx = sidebarOffset + areaW * 0.5
  const cy = 64 + Math.max(120, h - 64) * 0.5
  const editorHalfW = Math.min(384, areaW * 0.46)
  const rx = Math.max(160, editorHalfW * 1.45)
  const ry =
    w < 768
      ? Math.max(240, Math.min(h * 0.46, 390))
      : Math.max(200, Math.min(h * 0.42, 300))

  octx.save()
  octx.globalCompositeOperation = 'destination-out'
  octx.translate(cx, cy)
  octx.scale(rx, ry)

  const fadeMask = octx.createRadialGradient(0, 0, 0, 0, 0, 1)
  fadeMask.addColorStop(0, 'rgba(0, 0, 0, 1)')
  fadeMask.addColorStop(0.72, 'rgba(0, 0, 0, 1)')
  fadeMask.addColorStop(0.88, 'rgba(0, 0, 0, 0.45)')
  fadeMask.addColorStop(1, 'rgba(0, 0, 0, 0)')

  octx.fillStyle = fadeMask
  octx.beginPath()
  octx.arc(0, 0, 1, 0, Math.PI * 2)
  octx.fill()
  octx.restore()
}

export function GameBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const offscreen = document.createElement('canvas')
    const spotCanvas = document.createElement('canvas')
    const spotCtx = spotCanvas.getContext('2d')

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches

    const mouse = { x: -9999, y: -9999, hasMoved: false }
    const light = { x: 0, y: 0 }

    let w = 0
    let h = 0
    let dpr = 1
    let bugs: Bug[] = []
    let hits: SplatHit[] = []
    let frameId = 0
    let lastTime = performance.now()

    const steerAwayFromCardCenter = (b: Bug, dt: number) => {
      if (w < 640) return
      const sidebarOffset = w >= 1024 ? 220 : 0
      const areaCenterX = sidebarOffset + (w - sidebarOffset) * 0.5
      const boxHalfW = Math.min(410, (w - sidebarOffset) * 0.36)
      const boxTop = h * 0.2
      const boxBottom = h * 0.84

      if (
        Math.abs(b.x - areaCenterX) < boxHalfW &&
        b.y > boxTop &&
        b.y < boxBottom
      ) {
        const pushAngle = b.x < areaCenterX ? Math.PI : 0
        const diff = normalizeAngleDiff(pushAngle, b.targetAngle)
        b.targetAngle += diff * Math.min(1, dt * 3.5)
      }
    }

    const update = (dt: number, now: number) => {
      // Flashlight position: follow cursor on mouse, drift slowly on touch or before first mouse move
      if (coarsePointer || !mouse.hasMoved) {
        const t = now * 0.00035
        const sidebarOffset = w >= 1024 ? 220 : 0
        const centerX = sidebarOffset + (w - sidebarOffset) * 0.5
        const targetX = centerX + Math.sin(t) * Math.min(240, w * 0.24)
        const targetY = h * 0.48 + Math.cos(t * 1.3) * Math.min(150, h * 0.2)
        light.x += (targetX - light.x) * Math.min(1, dt * 3)
        light.y += (targetY - light.y) * Math.min(1, dt * 3)
      } else {
        light.x += (mouse.x - light.x) * Math.min(1, dt * 12)
        light.y += (mouse.y - light.y) * Math.min(1, dt * 12)
      }

      bugs.forEach((b, idx) => {
        if (b.deadUntil) {
          if (now >= b.deadUntil) {
            bugs[idx] = spawnBug(w, h, now)
          }
          return
        }

        const dx = b.x - mouse.x
        const dy = b.y - mouse.y
        const dist = Math.hypot(dx, dy)
        const scared = mouse.hasMoved && dist < FLEE_RADIUS

        if (scared) {
          b.pauseUntil = 0
          b.targetAngle = Math.atan2(dy, dx)
        } else {
          if (now >= b.nextPauseAt) {
            b.pauseUntil = now + 450 + Math.random() * 850
            b.nextPauseAt = b.pauseUntil + 2200 + Math.random() * 3800
          }

          if (now >= b.nextTurnAt) {
            b.targetAngle += (Math.random() - 0.5) * 1.5
            b.nextTurnAt = now + 700 + Math.random() * 1400
          }

          steerAwayFromCardCenter(b, dt)
        }

        const isPaused = !scared && now < b.pauseUntil
        const turnRate = scared ? 12 : 4.2
        b.angle +=
          normalizeAngleDiff(b.targetAngle, b.angle) * Math.min(1, dt * turnRate)

        if (!isPaused) {
          const speed = b.baseSpeed * (scared ? 2.85 : 1)
          b.x += Math.cos(b.angle) * speed * dt
          b.y += Math.sin(b.angle) * speed * dt
          b.phase += speed * dt * 0.34
        }

        // Keep bugs smoothly within viewport side margins
        const minX = w >= 1024 ? 236 : 16
        const maxX = w - 16
        const minY = 64
        const maxY = h - 20

        if (b.x < minX) {
          b.x = minX
          b.targetAngle = (Math.random() - 0.5) * 1.1
        } else if (b.x > maxX) {
          b.x = maxX
          b.targetAngle = Math.PI + (Math.random() - 0.5) * 1.1
        }

        if (b.y < minY) {
          b.y = minY
          b.targetAngle = Math.PI * 0.5 + (Math.random() - 0.5) * 1.1
        } else if (b.y > maxY) {
          b.y = maxY
          b.targetAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.1
        }
      })

      hits = hits.filter((hit) => now - hit.born < SPLAT_MS)
    }

    const draw = (now: number) => {
      ctx.fillStyle = '#0B0D12'
      ctx.fillRect(0, 0, w, h)

      // 1. Base Code Wall at ~3.8% opacity
      ctx.save()
      ctx.globalAlpha = 0.038
      ctx.drawImage(offscreen, 0, 0, w, h)
      ctx.restore()

      // 2. Flashlight Spotlight (~220px radius raising code under it to ~18%)
      if (spotCtx) {
        const diameter = FLASHLIGHT_RADIUS * 2
        const sx = light.x - FLASHLIGHT_RADIUS
        const sy = light.y - FLASHLIGHT_RADIUS

        spotCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        spotCtx.globalCompositeOperation = 'source-over'
        spotCtx.clearRect(0, 0, diameter, diameter)

        spotCtx.drawImage(
          offscreen,
          sx * dpr,
          sy * dpr,
          diameter * dpr,
          diameter * dpr,
          0,
          0,
          diameter,
          diameter,
        )

        spotCtx.globalCompositeOperation = 'destination-in'
        const mask = spotCtx.createRadialGradient(
          FLASHLIGHT_RADIUS,
          FLASHLIGHT_RADIUS,
          0,
          FLASHLIGHT_RADIUS,
          FLASHLIGHT_RADIUS,
          FLASHLIGHT_RADIUS,
        )
        mask.addColorStop(0, 'rgba(0, 0, 0, 1)')
        mask.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)')
        mask.addColorStop(1, 'rgba(0, 0, 0, 0)')
        spotCtx.fillStyle = mask
        spotCtx.fillRect(0, 0, diameter, diameter)

        ctx.save()
        ctx.globalAlpha = 0.145
        ctx.drawImage(spotCanvas, sx, sy, diameter, diameter)
        ctx.restore()
      }

      // 3. Yellow Bugs (#FACC15)
      for (const b of bugs) {
        if (!b.deadUntil) {
          const isPaused = now < b.pauseUntil
          drawBug(ctx, b, isPaused)
        }
      }

      // 4. Yellow Squash Splat + "+1 fixed" Text
      for (const hit of hits) {
        const progress = Math.min(Math.max((now - hit.born) / SPLAT_MS, 0), 1)
        const alpha = 1 - progress

        ctx.save()
        ctx.globalAlpha = alpha * 0.85
        ctx.fillStyle = BUG_YELLOW
        for (const drop of hit.droplets) {
          const spread = 0.45 + progress * 0.8
          ctx.beginPath()
          ctx.arc(
            hit.x + drop.dx * spread,
            hit.y + drop.dy * spread,
            drop.r * (1 - progress * 0.35),
            0,
            Math.PI * 2,
          )
          ctx.fill()
        }

        ctx.globalAlpha = alpha
        ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('+1 fixed', hit.x, hit.y - 14 - progress * 22)
        ctx.restore()
      }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const spotPx = Math.floor(FLASHLIGHT_RADIUS * 2 * dpr)
      spotCanvas.width = Math.max(1, spotPx)
      spotCanvas.height = Math.max(1, spotPx)

      renderCodeWallOffscreen(offscreen, w, h, dpr)

      const sidebarOffset = w >= 1024 ? 220 : 0
      if (!mouse.hasMoved) {
        light.x = sidebarOffset + (w - sidebarOffset) * 0.5
        light.y = h * 0.46
      }

      const bugCount = w < 768 ? 4 : 8
      const now = performance.now()
      bugs = Array.from({ length: bugCount }, () => spawnBug(w, h, now))
      draw(now)
    }

    const loop = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05)
      lastTime = now
      update(dt, now)
      draw(now)
      frameId = window.requestAnimationFrame(loop)
    }

    const start = () => {
      window.cancelAnimationFrame(frameId)
      if (motionQuery.matches) {
        draw(performance.now())
        return
      }
      lastTime = performance.now()
      frameId = window.requestAnimationFrame(loop)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.hasMoved = true
    }

    const onPointerDown = (e: PointerEvent) => {
      if (motionQuery.matches) return
      const target = e.target as Element | null
      if (
        target?.closest(
          'button, a, input, select, textarea, label, .surface-card, [data-editor-card], [role="dialog"], [role="alert"], header, aside',
        )
      ) {
        return
      }

      const hitBug = bugs.find(
        (b) =>
          !b.deadUntil &&
          Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.size * 3.1,
      )
      if (!hitBug) return

      const now = performance.now()
      hitBug.deadUntil = now + RESPAWN_MS
      hits.push({
        x: hitBug.x,
        y: hitBug.y,
        born: now,
        droplets: Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5
          const dist = 6 + Math.random() * 14
          return {
            dx: Math.cos(a) * dist,
            dy: Math.sin(a) * dist,
            r: 1.5 + Math.random() * 2,
          }
        }),
      })
    }

    let disposed = false
    resize()
    start()

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return
        renderCodeWallOffscreen(offscreen, w, h, dpr)
        draw(performance.now())
      })
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    motionQuery.addEventListener('change', start)

    return () => {
      disposed = true
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      motionQuery.removeEventListener('change', start)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}

export default GameBackground
