import { useEffect, useState } from 'react'

import { useTerminal, type ArcadeGame } from '../lib/terminal'
import { Button } from './Button'
import { Modal } from './Modal'
import { PongGame } from './games/PongGame'
import { SnakeGame } from './games/SnakeGame'

/**
 * The cabinet. Two games, one modal, no scores sent anywhere. The high scores
 * and Pong wins live in localStorage next to the phosphor setting.
 */
export function Arcade() {
  const { arcade, openArcade } = useTerminal()
  const [game, setGame] = useState<ArcadeGame>('snake')

  useEffect(() => {
    if (arcade) setGame(arcade)
  }, [arcade])

  return (
    <Modal
      open={arcade !== null}
      onClose={() => openArcade(null)}
      title="ARCADE / INSERT COIN"
      wide
      footer={
        <p className="m-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-micro text-ph-dim">
          <span>
            ARROWS OR WASD MOVE · {game === 'pong' ? 'SPACE SERVE / PAUSE' : 'SPACE START / PAUSE'} · ESC CLOSE
          </span>
          <span>FREE PLAY / NO QUARTERS</span>
        </p>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={game === 'snake' ? 'fill' : 'line'}
            aria-pressed={game === 'snake'}
            onClick={() => setGame('snake')}
          >
            SNAKE
          </Button>
          <Button
            size="sm"
            variant={game === 'pong' ? 'fill' : 'line'}
            aria-pressed={game === 'pong'}
            onClick={() => setGame('pong')}
          >
            PONG
          </Button>
          <span className="ml-auto text-micro text-ph-dim">SELECT A CABINET</span>
        </div>
        {game === 'snake' ? <SnakeGame /> : <PongGame />}
      </div>
    </Modal>
  )
}
