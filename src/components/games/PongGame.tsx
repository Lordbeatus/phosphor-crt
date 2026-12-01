import { useCallback, useEffect, useRef, useState } from 'react'

import { load, save } from '../../lib/storage'
import { clamp, drawBackdrop, drawMessage, readPalette, setupCanvas, type Palette } from '../../lib/games'
import { Button } from '../Button'

const W = 480
const H = 320
const PW = 8
const PH = 56
const M = 18
const R = 5
const WIN = 5
const PLAYER_SPEED = 285
const CPU_SPEED = 205
const STEP = 1 / 120
const MAX_BALL = 540
const WINS_KEY = 'phosphor.pong.wins'

type Game = {
  ball: { x: number; y: number; vx: number; vy: number }
  player: number
  cpu: number
  you: number
  cpuScore: number
  serving: boolean
  over: boolean
  paused: boolean
  winner: 'you' | 'cpu' | null
  saved: boolean
}

const initial = (): Game => ({
  ball: { x: W / 2, y: H / 2, vx: 0, vy: 0 },
  player: H / 2 - PH / 2,
  cpu: H / 2 - PH / 2,
  you: 0,
  cpuScore: 0,
  serving: true,
  over: false,
  paused: false,
  winner: null,
  saved: false,
})

function serve(game: Game) {
  const direction = Math.random() < 0.5 ? -1 : 1
  const angle = (Math.random() * 2 - 1) * 0.6
  const speed = 230
  game.serving = false
  game.ball.x = W / 2
  game.ball.y = H / 2
  game.ball.vx = Math.cos(angle) * speed * direction
  game.ball.vy = Math.sin(angle) * speed
}

function point(game: Game, scorer: 'you' | 'cpu') {
  if (scorer === 'you') game.you += 1
  else game.cpuScore += 1
  game.ball.x = W / 2
  game.ball.y = H / 2
  game.ball.vx = 0
  game.ball.vy = 0
  game.serving = true
  if (game.you >= WIN || game.cpuScore >= WIN) {
    game.over = true
    game.winner = scorer
  }
}

function hit(game: Game, side: 'player' | 'cpu') {
  const paddle = side === 'player' ? game.player : game.cpu
  const direction = side === 'player' ? 1 : -1
  const speed = clamp(Math.hypot(game.ball.vx, game.ball.vy) * 1.045, 230, MAX_BALL)
  const relative = clamp((game.ball.y - (paddle + PH / 2)) / (PH / 2), -1, 1)
  const angle = relative * 0.95
  game.ball.x = side === 'player' ? M + PW + R : W - M - PW - R
  game.ball.vx = Math.cos(angle) * speed * direction
  game.ball.vy = Math.sin(angle) * speed
}

function physics(game: Game, dt: number) {
  const ball = game.ball
  ball.x += ball.vx * dt
  ball.y += ball.vy * dt

  if (ball.y - R < 0) {
    ball.y = R
    ball.vy = Math.abs(ball.vy)
  } else if (ball.y + R > H) {
    ball.y = H - R
    ball.vy = -Math.abs(ball.vy)
  }

  const atPlayer = ball.vx < 0 && ball.x - R <= M + PW && ball.x + R >= M
  if (atPlayer && ball.y + R >= game.player && ball.y - R <= game.player + PH) hit(game, 'player')

  const atCpu = ball.vx > 0 && ball.x + R >= W - M - PW && ball.x - R <= W - M
  if (atCpu && ball.y + R >= game.cpu && ball.y - R <= game.cpu + PH) hit(game, 'cpu')

  if (ball.x + R < 0) point(game, 'cpu')
  else if (ball.x - R > W) point(game, 'you')
}

export function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<Game>(initial())
  const paletteRef = useRef<Palette | null>(null)
  const keys = useRef({ up: false, down: false })
  const [wins, setWins] = useState(() => Number(load<number>(WINS_KEY, 0)) || 0)
  const [status, setStatus] = useState({
    you: 0,
    cpu: 0,
    serving: true,
    over: false,
    paused: false,
    winner: null as 'you' | 'cpu' | null,
  })

  const sync = useCallback(() => {
    const game = gameRef.current
    setStatus((prev) =>
      prev.you === game.you &&
      prev.cpu === game.cpuScore &&
      prev.serving === game.serving &&
      prev.over === game.over &&
      prev.paused === game.paused &&
      prev.winner === game.winner
        ? prev
        : { you: game.you, cpu: game.cpuScore, serving: game.serving, over: game.over, paused: game.paused, winner: game.winner },
    )
  }, [])

  const reset = useCallback(
    (autoServe: boolean) => {
      const game = initial()
      if (autoServe) serve(game)
      gameRef.current = game
      setStatus({
        you: 0,
        cpu: 0,
        serving: game.serving,
        over: false,
        paused: false,
        winner: null,
      })
    },
    [],
  )

  const primary = useCallback(() => {
    const game = gameRef.current
    if (game.over) {
      reset(true)
      return
    }
    if (game.paused) {
      game.paused = false
    } else if (game.serving) {
      serve(game)
    } else {
      game.paused = true
    }
    sync()
  }, [reset, sync])

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') return
      const key = e.key.toLowerCase()
      // Space belongs to a focused button; arrows still move the paddle.
      const onControl =
        (e.target as HTMLElement | null)?.closest?.('button, a, input, textarea, select, [contenteditable="true"]') != null
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault()
        keys.current.up = true
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault()
        keys.current.down = true
      } else if (key === ' ' && !onControl) {
        e.preventDefault()
        primary()
      } else if (key === 'p') {
        e.preventDefault()
        const game = gameRef.current
        if (!game.over) {
          game.paused = !game.paused
          sync()
        }
      }
    }
    const onUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === 'arrowup' || key === 'w') keys.current.up = false
      if (key === 'arrowdown' || key === 's') keys.current.down = false
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [primary, sync])

  useEffect(() => {
    // The cabinet is the point; don't leave focus on the close button, where
    // Space would close the arcade instead of starting the game.
    const id = window.setTimeout(() => canvasRef.current?.focus({ preventScroll: true }), 0)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = setupCanvas(canvas, W, H)
    if (!ctx) return
    paletteRef.current = readPalette()

    let raf = 0
    let last = performance.now()
    let acc = 0
    let signature = ''

    const draw = (now: number) => {
      const p = paletteRef.current
      if (!p) return
      const game = gameRef.current
      drawBackdrop(ctx, W, H, p, 32)

      ctx.save()
      ctx.strokeStyle = p.faint
      ctx.lineWidth = 2
      ctx.setLineDash([8, 10])
      ctx.beginPath()
      ctx.moveTo(W / 2, 0)
      ctx.lineTo(W / 2, H)
      ctx.stroke()
      ctx.restore()

      ctx.save()
      ctx.fillStyle = p.dim
      ctx.font = '36px VT323, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(String(game.you), W / 2 - 48, 44)
      ctx.fillText(String(game.cpuScore), W / 2 + 48, 44)
      ctx.restore()

      ctx.save()
      ctx.fillStyle = p.ph
      ctx.shadowColor = p.ph
      ctx.shadowBlur = 12
      ctx.fillRect(M, game.player, PW, PH)
      ctx.fillRect(W - M - PW, game.cpu, PW, PH)
      ctx.shadowBlur = 14
      ctx.fillRect(game.ball.x - R, game.ball.y - R, R * 2, R * 2)
      ctx.restore()

      if (game.over) {
        drawMessage(ctx, W, H, p, game.winner === 'you' ? 'YOU WIN' : 'CPU WINS', 'SPACE FOR A REMATCH')
      } else if (game.paused) {
        drawMessage(ctx, W, H, p, 'PAUSED', 'SPACE TO RESUME')
      } else if (game.serving) {
        drawMessage(ctx, W, H, p, 'PONG', 'SPACE TO SERVE')
      }

      // A quiet blinking light in the corner, so the screen never looks frozen.
      if (Math.sin(now / 500) > 0) {
        ctx.fillStyle = p.ph
        ctx.fillRect(10, 10, 5, 5)
      }
    }

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const game = gameRef.current

      if (!game.paused && !game.over) {
        if (keys.current.up) game.player -= PLAYER_SPEED * dt
        if (keys.current.down) game.player += PLAYER_SPEED * dt
        game.player = clamp(game.player, 0, H - PH)

        const target = game.ball.y - PH / 2
        const diff = target - game.cpu
        if (Math.abs(diff) > 4) {
          game.cpu += Math.sign(diff) * Math.min(Math.abs(diff), CPU_SPEED * dt)
        }
        game.cpu = clamp(game.cpu, 0, H - PH)

        if (!game.serving) {
          acc = Math.min(acc + dt, 0.1)
          while (acc >= STEP) {
            physics(game, STEP)
            acc -= STEP
            if (game.serving || game.over) {
              acc = 0
              break
            }
          }
        } else {
          acc = 0
        }

        if (game.over && !game.saved) {
          game.saved = true
          if (game.winner === 'you') {
            setWins((current) => {
              const next = current + 1
              save(WINS_KEY, next)
              return next
            })
          }
        }
      }

      const nextSignature = `${game.you}|${game.cpuScore}|${game.serving}|${game.over}|${game.paused}|${game.winner}`
      if (nextSignature !== signature) {
        signature = nextSignature
        sync()
      }
      draw(now)
      raf = requestAnimationFrame(frame)
    }

    // Draw the ready board before the first frame: a hidden tab pauses rAF,
    // and an empty canvas behind the modal reads as a broken cabinet.
    draw(performance.now())
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [sync])

  const hold = (dir: 'up' | 'down', on: boolean) => {
    keys.current[dir] = on
  }
  const nudge = (dir: 'up' | 'down') => {
    keys.current[dir] = true
    window.setTimeout(() => {
      keys.current[dir] = false
    }, 140)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-body">
        <span aria-live="polite">
          YOU {status.you} / CPU {status.cpu}{' '}
          <span className="text-ph-dim">/ FIRST TO {WIN}</span>
        </span>
        <span className="text-ph-dim">
          WINS {wins} / {status.over ? 'GAME OVER' : status.paused ? 'PAUSED' : status.serving ? 'SERVE' : 'RALLY'}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-autofocus=""
        role="img"
        aria-label={`Pong. You ${status.you}, CPU ${status.cpu}. ${
          status.over ? (status.winner === 'you' ? 'You won.' : 'CPU won.') : status.serving ? 'Press space to serve.' : 'Rally in play.'
        } Use up and down arrows or W and S.`}
        className="game-canvas focus-ring"
      />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Paddle controls">
          <button
            type="button"
            className="game-key"
            aria-label="Move paddle up"
            onClick={(e) => {
              if (e.detail === 0) nudge('up')
            }}
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              hold('up', true)
            }}
            onPointerUp={() => hold('up', false)}
            onPointerCancel={() => hold('up', false)}
            onPointerLeave={() => hold('up', false)}
          >
            {'↑'}
          </button>
          <button
            type="button"
            className="game-key"
            aria-label="Move paddle down"
            onClick={(e) => {
              if (e.detail === 0) nudge('down')
            }}
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              hold('down', true)
            }}
            onPointerUp={() => hold('down', false)}
            onPointerCancel={() => hold('down', false)}
            onPointerLeave={() => hold('down', false)}
          >
            {'↓'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="line" onClick={primary}>
            {status.over ? 'REMATCH' : status.serving ? 'SERVE' : status.paused ? 'RESUME' : 'PAUSE'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => reset(false)}>
            RESET
          </Button>
        </div>
      </div>
    </div>
  )
}
