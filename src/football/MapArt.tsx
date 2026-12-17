import Image from 'next/image'
import data from './clubs.json'
import { Club, Country, colors, crest } from './game'
import { useMemo, useEffect, useRef } from 'react'
import type { Map as LiveMap } from 'maplibre-gl'
export const project = (club: Club) => ({ x: club.lon, y: -club.lat * 1.55 })
export type View = { x: number; y: number; scale: number }
export function fit(
  clubs: Club[],
  width: number,
  height: number,
  preview = false,
): View {
  const points = clubs
    .filter((c) => !preview || c.lat > 30 || Math.abs(c.lon) > 60)
    .map(project)
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys)
  const scale =
    Math.min(width / (right - left), height / (bottom - top)) *
    (preview ? 0.81 : 0.86)
  return { scale, x: (left + right) / 2, y: (top + bottom) / 2 }
}
// Separate neighbours in screen space, including clubs that share a stadium.
function spread(clubs: Club[], scale: number, gap: number, live?: LiveMap) {
  const points = clubs.map((club) => ({
    club,
    ...(live
      ? live.project([club.lon, club.lat])
      : { x: club.lon * scale, y: -club.lat * 1.55 * scale }),
  }))
  for (let pass = 0; pass < 24; pass++) {
    let crowded = false
    for (let i = 0; i < points.length; i++) {
      const a = points[i]
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j]
        if (Math.abs(b.x - a.x) > gap || Math.abs(b.y - a.y) > gap) continue
        const dx = b.x - a.x || 0.001,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy)
        if (d >= gap - 0.02) continue
        crowded = true
        const k = (gap - d) / d / 2
        a.x -= dx * k
        a.y -= dy * k
        b.x += dx * k
        b.y += dy * k
      }
    }
    if (!crowded) break
  }
  return points
}
export function MapArt({
  clubs,
  view,
  found = [],
  active,
  replay,
  finish,
  highlight,
  hover,
  hideLabels,
  preview = false,
  live,
}: {
  live?: LiveMap
  clubs: Club[]
  view: View
  found?: number[]
  active?: Map<number, number[]>
  replay?: (id: number) => void
  finish?: (id: number, token: number) => void
  highlight?: number
  hideLabels?: boolean
  hover?: (id?: number) => void
  preview?: boolean
}) {
  const { x, y, scale } = view
  const region =
    clubs[0].lon < -60 ? 'america' : clubs[0].lon > 60 ? 'asia' : 'europe'
  const west = region === 'america' ? -155 : region === 'asia' ? 55 : -30
  const europe = region === 'europe'
  const layer = useRef<HTMLDivElement>(null)
  const points = useMemo(
    () => spread(clubs, scale, preview ? 10 : 15),
    [clubs, scale, preview],
  )
  useEffect(() => {
    if (!live) return
    const pins = layer.current!.querySelectorAll<HTMLElement>('.pin')
    function place() {
      const positions = spread(clubs, 1, 15, live)
      pins.forEach((pin, i) => {
        pin.style.left = positions[i].x + 'px'
        pin.style.top = positions[i].y + 'px'
      })
    }
    place()
    live.on('move', place)
    live.on('resize', place)
    return () => {
      live.off('move', place)
      live.off('resize', place)
    }
  }, [live, clubs])
  return (
    <div
      ref={layer}
      className="world"
      style={live ? { left: 0, top: 0 } : { left: '50%', top: '50%' }}
    >
      {!live && (
        <div
          className="terrain"
          style={{
            backgroundImage: 'url(/' + region + '.svg)',
            left: (west - x) * scale,
            top: ((europe ? -108.5 : -116.25) - y) * scale,
            width: (europe ? 80 : 120) * scale,
            height: (europe ? 80.6 : 116.25) * scale,
          }}
        />
      )}
      {points.map(({ x: px, y: py, club: c }) => {
        const tokens = active?.get(c.id)
        const done = found.includes(c.id),
          selected = highlight === c.id
        return (
          <div
            key={c.id}
            className={
              'pin ' + (done ? 'done ' : '') + (selected ? 'selected' : '')
            }
            style={{
              left: live ? undefined : px - x * scale,
              top: live ? undefined : py - y * scale,
              color: colors[c.league],
              zIndex: tokens?.length ? 5 : selected ? 4 : done ? 2 : 1,
            }}
            role={done ? 'button' : undefined}
            tabIndex={done ? 0 : undefined}
            aria-label={done ? 'Replay ' + c.name + ' crest' : undefined}
            onPointerDown={done ? (e) => e.stopPropagation() : undefined}
            onClick={done ? () => replay?.(c.id) : undefined}
            onKeyDown={
              done
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      replay?.(c.id)
                    }
                  }
                : undefined
            }
            onMouseEnter={() => done && hover?.(c.id)}
            onMouseLeave={() => hover?.()}
          >
            {done && !hideLabels && <span className="pinLabel">{c.name}</span>}
            {tokens?.map((token) => (
              <div
                key={token}
                className="spirit"
                style={
                  {
                    // Evenly spread rapid clicks without changing in-flight paths.
                    '--drift':
                      Math.round((((token * 0.618034) % 1) - 0.5) * 116) + 'px',
                  } as React.CSSProperties
                }
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) finish?.(c.id, token)
                }}
              >
                <Image
                  unoptimized
                  loading="eager"
                  width={128}
                  height={128}
                  src={crest(c.id)}
                  alt=""
                />
                <i />
                <i />
                <i />
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
export function Preview({ country }: { country: Country }) {
  return (
    <svg className="preview" viewBox="0 0 300 300" aria-hidden>
      <foreignObject width="300" height="300">
        <div className="atlas">
          <MapArt
            clubs={data[country].clubs}
            view={fit(data[country].clubs, 300, 300, true)}
            preview
          />
        </div>
      </foreignObject>
    </svg>
  )
}
