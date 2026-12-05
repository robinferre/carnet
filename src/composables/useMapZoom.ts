import type { Selection } from 'd3-selection'
import { zoom, zoomIdentity, type D3ZoomEvent } from 'd3-zoom'
import 'd3-transition' // adds .transition() to selections (animated zoom)

const MAX_ZOOM = 8
const ZOOM_STEP = 1.8

type SvgSelection = Selection<SVGSVGElement, unknown, null, undefined>
type LayerSelection = Selection<SVGGElement, unknown, null, undefined>

export interface MapZoomControls {
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
}

/** Attaches zoom (wheel, pinch, double click/tap, drag) to the map, on every screen size. */
export function attachMapZoom(svg: SvgSelection, layer: LayerSelection, width: number, height: number): MapZoomControls {
  const behavior = zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, MAX_ZOOM])
    .translateExtent([
      [0, 0],
      [width, height],
    ])
    .on('zoom', (event: D3ZoomEvent<SVGSVGElement, unknown>) => {
      layer.attr('transform', event.transform.toString())
    })

  svg.call(behavior)

  return {
    zoomIn: () => svg.transition().duration(350).call(behavior.scaleBy, ZOOM_STEP),
    zoomOut: () => svg.transition().duration(350).call(behavior.scaleBy, 1 / ZOOM_STEP),
    reset: () => svg.transition().duration(450).call(behavior.transform, zoomIdentity),
  }
}
