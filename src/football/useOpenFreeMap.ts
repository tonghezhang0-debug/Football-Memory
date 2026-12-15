import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Club } from './game'

const style = 'https://tiles.openfreemap.org/styles/positron'

export function fitClubs(
  map: maplibregl.Map,
  clubs: Club[],
  duration = 0,
  resizing = false,
) {
  const bounds = new maplibregl.LngLatBounds()
  for (const { lon, lat } of clubs) bounds.extend([lon, lat])
  const { clientWidth: w, clientHeight: h } = map.getContainer()
  if (!w || !h) return
  const edge = Math.min(46, w * 0.1, h * 0.12)
  const camera = map.cameraForBounds(bounds, {
    padding: {
      top: Math.min(210, h * 0.3),
      bottom: edge,
      left: edge,
      right: edge,
    },
  })
  if (camera?.zoom == null) return
  const atOverview = map.getZoom() <= map.getMinZoom() + 0.001
  map.setMinZoom(camera.zoom)
  if (!resizing || atOverview) map.easeTo({ ...camera, duration })
}

export function useOpenFreeMap(clubs: Club[]) {
  const container = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<maplibregl.Map>()
  useEffect(() => {
    const el = container.current!
    let instance: maplibregl.Map
    try {
      instance = new maplibregl.Map({
        container: el,
        style,
        renderWorldCopies: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        maxZoom: 18,
      })
    } catch {
      // Retain the local map on devices without WebGL.
      return
    }
    // Keep the roads and boundaries, but leave the names for the player.
    instance.once('style.load', () => {
      for (const layer of instance.getStyle().layers) {
        if (layer.type === 'symbol') {
          instance.setLayoutProperty(layer.id, 'visibility', 'none')
        }
      }
    })
    instance.touchZoomRotate.disableRotation()
    fitClubs(instance, clubs)
    const observer = new ResizeObserver(() => {
      instance.resize()
      fitClubs(instance, clubs, 0, true)
    })
    observer.observe(el)
    instance.once('load', () => {
      setMap(instance)
    })
    return () => {
      observer.disconnect()
      instance.remove()
    }
  }, [clubs])
  return { container, map }
}
