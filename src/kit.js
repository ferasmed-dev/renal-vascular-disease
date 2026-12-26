// Drawing kit shared by the Simulario schematics.
// The drawing is built once per entity and language (stage), then each tick only changes attributes and
// text (set, txt). Because the SVG elements persist, CSS eases every change (see `.schematic [data-r]`
// in styles.css) instead of the picture jumping from one frame to the next.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
export const r1 = (v) => Math.round(v * 10) / 10;

/** Build the SVG once for `key`; return the elements marked data-r="name" as { name: element }. */
export function stage(box, key, build) {
  if (box.__stageKey !== key) {
    box.innerHTML = build();
    box.__stageKey = key;
    const refs = {};
    box.querySelectorAll('[data-r]').forEach((n) => { refs[n.dataset.r] = n; });
    box.__refs = refs;
  }
  return box.__refs;
}

/** Set attributes only when they change (numbers rounded to 0.1). `style` values set CSS properties. */
export function set(el, attrs) {
  if (!el) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style') { for (const [p, val] of Object.entries(v)) if (el.style[p] !== val) el.style[p] = val; continue; }
    const s = typeof v === 'number' ? String(r1(v)) : String(v);
    if (el.getAttribute(k) !== s) el.setAttribute(k, s);
  }
}
export function txt(el, s) { if (el && el.textContent !== String(s)) el.textContent = String(s); }
export function show(el, on, max = 1) { set(el, { opacity: on ? max : 0 }); }
/** Move/scale a group with a CSS transform so the change is eased. */
export function place(el, x, y, s = 1, sy = s) { set(el, { style: { transform: `translate(${r1(x)}px, ${r1(y)}px) scale(${Math.round(s * 1000) / 1000}, ${Math.round(sy * 1000) / 1000})` } }); }
/** Mark a structure as the site of the current disorder. */
export function hot(el, on) { if (el) el.classList.toggle('is-hot', !!on); }

/** Deterministic pseudo-random in [0, 1) so seeded positions never jump between ticks. */
export const seeded = (i, a = 1) => (((Math.sin(i * 12.9898 + a * 78.233) * 43758.5453) % 1) + 1) % 1;

/** File in assets/ (works from any page of the repo). */
export const asset = (f) => new URL(`../assets/${f}`, import.meta.url).href;
/** Outline of a real left kidney cut in half, centred near (0,0), ~100 × 176 units, hilum facing left (-x). Kidney shape and picture: Human Reference Atlas 3D model of a real kidney (Visible Human; HuBMAP, CC BY 4.0), cut and rendered for Simulario. */
export const KIDNEY = 'M-38.4 -36.6C-38.3 -38.6 -38.1 -40.8 -37.6 -42.9C-37.2 -45.0 -36.5 -47.3 -35.7 -49.4C-35.0 -51.5 -34.1 -53.5 -33.0 -55.4C-32.0 -57.4 -31.2 -58.8 -29.5 -61.0C-27.7 -63.2 -25.1 -65.9 -22.3 -68.6C-19.5 -71.2 -15.8 -74.4 -12.6 -76.7C-9.4 -79.1 -5.9 -81.0 -3.1 -82.5C-0.3 -84.0 1.8 -84.9 4.3 -85.8C6.8 -86.7 9.5 -87.5 11.7 -87.9C13.9 -88.3 15.8 -88.0 17.5 -88.0C19.2 -87.9 19.9 -88.0 21.7 -87.6C23.4 -87.2 25.5 -86.9 27.9 -85.8C30.3 -84.6 34.0 -82.5 36.2 -80.9C38.4 -79.3 39.6 -78.0 41.0 -76.2C42.5 -74.5 42.6 -75.9 44.9 -70.4C47.2 -65.0 52.5 -50.7 54.9 -43.6C57.3 -36.4 58.3 -32.7 59.4 -27.5C60.6 -22.2 61.4 -17.3 61.7 -11.9C62.1 -6.5 62.3 -3.8 61.4 4.8C60.6 13.3 58.2 31.5 56.8 39.3C55.5 47.1 54.4 48.3 53.1 51.7C51.9 55.1 50.7 57.1 49.2 59.7C47.7 62.3 46.9 63.7 44.2 67.1C41.5 70.5 36.0 77.1 33.2 80.1C30.3 83.0 29.2 83.6 27.0 84.9C24.8 86.1 21.8 87.0 20.0 87.5C18.1 88.0 18.0 88.1 16.1 88.0C14.1 87.9 10.5 87.5 8.3 87.1C6.2 86.8 4.8 86.3 3.1 85.7C1.3 85.1 -0.2 84.7 -2.2 83.5C-4.1 82.3 -7.1 80.0 -8.8 78.6C-10.5 77.1 -11.1 76.2 -12.2 74.8C-13.2 73.4 -14.0 72.5 -15.0 70.2C-16.0 68.0 -17.8 63.2 -18.2 61.4C-18.6 59.5 -17.5 59.6 -17.6 58.9C-17.7 58.3 -18.7 58.4 -19.0 57.6C-19.4 56.7 -19.7 55.8 -19.8 53.6C-19.8 51.5 -19.7 46.7 -19.4 44.6C-19.0 42.4 -18.5 41.8 -17.8 40.6C-17.1 39.3 -16.3 37.8 -15.4 37.2C-14.5 36.7 -13.6 37.5 -12.4 37.1C-11.2 36.7 -10.1 35.4 -8.2 34.6C-6.3 33.9 -2.9 33.6 -1.0 32.6C0.9 31.7 2.3 30.3 3.3 29.1C4.2 27.9 4.4 26.7 4.8 25.4C5.1 24.1 5.2 23.4 5.4 21.3C5.5 19.2 5.6 15.3 5.5 12.8C5.4 10.3 5.3 8.9 4.8 6.5C4.3 4.0 3.4 0.9 2.3 -2.0C1.3 -5.0 -0.3 -9.8 -1.5 -11.3C-2.7 -12.8 -4.0 -10.9 -4.9 -11.0C-5.8 -11.1 -6.2 -11.9 -6.9 -12.0C-7.6 -12.1 -8.6 -12.0 -9.2 -11.8C-9.8 -11.7 -10.0 -11.5 -10.3 -11.2C-10.6 -10.8 -10.5 -10.1 -10.8 -9.7C-11.2 -9.4 -11.3 -9.2 -12.3 -9.1C-13.4 -9.0 -14.8 -8.7 -17.0 -9.2C-19.1 -9.7 -22.9 -10.8 -25.3 -12.1C-27.7 -13.4 -29.9 -15.4 -31.4 -16.8C-32.9 -18.1 -33.1 -18.4 -34.0 -20.0C-35.0 -21.6 -36.3 -24.7 -37.0 -26.5C-37.7 -28.4 -37.9 -29.4 -38.2 -31.1C-38.4 -32.8 -38.5 -34.7 -38.4 -36.6Z';
/** The cut face that fills KIDNEY: cortex, pyramids, sinus fat, calyces and pelvis, with the stumps of the renal artery and vein. The ureter leaves at (-26, 41). */
export const KIDNEY_CUT = `<path d="M-52 -15C-42 -14-34 -12-20 -9" fill="none" stroke="#C4382D" stroke-width="5.6" stroke-linecap="round"/><path d="M-52 -4C-40 -4-30 -2-18 2" fill="none" stroke="#3F72B5" stroke-width="7" stroke-linecap="round"/><image href="${asset('kidney.webp')}" x="-46.9" y="-89.4" width="110.4" height="178.8"/>`;
/** Medullary pyramids inside KIDNEY, apices pointing to the hilum. */
export const PYRAMIDS = 'M44 -56 L-8 -20 L50 -26 Z M52 -6 L-6 4 L50 22 Z M40 46 L-8 22 L26 66 Z';
/** Renal pelvis and ureter start. */
export const PELVIS = 'M-52 -24 C -30 -20 -14 -10 -8 2 C -14 14 -30 22 -52 26 Z';

/** Small helpers that return SVG markup. */
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const label = (x, y, s, extra = '') => `<text x="${x}" y="${y}" ${extra}>${esc(s)}</text>`;
export const arrowDefs = (id, colour) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${colour}"/></marker>`;
