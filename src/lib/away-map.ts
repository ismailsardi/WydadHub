import "server-only";
import { geoMercator, geoPath } from "d3-geo";
import type { GeometryCollection, Topology } from "topojson-specification";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { CASABLANCA, type Destination } from "./continental";

export interface MapPin extends Destination {
  x: number;
  y: number;
  arc: string;
}

export interface AwayMapGeometry {
  width: number;
  height: number;
  land: string[];
  home: { x: number; y: number };
  pins: MapPin[];
}

const WIDTH = 800;
// Africa plus the Gulf, so the 1993 trip to Tehran fits on the same map.
const EXTENT = { type: "MultiPoint" as const, coordinates: [[-19, 38.5], [54, 38.5], [-19, -36], [54, -36]] };

const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const countries = feature(topo, topo.objects.countries).features;

/**
 * Projects country outlines and away destinations to SVG coordinates at build time,
 * so the browser only receives finished paths (no tiles, no map library, no API key).
 */
export function awayMapGeometry(destinations: Destination[]): AwayMapGeometry {
  const projection = geoMercator().fitWidth(WIDTH, EXTENT);
  const [[, y0], [, y1]] = geoPath(projection).bounds(EXTENT);
  const height = Math.round(y1 - y0);
  projection.clipExtent([
    [0, 0],
    [WIDTH, height],
  ]);
  const path = geoPath(projection).digits(1);
  const land = countries.map((f) => path(f)).filter((d): d is string => !!d && d.length > 0);

  const [hx, hy] = projection([CASABLANCA.lng, CASABLANCA.lat])!;
  const pins = destinations.map((d) => {
    const [x, y] = projection([d.lng, d.lat])!;
    return { ...d, x, y, arc: arcPath(hx, hy, x, y) };
  });
  return { width: WIDTH, height, land, home: { x: hx, y: hy }, pins };
}

/** A gentle curve from Casablanca to the destination, bowed to the right of travel. */
function arcPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const bow = Math.min(0.22 * dist, 90);
  const mx = (x1 + x2) / 2 - (dy / (dist || 1)) * bow;
  const my = (y1 + y2) / 2 + (dx / (dist || 1)) * bow;
  const r = (n: number) => n.toFixed(1);
  return `M${r(x1)},${r(y1)} Q${r(mx)},${r(my)} ${r(x2)},${r(y2)}`;
}
