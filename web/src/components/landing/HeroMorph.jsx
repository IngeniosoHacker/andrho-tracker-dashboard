import { createRef, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Hero from '../sections/Hero.jsx'
import ScrambleLogo from '../ui/ScrambleLogo.jsx'
import { MORPH_LENGTH, NAV_LINKS } from '../../lib/landing.js'
import { easeInOutCubic, easeOutBack, lerp, seg } from '../../lib/motion.js'

// The hero that folds into the navbar (desktop). It stays pinned for the
// first MORPH_LENGTH viewport-heights of scroll while its title flies into
// the bar as the wordmark and its bold words fly into the links (each word
// turns into its link's label as it lands); then the page scrolls on. The
// content after it starts rising from the bottom during the fold, so there
// is no empty screen in between (Home.jsx pulls it up by MORPH_LENGTH).
const FLYING = NAV_LINKS.filter((l) => l.hero)

export default function HeroMorph({ morph, stageRef, navRefs }) {
  const stickyRef = useRef(null)
  const titleRef = useRef(null)
  const [wordRefs] = useState(() => Object.fromEntries(FLYING.map((l) => [l.hero.id, createRef()])))
  const [geo, setGeo] = useState(null)

  // Where each flying element starts (its place in the hero, in sticky
  // coordinates) and lands (its twin in the navbar, in viewport ones).
  useLayoutEffect(() => {
    function measure() {
      const sticky = stickyRef.current
      const title = titleRef.current
      const wordmark = navRefs.wordmark.current
      const logo = navRefs.logo.current
      if (!sticky || !title || !wordmark || !logo) return
      const stickyTop = sticky.getBoundingClientRect().top
      const box = (el, offsetY = 0) => {
        const r = el.getBoundingClientRect()
        return { left: r.left, w: r.width, cx: r.left + r.width / 2, cy: r.top + r.height / 2 - offsetY }
      }
      const fontSize = (el) => parseFloat(getComputedStyle(el).fontSize)
      setGeo({
        vw: window.innerWidth,
        title: { from: box(title, stickyTop), to: box(wordmark), logoLeft: box(logo).left, scale: fontSize(wordmark) / fontSize(title) },
        words: FLYING.map((l) => {
          const source = wordRefs[l.hero.id].current
          const target = navRefs.links[l.id].current
          return {
            id: l.id,
            word: l.hero.word,
            from: box(source, stickyTop),
            to: box(target),
            fontSize: fontSize(source),
            scale: fontSize(target) / fontSize(source),
          }
        }),
      })
    }
    measure()
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener('resize', measure)
  }, [navRefs, wordRefs])

  const morphing = geo && morph > 0.001 && morph < 1

  return (
    <div ref={stageRef} id="top" className="relative z-10" style={{ height: `calc(${MORPH_LENGTH} * 100vh + 100svh)` }}>
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <Hero morph={morph} titleRef={titleRef} wordRefs={wordRefs} />
      </div>
      {morphing && createPortal(<FlyingLayer morph={morph} geo={geo} />, document.body)}
    </div>
  )
}

// Copies of the hero title and bold words that travel into the navbar,
// fixed above the header so they're drawn on top of the forming bar.
function FlyingLayer({ morph: t, geo }) {
  const { title } = geo
  // Title: shrink while rising to the center of the bar, slide left until
  // it bumps the edge, then the logo pops in and nudges it into place.
  const toCenter = easeInOutCubic(seg(t, 0.1, 0.5))
  const toLeft = easeInOutCubic(seg(t, 0.5, 0.78))
  const settle = seg(t, 0.78, 0.92)
  const centerX = geo.vw / 2
  const bumpX = title.logoLeft + title.to.w / 2
  let x = lerp(title.from.cx, centerX, toCenter)
  if (toLeft > 0) x = lerp(centerX, bumpX, toLeft)
  if (settle > 0) x = lerp(bumpX, title.to.cx, easeOutBack(settle))
  const y = lerp(title.from.cy, title.to.cy, toCenter)
  const scale = Math.exp(lerp(0, Math.log(title.scale), toCenter))
  const ink = '#0b1020'

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <span
        className="absolute left-0 top-0 whitespace-nowrap font-display text-6xl font-bold leading-none tracking-tight sm:text-8xl lg:text-9xl"
        style={{ color: ink, transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})` }}
      >
        <ScrambleLogo paused />
      </span>

      {geo.words.map((word, i) => {
        const p = easeInOutCubic(seg(t, 0.36 + i * 0.07, 0.84 + i * 0.07))
        const wx = lerp(word.from.cx, word.to.cx, p)
        // A gentle arc instead of a straight line.
        const wy = lerp(word.from.cy, word.to.cy, p) - Math.sin(Math.PI * p) * 36
        const ws = Math.exp(lerp(0, Math.log(word.scale), p))
        // The word fades out as it lands, while the link's label fades in.
        const fade = 1 - seg(p, 0.75, 1)
        return (
          <span
            key={word.id}
            className="absolute left-0 top-0 whitespace-nowrap font-semibold leading-normal"
            style={{
              fontSize: `${word.fontSize}px`,
              color: ink,
              opacity: lerp(1, 0.7, p) * fade,
              transform: `translate(${wx}px, ${wy}px) translate(-50%, -50%) scale(${ws})`,
            }}
          >
            {word.word}
          </span>
        )
      })}
    </div>
  )
}
