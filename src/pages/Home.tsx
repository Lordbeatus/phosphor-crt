import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'

import { AsciiArt } from '../components/AsciiArt'
import { Banner } from '../components/Banner'
import { Button, buttonClass } from '../components/Button'
import { Frame } from '../components/Frame'
import { KeyCap } from '../components/KeyCap'
import { DotRule, Leader } from '../components/Leader'
import { Logo } from '../components/Logo'
import { MenuItem } from '../components/MenuItem'
import { Modal } from '../components/Modal'
import { PromptInput } from '../components/PromptInput'
import { Shot } from '../components/Shot'
import { Tag } from '../components/Tag'
import { TextLink } from '../components/TextLink'
import {
  banner,
  facts,
  links,
  menu,
  person,
  phosphors,
  projects,
  prompt,
  sections,
  stackGroups,
  type Project,
} from '../content'
import { asset } from '../lib/assets'
import { Output, effect, parse } from '../lib/commands'
import { isTypingTarget, overlayOpen } from '../lib/motion'
import { load, save } from '../lib/storage'
import { useTerminal } from '../lib/terminal'
import { useTitle } from '../lib/useTitle'

type Entry = { id: number; input: string }

const SESSION_KEY = 'phosphor.session'
const MAX_ENTRIES = 40
const EMAIL = `mailto:${person.email}`

const actionClass =
  'focus-ring flex min-h-10 items-center justify-between gap-2 px-2 text-body leading-none hover:bg-ph-ink/15 focus-visible:!outline-ph-ink md:min-h-[26px]'

export function Home() {
  useTitle()
  const term = useTerminal()

  const [index, setIndex] = useState(0)
  const [sectionOpen, setSectionOpen] = useState(false)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [view, setView] = useState<'section' | 'session'>('section')
  const [entries, setEntries] = useState<Entry[]>(() => load<Entry[]>(SESSION_KEY, []))
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [recall, setRecall] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const section = sections[index]
  const number = String(index + 1).padStart(2, '0')
  const project = projectId ? projects.find((p) => p.id === projectId) : undefined

  useEffect(() => save(SESSION_KEY, entries.slice(-MAX_ENTRIES)), [entries])
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, view])

  const copyEmail = useCallback(() => {
    const fallback = () => term.notify(`EMAIL: ${person.email}`)
    try {
      navigator.clipboard
        .writeText(person.email)
        .then(() => term.notify('EMAIL COPIED'))
        .catch(fallback)
    } catch {
      // No clipboard API (insecure context, blocked storage): show the address.
      fallback()
    }
  }, [term])

  const run = useCallback(
    (raw: string) => {
      const input = raw.trim()
      if (!input) {
        setError(prompt.emptyHint)
        return
      }
      setError(undefined)
      setValue('')
      setRecall(null)
      const parsed = parse(input)
      const keep = effect(parsed, {
        setPhosphor: term.setPhosphor,
        setFx: term.setFx,
        selectSection: setIndex,
        openProject: setProjectId,
        copyEmail,
        openShortcuts: () => term.openOverlay('shortcuts'),
        replayIntro: term.replayIntro,
        openArcade: term.openArcade,
        clear: () => {
          setEntries([])
          setView('section')
        },
      })
      if (!keep) return
      const id = Date.now()
      setEntries((e) => [...e, { id, input }].slice(-MAX_ENTRIES))
      setView('session')
    },
    [copyEmail, term],
  )

  // Section keys. Global keys (C F ?) live in App; the prompt owns its arrows.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || isTypingTarget(e)) return
      const t = e.target as HTMLElement | null
      const onControl = t?.closest?.('button, a, [role="radio"]') != null
      const k = e.key
      if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowDown' || k === 'ArrowRight') {
        if (t?.closest?.('[role="radiogroup"]')) return
        e.preventDefault()
        const d = k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 1
        setIndex((s) => (s + d + sections.length) % sections.length)
        setView('section')
      } else if (/^[1-9]$/.test(k)) {
        const i = Number(k) - 1
        if (i < sections.length) {
          setIndex(i)
          setView('section')
        }
      } else if (k === 'Enter' && !onControl) {
        e.preventDefault()
        setSectionOpen(true)
      } else if (k === 'u' || k === 'U') {
        setSectionOpen(true)
      } else if (k === '/') {
        e.preventDefault()
        inputRef.current?.focus()
      } else if (k === 'Escape' && view === 'session') {
        setView('section')
      } else {
        // The action keys (W, A, S) and their sections come from content.ts, so
        // adding or reordering a section cannot silently bind the wrong one.
        const action = prompt.actions.find((a) => a.key.toLowerCase() === k.toLowerCase())
        if (action) {
          const i = sections.findIndex((s) => s.id === action.section)
          if (i >= 0) setIndex(i)
          setView('section')
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view])

  const onPromptKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    const past = entries.map((x) => x.input)
    if (e.key === 'Escape') {
      e.currentTarget.blur()
    } else if (e.key === 'ArrowUp' && past.length) {
      e.preventDefault()
      const i = recall === null ? past.length - 1 : Math.max(0, recall - 1)
      setRecall(i)
      setValue(past[i])
    } else if (e.key === 'ArrowDown' && recall !== null) {
      e.preventDefault()
      const i = recall + 1
      if (i >= past.length) {
        setRecall(null)
        setValue('')
      } else {
        setRecall(i)
        setValue(past[i])
      }
    }
  }

  const selectAction = (key: string) => {
    const target = prompt.actions.find((a) => a.key === key)
    if (!target) return
    const i = sections.findIndex((s) => s.id === target.section)
    if (i >= 0) setIndex(i)
    setView('section')
  }

  const closeModal = () => {
    if (project) setProjectId(null)
    else setSectionOpen(false)
  }

  return (
    <Frame className="gap-3">
      <h1 className="sr-only">
        {person.name}, {person.role.toLowerCase()}
      </h1>

      <div className="flex items-stretch gap-4 sm:gap-6">
        <Logo title={person.name} className="hidden h-[118px] w-[118px] shrink-0 self-center sm:block" />
        <Banner title={banner.title} right={banner.right} lines={banner.lines} className="min-w-0 flex-1" />
      </div>

      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        {/* Left: the selected section, or the session log once you type. */}
        <section aria-labelledby="section-kicker" className="flex min-w-0 flex-col">
          <Leader className="text-body">
            <span id="section-kicker">{view === 'section' ? `SECTION ${number} / ${section.kicker}` : prompt.sessionTitle}</span>
          </Leader>
          {view === 'section' ? (
            <>
              <p className="m-0 text-body" aria-live="polite">
                {section.headline}
              </p>
              <p className="m-0 text-body">{`[ ${number} / ${section.route} ]`}</p>
              {section.id === 'work' ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex h-[clamp(175px,20vw,290px)] flex-1 items-center justify-center">
                    <AsciiArt art={section.art} label={`Illustration: ${section.label.toLowerCase()}`} />
                  </div>
                  <div role="group" aria-label="Selected projects" className="flex w-full shrink-0 flex-col gap-0.5 sm:w-[248px]">
                    {projects.map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProjectId(p.id)}
                        className="focus-ring group flex min-h-9 items-center gap-2 text-left hover:bg-ph/15"
                      >
                        <span className="shot-thumb hidden h-8 w-12 shrink-0 overflow-hidden border border-ph-faint bg-glass sm:block">
                          <img
                            src={asset(p.shot.src)}
                            alt=""
                            width={1248}
                            height={832}
                            loading="lazy"
                            decoding="async"
                            className="shot-thumb-img h-full w-full object-cover opacity-65 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100"
                          />
                        </span>
                        <span className="flex min-w-0 flex-1 items-end gap-2">
                          <span className="min-w-0">
                            {String(i + 1).padStart(2, '0')} {p.name}
                          </span>
                          <span className="leader" aria-hidden="true" />
                          <span className="shrink-0 text-ph-dim">{p.year}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-[clamp(175px,20vw,290px)] items-center justify-center">
                  <AsciiArt key={section.art} art={section.art} label={`Illustration: ${section.label.toLowerCase()}`} />
                </div>
              )}
              {section.caption.map((c) => (
                <p key={c} className="m-0 text-body">
                  {c}
                </p>
              ))}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 text-body text-ph-dim">
                <span>{entries.length} LINES IN THIS SESSION</span>
                <span className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => run('clear')}>
                    {prompt.clear}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setView('section')}>
                    {prompt.back} [ESC]
                  </Button>
                </span>
              </div>
              <div
                ref={logRef}
                role="log"
                aria-live="polite"
                aria-label="Session output"
                tabIndex={0}
                className="scroll-ph focus-ring mt-1 h-[clamp(240px,23.5vw,344px)] overflow-y-auto pr-2 text-body"
              >
                {entries.map((e) => (
                  <div key={e.id} className="row-in mb-3">
                    <p className="m-0">
                      {prompt.label} {'›'} {e.input}
                    </p>
                    <Output input={e.input} onOpenProject={setProjectId} />
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Right: the section index and the key legend. */}
        <aside aria-label="Sections" className="flex flex-col gap-2">
          <div>
            <h2 className="m-0 text-body font-normal">{menu.title(sections.length)}</h2>
            <DotRule className="mt-1" />
          </div>
          <div className="flex flex-col gap-0.5">
            {sections.map((s, i) => (
              <MenuItem
                key={s.id}
                index={i + 1}
                label={s.label}
                selected={i === index && view === 'section'}
                className="lg:min-h-[34px]"
                onClick={() => {
                  if (i === index && view === 'section') setSectionOpen(true)
                  setIndex(i)
                  setView('section')
                }}
              />
            ))}
          </div>
          <p className="m-0 text-body">
            {menu.keyboardReady}
            <br />
            {menu.keyboardHint}
          </p>
          <div className="flex flex-col items-start text-body">
            <LegendRow onClick={() => setSectionOpen(true)} label={menu.readSection} k="U" enter />
            <LegendRow onClick={() => term.openOverlay('shortcuts')} label={menu.allShortcuts} k="?" enter />
            <LegendRow
              onClick={term.cyclePhosphor}
              label={`${menu.colorLabel}: ${phosphors.find((p) => p.id === term.phosphor)?.label}`}
              k="C"
            />
            <LegendRow onClick={() => term.setFx(!term.fx)} label={`EFFECTS: ${term.fx ? 'ON' : 'OFF'}`} k="F" />
          </div>
        </aside>
      </div>

      {/* The prompt panel. */}
      <section aria-label="Prompt" className="rounded-tl-[18px] border-l-2 border-t-2 border-ph-faint pl-3 pt-2 sm:pl-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-6">
          <div className="min-w-0 flex-1 text-body">
            {prompt.intro.map((line) => (
              <Leader key={line}>{line}</Leader>
            ))}
          </div>
          <div className="grid shrink-0 grid-cols-2 bg-ph px-1 py-1 text-ph-ink shadow-glow-sm [text-shadow:none] md:flex md:w-[190px] md:flex-col">
            {prompt.actions.map((a) => (
              <button key={a.key} type="button" onClick={() => selectAction(a.key)} className={actionClass}>
                <span>{a.label}</span>
                <KeyCap k={a.key} />
              </button>
            ))}
            <a href={EMAIL} className={actionClass}>
              <span>
                {prompt.emailAction} <span aria-hidden="true">{'↗'}</span>
              </span>
            </a>
          </div>
        </div>
        <PromptInput
          ref={inputRef}
          className="mt-2"
          value={value}
          onChange={(v) => {
            setValue(v)
            if (error) setError(undefined)
          }}
          onSubmit={() => run(value)}
          onKeyDown={onPromptKey}
          error={error}
          ariaLabel={`${person.name} prompt`}
          label={prompt.label}
          placeholder={prompt.placeholder}
          send={prompt.send}
        />
      </section>

      <Modal
        open={sectionOpen || project !== undefined}
        onClose={closeModal}
        title={project ? `PROJECT ${String(projects.indexOf(project) + 1).padStart(2, '0')} / ${project.name}` : `${String(index + 1).padStart(2, '0')} / ${section.label}`}
        wide={!project}
        footer={
          project ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={() => setProjectId(null)}>
                CLOSE
              </Button>
              <div className="flex flex-wrap gap-2">
                <a href={project.code} target="_blank" rel="noreferrer" className={buttonClass('line', 'sm')}>
                  CODE <span aria-hidden="true">{'↗'}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a href={project.live} target="_blank" rel="noreferrer" className={buttonClass('fill', 'sm')}>
                  LIVE <span aria-hidden="true">{'↗'}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => setIndex((index - 1 + sections.length) % sections.length)}
                >
                  {'< PREV'}
                </Button>
                <Button size="sm" onClick={() => setIndex((index + 1) % sections.length)}>
                  {'NEXT >'}
                </Button>
              </div>
              <a href={EMAIL} className={buttonClass('fill', 'sm')}>
                EMAIL ME <span aria-hidden="true">{'↗'}</span>
              </a>
            </div>
          )
        }
      >
        {project ? <ProjectBody project={project} /> : <SectionBody index={index} onOpenProject={setProjectId} />}
      </Modal>
    </Frame>
  )
}

function LegendRow({ label, k, enter, onClick }: { label: string; k: string; enter?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="focus-ring flex min-h-10 items-center gap-2 px-1 text-left hover:bg-ph/15 lg:min-h-7">
      <span>{label}</span>
      <KeyCap k={k} />
      {enter && <span aria-hidden="true">{'↵'}</span>}
    </button>
  )
}

function SectionBody({ index, onOpenProject }: { index: number; onOpenProject: (id: string) => void }) {
  const s = sections[index]
  const number = String(index + 1).padStart(2, '0')
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="m-0 text-lead">{s.headline}</p>
        <p className="m-0 mt-1 text-body text-ph-dim">{`[ ${number} / ${s.route} ]`}</p>
      </div>

      {s.id === 'work' && (
        <div className="flex flex-col gap-2">
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpenProject(p.id)}
              className="focus-ring flex flex-col items-stretch gap-1 border-2 border-ph-faint px-3 py-2 text-left hover:border-ph hover:bg-ph/10"
            >
              <span className="flex items-end gap-2 text-lead">
                <span className="min-w-0">
                  {String(i + 1).padStart(2, '0')} {p.name}
                </span>
                <span className="leader" aria-hidden="true" />
                <span className="shrink-0 text-ph-dim">{p.year}</span>
              </span>
              <span className="text-body text-ph-dim normal-case">{p.blurb}</span>
              <span className="text-micro text-ph-dim">{p.stack.join(' / ')}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {s.detail.map((d) => (
          <p key={d} className="m-0 text-lead normal-case text-ph-dim">
            {d}
          </p>
        ))}
      </div>

      {s.id === 'about' && (
        <div className="flex flex-col">
          {facts.map((f) => (
            <Leader key={f.k} right={<span>{f.v}</span>}>
              {f.k}
            </Leader>
          ))}
        </div>
      )}

      {s.id === 'stack' && (
        <div className="flex flex-col gap-3">
          {stackGroups.map((g) => (
            <div key={g.label}>
              <p className="m-0 text-body text-ph-dim">{g.label}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {g.items.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {s.id === 'contact' && (
        <div className="flex flex-col gap-2">
          {links.map((l) => (
            <div key={l.label} className="flex flex-col gap-0.5 border-b-2 border-dotted border-ph-faint pb-2">
              <span className="text-micro text-ph-dim">{l.label}</span>
              <TextLink href={l.href} className="break-all text-lead">
                {l.value}
              </TextLink>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProjectBody({ project }: { project: Project }) {
  const number = String(projects.indexOf(project) + 1).padStart(2, '0')
  return (
    <div className="flex flex-col gap-4">
      <Shot
        src={project.shot.src}
        alt={project.shot.alt}
        label={`FIG. ${number} / ${project.name}`}
        note={project.shot.note}
        eager
      />
      <div>
        <p className="m-0 text-lead">{project.blurb}</p>
        <p className="m-0 mt-1 text-body text-ph-dim">
          {project.role} / {project.year}
        </p>
      </div>
      {project.detail.map((d) => (
        <p key={d} className="m-0 text-lead normal-case">
          {d}
        </p>
      ))}
      <div className="flex flex-wrap gap-1">
        {project.stack.map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>
    </div>
  )
}
