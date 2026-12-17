import { US_STATES } from "./us-states";

/*
 * Albers USA, the same projection the state outlines in us-states.ts were drawn with
 * (d3.geoAlbersUsa().scale(1300).translate([487.5, 305])): the lower 48, with Alaska and Hawaii inset
 * bottom left. Written out here so the page needs no map library; checked against d3 to the hundredth of a pixel.
 */

const RAD = Math.PI / 180;
const K = 1300;
const X = 487.5;
const Y = 305;

/** Conic equal-area projection, centered and scaled the way d3 does it. */
function conic(parallels: [number, number], rotate: number, center: [number, number], k: number, tx: number, ty: number) {
  const sy0 = Math.sin(parallels[0] * RAD);
  const n = (sy0 + Math.sin(parallels[1] * RAD)) / 2;
  const c = 1 + sy0 * (2 * n - sy0);
  const r0 = Math.sqrt(c) / n;
  const raw = (lam: number, phi: number): [number, number] => {
    const r = Math.sqrt(c - 2 * n * Math.sin(phi)) / n;
    return [r * Math.sin(lam * n), r0 - r * Math.cos(lam * n)];
  };
  const [cx, cy] = raw(center[0] * RAD, center[1] * RAD);
  return (lng: number, lat: number) => {
    const l = (lng + rotate) * RAD;
    const [x, y] = raw(Math.atan2(Math.sin(l), Math.cos(l)), lat * RAD);
    return { x: tx + k * (x - cx), y: ty - k * (y - cy) };
  };
}

const lower48 = conic([29.5, 45.5], 96, [-0.6, 38.7], K, X, Y);
const alaska = conic([55, 65], 154, [-2, 58.5], 0.35 * K, X - 0.307 * K, Y + 0.201 * K);
const hawaii = conic([8, 18], 157, [-3, 19.9], K, X - 0.205 * K, Y + 0.212 * K);

/** Map position, in the 975 x 610 viewBox, of a point in the US. */
export const projectUs = (lat: number, lng: number) =>
  lat > 50 ? alaska(lng, lat) : lng < -150 ? hawaii(lng, lat) : lower48(lng, lat);

/** "27.9506, -82.4572", as Google Maps copies it. Anything else is null. */
export function parsePin(pin: string | null | undefined): { lat: number; lng: number } | null {
  const m = pin?.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export const stateByCode = (code: string) => US_STATES.find((s) => s.code === code.toUpperCase());

/** Where an area's dot goes: its map pin, or the middle of its state without one. Null for a state not on the map. */
export function areaPoint(a: { pin: string | null; state: string }): { x: number; y: number } | null {
  const p = parsePin(a.pin);
  if (p) return projectUs(p.lat, p.lng);
  const s = stateByCode(a.state);
  return s ? { x: s.x, y: s.y } : null;
}
