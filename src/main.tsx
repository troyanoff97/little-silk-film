import { useRef, useState, type MouseEvent } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import '@fontsource/cormorant-garamond/cyrillic-500.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/inter/cyrillic-400.css'
import '@fontsource/inter/latin-400.css'
import { Art, pearlX } from './Art'
import { Score, pearlTimes, yearTimes } from './score'
import './style.css'

gsap.registerPlugin(useGSAP)
type Phase = 'cover' | 'film' | 'letter' | 'secret'
const base = import.meta.env.BASE_URL

function App() {
  const root = useRef<HTMLElement>(null)
  const phase = useRef<Phase>('cover')
  const score = useRef<Score | null>(null)
  const timeline = useRef<gsap.core.Timeline>(null)
  const [view, setView] = useState<Phase>('cover')
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [reduced, setReduced] = useState(false)
  const final = view === 'letter' || view === 'secret'

  function show(next: Phase) {
    phase.current = next
    setView(next)
  }

  const { contextSafe } = useGSAP(() => {
    const sync = (_time: number, delta: number) => {
      const film = timeline.current
      const audio = score.current
      if (document.hidden || !film || phase.current !== 'film') return
      const position = audio?.context.state === 'running' ? audio.elapsed() : film.time() + delta / 1000
      film.time(Math.min(film.duration(), Math.max(film.time(), position)))
    }
    const visibility = () => {
      const audio = score.current
      if (audio) void (document.hidden ? audio.context.suspend() : audio.context.resume()).catch(() => {})
    }
    gsap.ticker.add(sync)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      gsap.ticker.remove(sync)
      document.removeEventListener('visibilitychange', visibility)
      score.current?.close()
    }
  }, { scope: root })

  function stopAudio() {
    score.current?.close()
    score.current = null
  }

  function finish() {
    show('letter')
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.letter time')?.focus({ preventScroll: true }))
  }

  const start = contextSafe((event: MouseEvent<HTMLButtonElement>) => {
    if (phase.current === 'film') return
    const stage = root.current!
    const select = gsap.utils.selector(stage)
    const button = event.currentTarget.getBoundingClientRect()
    const x = event.detail ? event.clientX : button.left + button.width / 2
    const y = event.detail ? event.clientY : button.top + button.height / 2
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    setReduced(quiet)
    setAudioError(false)
    timeline.current?.revert()
    stopAudio()
    window.scrollTo(0, 0)
    if (quiet) { finish(); return }

    show('film')
    try {
      const audio = new Score(muted)
      score.current = audio
      void audio.context.resume().then(() => {
        if (score.current === audio && (timeline.current?.time() ?? 0) > 0.35 && audio.elapsed() < 0.15) {
          stopAudio()
          setAudioError(true)
        }
      }).catch(() => {
        if (score.current === audio) { stopAudio(); setAudioError(true) }
      })
    } catch { setAudioError(true) }

    const track = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' }, onComplete: finish })
    timeline.current = track
    const shape = (name: string) => stage.querySelector<SVGPathElement>(name)!
    const prepare = (path: SVGPathElement) => {
      const length = path.getTotalLength()
      track.set(path, { strokeDasharray: length, strokeDashoffset: length }, 0)
      return length
    }
    const ink = (path: SVGPathElement, time: number, duration: number, position = [0, 0], lit = false) => {
      const length = prepare(path)
      track.to(path, { strokeDashoffset: 0, duration, ease: 'sine.inOut' }, time)
      if (lit) {
        const progress = { distance: 0 }
        track.set('.spark', { opacity: 1 }, time)
        track.to(progress, { distance: length, duration, ease: 'sine.inOut', onUpdate() {
          const point = path.getPointAtLength(progress.distance)
          gsap.set(select('.spark'), { x: point.x + position[0], y: point.y + position[1] })
        } }, time)
        track.set('.spark', { opacity: 0 }, time + duration)
      }
    }

    track.addLabel('touch', 0).addLabel('dress', 2).addLabel('hem', 6).addLabel('match', 8.17)
      .addLabel('year', 11).addLabel('turn', 14).addLabel('letter', 17)
    track.set('.touch-light', { left: x, top: y }, 'touch')
      .set('.silk', { transformOrigin: `${x}px ${y}px` }, 'touch')
      .fromTo('.silk', { scale: 0.988 }, { scale: 1.025, duration: .65 }, 'touch')
      .fromTo('.touch-light', { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .34 }, 'touch')
      .to('.touch-light', { opacity: 0, scale: 2.5, x: 70, y: -100, duration: 1.05 }, .34)
      .to('.cover', { opacity: 0, y: -19, duration: 1.18 }, .22)
      .to('.silk', { filter: 'brightness(.52)', duration: 1.35 }, .51)
      .fromTo('.camera', { scale: 1.9, y: 40 }, { scale: 1, y: 0, duration: 2.7 }, .5)
      .fromTo('.dress-fabric', { opacity: 0 }, { opacity: 1, duration: 1.75 }, 2.42)
      .to('.dress-sway', { rotation: 3, transformOrigin: '50% 8%', duration: .72 }, 4.25)
      .to('.dress-sway', { rotation: -1, duration: .74 }, 4.97)
      .to('.dress-sway', { rotation: 0, duration: .32 }, 5.71)
      .fromTo('.hem-extras', { opacity: 0 }, { opacity: 1, duration: .4 }, 5.92)
      .set('.match', { opacity: 1 }, 5.92)
      .to('.dress-sway', { scale: 1.88, y: -64, opacity: 0, duration: 1.48 }, 'hem')
      .to('.hem-extras', { y: -70, opacity: 0, duration: 1.32 }, 6.5)
      .set('.date', { opacity: 1 }, 6.85)
      .to('.match', { x: 123, y: 230, duration: 1.25 }, 'match')
      .to('.digit-0, .digit-1', { opacity: 0, duration: .38 }, 8.52)
      .to('.match-zoom', { scale: 13.7, svgOrigin: '0 0', duration: .62, ease: 'power3.in' }, 'match')
      .to('.match-zoom', { scale: 1, duration: 1.18, ease: 'power3.out' }, 8.79)
      .to('.digit-0, .digit-1', { opacity: 1, duration: .49 }, 9.34)
      .set('.match', { opacity: 0 }, 9.97)
      .set('.zero-in-date', { opacity: 1 }, 9.97)
      .to('.silk', { filter: 'brightness(.82)', duration: 3.8 }, 13.7)
    ink(shape('.loose'), .32, 1.85, [0, 0], true)
    track.to('.loose', { opacity: 0, duration: .8 }, 2.05)
    ink(shape('.dress-outline'), 1.85, 2.7)
    const pens = stage.querySelectorAll<SVGPathElement>('.pen')
    const when = [6.88, 7.51, 0, 10.03, ...yearTimes]
    const xs = [36, 76, 123, 160, 208, 246, 283, 323]
    pens.forEach((path, i) => {
      if (i === 2) { track.set('.zero-in-date', { opacity: 0 }, 0); return }
      track.set(`.digit-${i}`, { opacity: 1 }, when[i])
      ink(path, when[i], i < 2 ? .6 : .54, [xs[i], 230], true)
    })
    track.to('.digit-group', { rotationY: -27, skewY: 4, scaleX: .93, stagger: .19, duration: .54 }, 14)
      .to('.digit-group', { rotationY: 0, skewY: 0, scaleX: 1, stagger: .16, duration: .65 }, 14.54)
      .fromTo('.glint', { opacity: 0, xPercent: -80 }, { opacity: .8, xPercent: 15, duration: .53 }, 14.12)
      .to('.glint', { opacity: 0, xPercent: 80, duration: .7 }, 14.65)
    pearlTimes.forEach((time, i) => {
      const pearl = `.pearl-${i}`
      track.fromTo(pearl, { y: -150, opacity: 0 }, { y: -140, opacity: 1, duration: .17 }, time - .69)
        .to(pearl, { y: 0, duration: .52, ease: 'power2.in' }, time - .52)
        .to(pearl, { y: -6, duration: .12, ease: 'power2.out' }, time)
        .to(pearl, { y: 0, duration: .19, ease: 'bounce.out' }, time + .12)
    })
    track.to('.quip', { opacity: 1, y: 0, duration: .32 }, 'letter')
      .to('.quip', { opacity: 0, y: -8, duration: .38 }, 18.97)
      .to('.visual', { '--lift': 1, duration: .85 }, 19.2)
      .to('.letter', { opacity: 1, y: 0, duration: .49 }, 19.78)
  })

  function skip() {
    setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches)
    stopAudio()
    timeline.current?.progress(1)
    finish()
  }

  function toggleSound() {
    const next = !muted
    setMuted(next)
    score.current?.mute(next)
  }

  return <main ref={root} className={`site ${view} ${reduced ? 'reduced' : ''}`}>
    <div className="silk" aria-hidden="true"/>
    <div className="touch-light" aria-hidden="true"/>
    <div className="frame" aria-hidden="true"/>
    <header className="controls">
      <div className="monogram" aria-hidden="true"><span/>Для Юли</div>
      <motion.button type="button" className="sound" onClick={toggleSound} whileTap={{ scale: .94 }}
        aria-label="Звук" aria-pressed={!muted && !audioError}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M4 10h4l5-4v12l-5-4H4z"/>{muted || audioError ? <path d="m16 10 4 4m0-4-4 4"/> : <path d="M16 9q3 3 0 6m2-8q5 5 0 10"/>}
        </svg><span>{muted ? 'Без звука' : audioError ? 'Нет звука' : 'Звук'}</span>
      </motion.button>
    </header>
    <section className="cover" inert={view !== 'cover'} aria-label="Обложка">
      <div className="cover-copy">
        <svg className="ornament" width="96" height="30" viewBox="0 0 96 30" aria-hidden="true">
          <path d="M1 15h26c15 0 15-13 22-13 9 0 10 26 0 26-7 0-7-13 9-13h37" fill="none" stroke="currentColor" strokeWidth=".8"/>
          <circle cx="48" cy="15" r="2" fill="currentColor"/>
        </svg>
        <h1>Юленька,<br/><em>солнышко.</em></h1>
        <p>У меня кое-что для тебя</p>
      </div>
      <div className="cover-action">
        <motion.button type="button" className="start" whileTap={{ scale: .975 }} onClick={start}>
          <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 2.6v10.8L13 8z"/></svg>
          Сделай тык сюда, писька
        </motion.button>
      </div>
      <svg className="corner-thread" viewBox="0 0 158 130" aria-hidden="true">
        <path d="M-6 139 C35 104 17 79 47 74 C74 69 98 105 111 84 C121 68 81 54 84 74 C88 90 135 76 149 46" fill="none" stroke="currentColor" strokeWidth=".8"/>
      </svg>
    </section>
    <div className="visual">
      <div className="camera"><Art/><div className="glint"/></div>
      {final && <button type="button" className="secret-button" style={{ '--pearl-x': `${pearlX[1] / 390 * 100}%` } as React.CSSProperties}
        aria-label="Последняя жемчужина" aria-expanded={view === 'secret'} aria-controls="postscript"
        onClick={() => show(view === 'secret' ? 'letter' : 'secret')}/>}
    </div>
    <p className="quip" aria-hidden={view !== 'film'}>Да, солнышко, я мог просто написать дату.<br/>Но ты уже нажала</p>
    <article className="letter" inert={!final} aria-label="Письмо">
      <time className="sr-only" dateTime="2027-07-27" tabIndex={-1}>27 июля 2027 года</time>
      <div className="letter-rule" aria-hidden="true"/>
      <p>Юленька, надень своё любимое платье.<br/>Я хочу сводить тебя в одно место.</p>
      <p>А если нас с тобой вдруг начнут поздравлять, не обращай внимания.<br/>Смотри на меня. Я тоже сделаю вид, что впервые слышу.</p>
      <p className="signature">Обнимаю, солнышко.<br/><span>Твой <em>Даня</em></span></p>
      <div id="postscript"><AnimatePresence initial={false}>
        {view === 'secret' && <motion.p className="postscript" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: reduced ? 0 : .28 }}>
          Адрес? Хорошая попытка, пуся
        </motion.p>}
      </AnimatePresence></div>
      <motion.button type="button" className="replay" whileTap={{ scale: .97 }} onClick={start}>Ещё раз</motion.button>
    </article>
    {!final && <button type="button" className="skip" onClick={skip}>Сразу к письму</button>}
    <link rel="preload" as="image" href={`${base}silk.webp`}/>
  </main>
}

createRoot(document.getElementById('root')!).render(<App />)
