import type { ReactNode } from 'react'

import { Leader } from '../components/Leader'
import { Tag } from '../components/Tag'
import { TextLink } from '../components/TextLink'
import {
  commands,
  facts,
  links,
  person,
  phosphors,
  projects,
  prompt,
  sections,
  stackGroups,
  type Phosphor,
} from '../content'

// The shell behind the prompt. `parse` names what a line is; `effect` runs once
// on submit (settings, navigation, clipboard); `Output` is pure, so a saved
// session re-renders the same after a reload.

export type Parsed =
  | { kind: 'command'; name: string; arg: string }
  | { kind: 'text'; text: string }
  | { kind: 'unknown'; name: string }

const NAMES = new Set(commands.map((c) => c.name))
const PROJECT_IDS = new Set(projects.map((p) => p.id))

export function parse(input: string): Parsed {
  const text = input.trim()
  const [head = '', ...rest] = text.split(/\s+/)
  const name = head.toLowerCase()
  if (NAMES.has(name)) return { kind: 'command', name, arg: rest.join(' ').toLowerCase() }
  if (text.split(/\s+/).length >= 3) return { kind: 'text', text }
  return { kind: 'unknown', name: head }
}

export type Effects = {
  setPhosphor: (p: Phosphor) => void
  setFx: (on: boolean) => void
  selectSection: (index: number) => void
  openProject: (id: string) => void
  copyEmail: () => void
  openShortcuts: () => void
  replayIntro: () => void
  openArcade: (game?: 'snake' | 'pong') => void
  clear: () => void
}

/** Side effect for a line. Returns false when the line should not be logged. */
export function effect(p: Parsed, fx: Effects): boolean {
  if (p.kind !== 'command') return true
  const section = sections.findIndex((s) => s.id === p.name)
  if (section >= 0) fx.selectSection(section)
  switch (p.name) {
    case 'open':
      if (PROJECT_IDS.has(p.arg)) fx.openProject(p.arg)
      return true
    case 'email':
      fx.copyEmail()
      return true
    case 'color':
      if (phosphors.some((x) => x.id === p.arg)) fx.setPhosphor(p.arg as Phosphor)
      return true
    case 'fx':
      if (p.arg === 'on' || p.arg === 'off') fx.setFx(p.arg === 'on')
      return true
    case 'shortcuts':
      fx.openShortcuts()
      return true
    case 'intro':
      fx.replayIntro()
      return true
    case 'arcade':
      fx.openArcade()
      return true
    case 'snake':
      fx.openArcade('snake')
      return true
    case 'pong':
      fx.openArcade('pong')
      return true
    case 'clear':
      fx.clear()
      return false
    default:
      return true
  }
}

const Err = ({ children }: { children: ReactNode }) => <p className="m-0">! {children}</p>
const Dim = ({ children }: { children: ReactNode }) => <p className="m-0 text-ph-dim">{children}</p>

/** The rendered answer to one logged line. */
export function Output({ input, onOpenProject }: { input: string; onOpenProject: (id: string) => void }) {
  const p = parse(input)
  if (p.kind === 'unknown') {
    return <Err>COMMAND NOT FOUND: {p.name.toLowerCase()}. TYPE HELP.</Err>
  }
  if (p.kind === 'text') {
    return <Dim>I ONLY TAKE COMMANDS HERE. TYPE HELP, OR PICK A SECTION ON THE RIGHT.</Dim>
  }
  const about = sections.find((s) => s.id === 'about')
  switch (p.name) {
    case 'help':
      return (
        <div>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {commands
              .filter((c) => !c.hidden)
              .map((c) => (
                <Leader key={c.name} right={<span className="text-ph-dim">{c.text}</span>}>
                  {c.usage ?? c.name}
                </Leader>
              ))}
          </div>
          <p className="m-0 mt-2 text-ph-dim">{prompt.hiddenHint}</p>
        </div>
      )
    case 'whoami':
      return (
        <div className="flex flex-col gap-1">
          <p className="m-0">
            {person.name} / {person.role}.
          </p>
          <Dim>
            {person.location}. {person.status}.
          </Dim>
          <p className="m-0">
            {person.email} / <TextLink href={person.domainUrl}>{person.domain}</TextLink>
          </p>
        </div>
      )
    case 'work':
      return (
        <div className="flex flex-col gap-0.5">
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project.id)}
              className="focus-ring flex min-h-9 items-end gap-2 text-left hover:bg-ph/15"
            >
              <span className="min-w-0">
                {String(i + 1).padStart(2, '0')} {project.name}
              </span>
              <span className="leader" aria-hidden="true" />
              <span className="shrink-0 text-ph-dim">{project.year}</span>
            </button>
          ))}
          <Dim>CLICK A PROJECT, OR TYPE OPEN LOOP.</Dim>
        </div>
      )
    case 'about':
      return (
        <div className="flex flex-col gap-1">
          {(about?.detail ?? []).map((line, i) =>
            i === 0 ? (
              <p key={line} className="m-0">
                {line}
              </p>
            ) : (
              <Dim key={line}>{line}</Dim>
            ),
          )}
          <div className="mt-1 flex flex-col">
            {facts.map((f) => (
              <Leader key={f.k} right={<span>{f.v}</span>}>
                {f.k}
              </Leader>
            ))}
          </div>
        </div>
      )
    case 'stack':
      return (
        <div className="flex flex-col gap-2">
          {stackGroups.map((group) => (
            <div key={group.label}>
              <p className="m-0 text-ph-dim">{group.label}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {group.items.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      )
    case 'contact':
      return (
        <div className="flex flex-col gap-2">
          {links.map((l) => (
            <div key={l.label} className="flex flex-col">
              <span className="text-micro text-ph-dim">{l.label}</span>
              <TextLink href={l.href} className="break-all text-body sm:text-lead">
                {l.value}
              </TextLink>
            </div>
          ))}
          <Dim>TYPE EMAIL TO COPY MY ADDRESS.</Dim>
        </div>
      )
    case 'open':
      if (PROJECT_IDS.has(p.arg)) {
        return <p className="m-0">OPENING PROJECT: {p.arg.toUpperCase()}.</p>
      }
      return <Err>USAGE: open [{projects.map((x) => x.id).join('|')}]</Err>
    case 'email':
      return (
        <div className="flex flex-col gap-1">
          <p className="m-0">EMAIL: {person.email}</p>
          <Dim>COPIED IF YOUR BROWSER ALLOWS IT. USE THE ADDRESS ABOVE OTHERWISE.</Dim>
        </div>
      )
    case 'color':
      if (phosphors.some((x) => x.id === p.arg)) return <p className="m-0">COLOR SET TO {p.arg.toUpperCase()}.</p>
      return <Err>USAGE: color [{phosphors.map((x) => x.id).join('|')}]</Err>
    case 'fx':
      if (p.arg === 'on' || p.arg === 'off') return <p className="m-0">SCANLINES AND FLICKER {p.arg.toUpperCase()}.</p>
      return <Err>USAGE: fx [on|off]</Err>
    case 'shortcuts':
      return <Dim>SHORTCUT LIST OPENED. PRESS ESC TO CLOSE IT.</Dim>
    case 'intro':
      return <Dim>REPLAYING THE CRT INTRO. PRESS ESC TO SKIP IT.</Dim>
    case 'arcade':
      return <Dim>INSERT COIN. OPENING THE ARCADE.</Dim>
    case 'snake':
      return <Dim>LOADING SNAKE. ARROWS OR WASD TO MOVE, SPACE TO START.</Dim>
    case 'pong':
      return <Dim>LOADING PONG. UP / DOWN TO MOVE, SPACE TO SERVE.</Dim>
    default:
      return null
  }
}
