'use client'
import {
  forwardRef,
  useImperativeHandle,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocalStorageValue } from '@react-hookz/web'
import GamePage from '@/components/GamePage'
import Provider from '@/lib/configContext'
import type { Config, DataFeatureCollection } from '@/lib/types'
import {
  Club,
  Country,
  answers,
  colors,
  crest,
  normalize,
  saveKey,
} from './game'
import data from './clubs.json'
import { MapArt, View, fit, project } from './MapArt'
import { fitClubs, useOpenFreeMap } from './useOpenFreeMap'
import './football.css'

type MapHandle = { locate: (id: number, guess: boolean) => void }
type MapProps = {
  clubs: Club[]
  found: number[]
  hoveredId: number | null
  setHoveredId: (id: number | null) => void
  hideLabels: boolean
}

export default function GameBoard({ country }: { country: Country }) {
  const { value: proOnly, set: setProOnly } = useLocalStorageValue<boolean>(
    'football:spain:pro-only',
    { defaultValue: false, initializeWithValue: false },
  )
  const renderer = useRef<MapHandle>(null)
  const { config, fc, custom } = useMemo(() => {
    const roster = data[country]
    const { name } = roster
    const limited = country === 'spain' && proOnly
    const clubs: Club[] = limited
      ? roster.clubs.filter((c) => c.league < 2)
      : roster.clubs
    const leagues = limited ? roster.leagues.slice(0, 2) : roster.leagues
    const matches = answers(clubs)
    const config: Config = {
      LOCALE: 'football',
      CITY_NAME: saveKey(country),
      STORAGE_KEY: saveKey(country),
      MAP_CONFIG: { container: 'map' },
      STRIPE_LINK: '',
      BEG_THRESHOLD: 1,
      METADATA: {
        title: 'Football Memory · ' + name,
        description:
          'Name all ' +
          clubs.length +
          ' clubs in ' +
          name +
          '’s ' +
          leagues.length +
          ' featured leagues for 2026–27. Progress is saved on this device.',
      },
      LINES: Object.fromEntries(
        leagues.map((league, i) => [
          'football' + (i + 1),
          {
            name: league,
            icon: `/leagues/${country}-${i + 1}.png`,
            order: i,
            color: colors[i],
            backgroundColor: colors[i],
            textColor: '#fff',
          },
        ]),
      ),
    }
    const fc: DataFeatureCollection = {
      type: 'FeatureCollection',
      features: clubs.map((c) => ({
        id: c.id,
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [c.lon, c.lat] },
        properties: {
          id: c.id,
          name: c.name,
          line: 'football' + (c.league + 1),
          icon: crest(c.id),
        },
      })),
    }
    const custom = {
      tierOption:
        country === 'spain'
          ? {
              label: limited
                ? 'Include Primera Federación'
                : 'Professional tiers only',
              toggle: () => setProOnly(!limited),
            }
          : undefined,
      renderMap: (props: Omit<MapProps, 'clubs'>) => (
        <FootballMap
          key={leagues.length}
          ref={renderer}
          clubs={clubs}
          {...props}
        />
      ),
      resolve: (text: string) => matches.get(normalize(text))?.id,
      locate: (id: number, guess: boolean) =>
        renderer.current?.locate(id, guess),
    }
    return { config, fc, custom }
  }, [country, proOnly, setProOnly])
  return (
    <Provider value={config}>
      <GamePage fc={fc} custom={custom} />
    </Provider>
  )
}

const FootballMap = forwardRef<MapHandle, MapProps>(function FootballMap(
  { clubs, found, hoveredId, setHoveredId, hideLabels },
  ref,
) {
  const { container, map: live } = useOpenFreeMap(clubs)
  const [active, setActive] = useState<number[]>([])
  const [view, setView] = useState<View>()
  const map = useRef<HTMLDivElement>(null)

  const drag = useRef<{ x: number; y: number }>()
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])
  function overview() {
    const el = map.current!
    const reserve = el.clientWidth < 650 ? 165 : 190
    const height = Math.max(130, el.clientHeight - reserve)
    const v = fit(clubs, el.clientWidth, height)
    return { ...v, y: v.y - reserve / 2 / v.scale }
  }
  function zoom(factor: number, x = 0, y = 0) {
    if (live) {
      live.zoomTo(live.getZoom() + Math.log2(factor), { duration: 250 })
      return
    }
    const base = overview()
    setView((old) => {
      const v = old || base
      const scale = Math.max(
        base.scale,
        Math.min(base.scale * 60, v.scale * factor),
      )
      return {
        x: v.x + x * (1 / v.scale - 1 / scale),
        y: v.y + y * (1 / v.scale - 1 / scale),
        scale,
      }
    })
  }
  useEffect(() => {
    if (live) return
    const el = map.current!
    const observer = new ResizeObserver(() => setView(overview()))
    observer.observe(el)
    function wheel(e: WheelEvent) {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      zoom(
        Math.exp(-e.deltaY * 0.0015),
        e.clientX - rect.left - rect.width / 2,
        e.clientY - rect.top - rect.height / 2,
      )
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      observer.disconnect()
      el.removeEventListener('wheel', wheel)
    }
    // The board is remounted when the country changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clubs, live])
  function locate(c: Club, focus = false) {
    if (live) {
      const { clientWidth: w, clientHeight: h } = live.getContainer()
      const center: [number, number] = [c.lon, c.lat]
      const { x, y } = live.project(center)
      if (
        focus ||
        x < 55 ||
        x > w - 55 ||
        y < Math.min(350, h * 0.65) ||
        y > h - 45
      ) {
        live.easeTo({
          center,
          offset: [0, Math.min(h * 0.2, 115)],
          zoom: focus ? Math.max(live.getZoom(), 13) : live.getZoom(),
          duration: 300,
        })
      }
      return
    }
    const point = project(c),
      el = map.current!,
      base = overview()
    const current = view || base
    const scale = focus
      ? Math.max(current.scale, base.scale * 4)
      : current.scale
    const x = (point.x - current.x) * scale + el.clientWidth / 2,
      y = (point.y - current.y) * scale + el.clientHeight / 2
    if (
      focus ||
      x < 55 ||
      x > el.clientWidth - 55 ||
      y < Math.min(330, el.clientHeight * 0.65) ||
      y > el.clientHeight - 45
    ) {
      setView({
        ...point,
        y: point.y - Math.min(125, el.clientHeight * 0.22) / scale,
        scale,
      })
    }
  }

  useImperativeHandle(ref, () => ({
    locate(id, guess) {
      const c = clubs.find((club) => club.id === id)
      if (!c) return
      locate(c, !guess)
      setHoveredId(id)
      if (!guess) return
      setActive((ids) => [...ids, id])
      const timer = window.setTimeout(() => {
        setActive((ids) => ids.filter((v) => v !== id))
        timers.current.delete(timer)
      }, 2200)
      timers.current.add(timer)
    },
  }))
  return (
    <>
      <div
        ref={container}
        className="liveMap"
        style={{ visibility: live ? 'visible' : 'hidden' }}
      />
      <div
        ref={map}
        className={live ? 'atlas liveOverlay' : 'atlas'}
        onPointerDown={(e) => {
          if (live) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY }
        }}
        onLostPointerCapture={() => (drag.current = undefined)}
        onPointerMove={(e) => {
          if (!drag.current || !view) return
          const dx = e.clientX - drag.current.x,
            dy = e.clientY - drag.current.y
          drag.current = { x: e.clientX, y: e.clientY }
          setView({
            ...view,
            x: view.x - dx / view.scale,
            y: view.y - dy / view.scale,
          })
        }}
      >
        {view && (
          <MapArt
            clubs={clubs}
            live={live}
            view={view}
            found={found}
            active={active}
            hideLabels={hideLabels}
            highlight={hoveredId ?? undefined}
            hover={(id) => setHoveredId(id ?? null)}
          />
        )}
      </div>
      <div className="zoom">
        <button aria-label="Zoom in" onClick={() => zoom(1.6)}>
          +
        </button>
        <button aria-label="Zoom out" onClick={() => zoom(1 / 1.6)}>
          −
        </button>
        <button
          aria-label="Fit all clubs"
          title="Fit all clubs"
          onClick={() =>
            live ? fitClubs(live, clubs, 350) : setView(overview())
          }
        >
          ⛶
        </button>
      </div>
      {!live && (
        <a className="credit" href="https://www.naturalearthdata.com/">
          Natural Earth
        </a>
      )}
    </>
  )
})
