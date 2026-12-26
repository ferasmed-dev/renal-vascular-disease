// Schematic in two views. Left: aorta → renal artery → kidney with its segmental branches → arteriole →
// glomerulus, with the site of the selected entity pulsing, the kidney colour following GFR and an infarct
// wedge when there is necrosis. Right: the wall of the affected vessel as it would look in a section, which is
// where these diseases differ: hyaline arteriolosclerosis, onion-skin hyperplasia with fibrinoid necrosis,
// an atherosclerotic plaque, the beaded artery of fibromuscular dysplasia, an occluding embolus, cholesterol
// clefts, microthrombi with schistocytes in glomerular capillaries, or necrotising vasculitis. The lesion grows
// with severity. Built once per entity and language, then only updated, so every change is eased.
import { stage, set, txt, show, place, hot, clamp, esc, seeded, KIDNEY, KIDNEY_CUT } from './kit.js';

const PX = 568, PY = 178; // section centre
const VIEW = { nefroangio: 'hyaline', hta_maligna: 'onion', isquemica: 'plaque', fibrodisplasia: 'beads', infarto: 'embolus',
  ateroembolia: 'clefts', shu_tipico: 'tma', shu_atipico: 'tma', ptt: 'tma', vasculitis: 'vasculitis' };

// blood and flat endothelial nuclei, drawn once inside the lumen group so they follow its size
const LUMEN = Array.from({ length: 24 }, (_, i) => { const t = seeded(i, 21) * 6.283, r = Math.sqrt(seeded(i, 22)) * 40; return `<ellipse cx="${r * Math.cos(t)}" cy="${r * Math.sin(t)}" rx="6.4" ry="5.6" fill="url(#gRbc)"/>`; }).join('')
  + Array.from({ length: 12 }, (_, i) => { const a = i * 30; return `<ellipse cx="52" cy="0" rx="2" ry="6" transform="rotate(${a})" fill="#5B3A8E"/>`; }).join('');

function section(view) {
  const rbc = (n, a, rr) => Array.from({ length: n }, (_, i) => {
    const t = seeded(i, a) * 6.283, r = Math.sqrt(seeded(i, a + 1)) * rr;
    return `<ellipse cx="${PX + r * Math.cos(t)}" cy="${PY + r * Math.sin(t)}" rx="4.5" ry="3.2" fill="url(#gRbc)"/>`;
  }).join('');
  // artery in section: adventitia, media of spindle-shaped muscle cells, elastic lamina, intima with endothelium
  const wall = `<circle cx="${PX}" cy="${PY}" r="104" fill="#F3D9DE" stroke="#C98A9A" stroke-width="2"/>
    ${Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283, r = 92 + (i % 3) * 4; return `<path d="M${PX + r * Math.cos(a)} ${PY + r * Math.sin(a)} A${r} ${r} 0 0 1 ${PX + r * Math.cos(a + 0.2)} ${PY + r * Math.sin(a + 0.2)}" fill="none" stroke="#D9A3B2" stroke-width="1.6"/>`; }).join('')}
    <circle cx="${PX}" cy="${PY}" r="86" fill="#E08A97"/>
    ${Array.from({ length: 66 }, (_, i) => { const a = i * 2.4, r = 67 + (i % 4) * 5.4, x = PX + r * Math.cos(a), y = PY + r * Math.sin(a); return `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="1.7" transform="rotate(${a * 57.296 + 90} ${x} ${y})" fill="#5B3A8E"/>`; }).join('')}
    <circle cx="${PX}" cy="${PY}" r="62" fill="#F6CDD3" stroke="#7F3A66" stroke-width="2.4" stroke-dasharray="7 2"/>`;
  const lumen = `<g data-r="lumen" style="transform: translate(${PX}px, ${PY}px) scale(1)"><circle r="52" fill="#FBEDEC" stroke="#C4687A" stroke-width="3"/>${LUMEN}</g>`;
  if (view === 'hyaline') return `${wall}<circle data-r="hya" cx="${PX}" cy="${PY}" r="62" fill="#f1b9cf" opacity="0"/>${lumen}`;
  if (view === 'onion') return `${wall}<g data-r="onion" opacity="0">${[60, 52, 44, 36, 28].map((r) => `<circle cx="${PX}" cy="${PY}" r="${r}" fill="none" stroke="#c48a7a" stroke-width="3"/>`).join('')}
      ${Array.from({ length: 10 }, (_, i) => `<circle cx="${PX + Math.cos(i) * 40}" cy="${PY + Math.sin(i) * 40}" r="3" fill="#e0407a"/>`).join('')}</g>${lumen}`;
  if (view === 'plaque') return `${wall}<path data-r="plq" d="M${PX - 60} ${PY - 10} C ${PX - 40} ${PY - 66} ${PX + 40} ${PY - 66} ${PX + 60} ${PY - 10} C ${PX + 30} ${PY - 30} ${PX - 30} ${PY - 30} ${PX - 60} ${PY - 10} Z" fill="url(#gTum)" stroke="#96691C" stroke-width="2" opacity="0"/>
      <g data-r="lumen" style="transform: translate(${PX}px, ${PY}px) scale(1)"><circle r="52" fill="#FBEDEC" stroke="#C4687A" stroke-width="3"/>${LUMEN}</g>`;
  if (view === 'beads') return `<path d="M${PX - 120} ${PY} H ${PX + 120}" stroke="#D9594B" stroke-width="26" stroke-linecap="round" filter="url(#relB)"/>
      ${[-80, -40, 0, 40, 80].map((x, i) => `<g data-r="bd${i}" style="transform: translate(${PX + x}px, ${PY}px) scale(.3)"><circle r="22" fill="#D9594B" filter="url(#relB)"/></g><path d="M${PX + x + 20} ${PY - 13} v26" stroke="var(--tissue-line)" stroke-width="4"/>`).join('')}`;
  if (view === 'embolus') return `${wall}${lumen}<g data-r="clot" style="transform: translate(${PX}px, ${PY}px) scale(.2)"><path d="M-48 -10 C -40 -46 30 -50 46 -14 C 56 16 20 48 -14 44 C -40 40 -54 20 -48 -10 Z" fill="#7A1F2B" stroke="#4C0F18" stroke-width="2" filter="url(#relB)"/><path d="M-40 -14C-20 -30 0 6 40 -10M-44 8C-20 -4 6 30 42 6M-20 38C-6 20 20 36 30 24" fill="none" stroke="#E3B7A8" stroke-width="2" opacity=".7"/></g>`;
  if (view === 'clefts') return `${wall}${lumen}<g data-r="clefts" opacity="0">${Array.from({ length: 7 }, (_, i) => { const a = seeded(i, 4) * 3.1, x = PX - 30 + seeded(i, 5) * 60, y = PY - 30 + seeded(i, 6) * 60; return `<path d="M${x - 16 * Math.cos(a)} ${y - 16 * Math.sin(a)} L${x + 16 * Math.cos(a)} ${y + 16 * Math.sin(a)}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`; }).join('')}
      <circle cx="${PX + 22}" cy="${PY + 26}" r="16" fill="#d9a3c6" opacity=".8"/></g>`;
  if (view === 'tma') return `<circle cx="${PX}" cy="${PY}" r="104" fill="#F7E3E8" stroke="#D98F7E" stroke-width="6" filter="url(#rel)"/>
      ${[[-40, -36], [34, -40], [-44, 32], [36, 34], [0, 0]].map(([dx, dy], i) => `<circle cx="${PX + dx}" cy="${PY + dy}" r="26" fill="#FBEDEC" stroke="#C4687A" stroke-width="4.5"/>${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${PX + dx + 13 * Math.cos(k * 1.257 + i)}" cy="${PY + dy + 13 * Math.sin(k * 1.257 + i)}" rx="5.4" ry="4.8" fill="url(#gRbc)"/>`).join('')}${[0, 1, 2, 3].map((k) => `<circle cx="${PX + dx + 30 * Math.cos(k * 1.57 + i)}" cy="${PY + dy + 30 * Math.sin(k * 1.57 + i)}" r="3.6" fill="#5B3A8E"/>`).join('')}
        <g data-r="th${i}" style="transform: translate(${PX + dx}px, ${PY + dy}px) scale(0)"><path d="M-14 -6 C -10 -20 12 -20 16 -4 C 18 12 0 20 -10 14 C -18 10 -18 2 -14 -6 Z" fill="#c9a9b8"/></g>
        <path data-r="sc${i}" d="M${PX + dx - 10} ${PY + dy + 10} a6 6 0 0 1 10 -6 l-3 3 z M${PX + dx + 6} ${PY + dy - 12} a6 6 0 0 1 9 2 l-4 1 z" fill="#d9534f" opacity="0"/>`).join('')}`;
  return `${wall}<path data-r="fib" d="M${PX + 40} ${PY - 66} A 78 78 0 0 1 ${PX + 78} ${PY + 10} L ${PX + 58} ${PY + 6} A 58 58 0 0 0 ${PX + 30} ${PY - 50} Z" fill="#e0407a" opacity="0"/>
      <g data-r="neut" opacity="0">${Array.from({ length: 12 }, (_, i) => `<circle cx="${PX + 50 + seeded(i, 7) * 30}" cy="${PY - 50 + seeded(i, 8) * 70}" r="3.4" fill="#4c3d8f"/>`).join('')}</g>${lumen}`;
}

function build(e, tr) {
  const L = (k) => esc(tr(`schem.${k}`));
  const view = VIEW[e.key] || 'hyaline';
  return `<svg viewBox="0 0 720 420" role="img" aria-label="${L('aria')}">
  <rect x="34" y="20" width="34" height="380" rx="16" fill="#D9594B" filter="url(#relB)"/>
  <text x="51" y="414" text-anchor="middle" class="small">${L('aorta')}</text>
  <path data-r="art" d="M68 190 H 170" stroke="#D9594B" stroke-width="13" stroke-linecap="round" filter="url(#rel)"/>
  <text data-r="artT" x="118" y="172" text-anchor="middle" class="small">${L('arteria')}</text>
  <g style="transform: translate(266px, 190px) scale(1.05)">
    <path data-r="kid" d="${KIDNEY}" fill="url(#gKid)" stroke="#6A201C" stroke-width="2" vector-effect="non-scaling-stroke" />${KIDNEY_CUT.replace(/<path[^>]*>/, '')}
    <clipPath id="kidClip"><path d="${KIDNEY}"/></clipPath><path data-r="infarct" clip-path="url(#kidClip)" d="M-30 -4 L 60 -60 A 80 80 0 0 1 62 30 Z" fill="#F6E2C0" stroke="#8C2F2B" stroke-width="2.5" opacity="0"/>
    <path data-r="fade" d="${KIDNEY}" fill="var(--page)" opacity="0"/>
  </g>
  <path data-r="seg" d="M176 190 C 204 186 222 150 262 136 M176 190 C 206 194 226 226 264 240" stroke="#D9594B" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#rel)"/>
  <path d="M262 136 C 290 128 306 120 326 122 M264 240 C 292 248 308 252 326 248 M240 190 C 272 192 296 196 330 192" stroke="#D9594B" stroke-width="3" fill="none"/>
  <text data-r="segT" x="200" y="112" text-anchor="end" class="small">${L('segmentaria')}</text>
  <text data-r="kT" x="266" y="304" text-anchor="middle" class="val"></text>
  <!-- arteriole and glomerulus -->
  <path d="M330 192 H 360" stroke="var(--axis)" stroke-dasharray="3 3"/>
  <path data-r="arl" d="M360 192 H 404" stroke="#D9594B" stroke-width="7" stroke-linecap="round" filter="url(#rel)"/>
  <text data-r="arlT" x="382" y="176" text-anchor="middle" class="small">${L('arteriola')}</text>
  <circle cx="434" cy="200" r="26" fill="#FBEBD8" stroke="#D98F7E" stroke-width="4" filter="url(#rel)"/>
  <path data-r="glo" d="M416 192 q 10 18 32 12 M418 202 q 12 14 30 6 M422 186 q 14 12 28 6" stroke="#C4483F" stroke-width="5" stroke-linecap="round" fill="none" filter="url(#rel)"/>
  <text data-r="gloT" x="456" y="244" text-anchor="end" class="small">${L('glomerulo')}</text>
  <circle data-r="pulse" class="pulse" cx="0" cy="0" r="16" fill="none" stroke="var(--hot)" stroke-width="2.5" opacity="0"/>
  <!-- the vessel wall in section -->
  <path d="M460 200 L ${PX - 108} ${PY}" stroke="var(--axis)" stroke-dasharray="3 4"/>
  ${section(view)}
  <text x="${PX}" y="${PY + 136}" text-anchor="middle" class="ttl">${L(`v.${view}`)}</text>
  <text data-r="read" x="${PX}" y="${PY + 158}" text-anchor="middle" class="val"></text>
</svg>`;
}

export function drawSchematic(box, e, pt, tr) {
  const R = stage(box, `${e.key}|${tr('schem.aria')}`, () => build(e, tr));
  const g = pt.g;
  const Ls = clamp(pt.lesion || 0, 0, 1);
  const fg = g.fg ?? 90;
  const health = clamp(fg / 100, 0, 1);
  const loc = e.loc;
  // the tree
  hot(R.art, loc === 'arteria'); hot(R.artT, loc === 'arteria');
  hot(R.seg, loc === 'segmentaria'); hot(R.segT, loc === 'segmentaria');
  hot(R.arl, loc === 'arteriola'); hot(R.arlT, loc === 'arteriola');
  hot(R.glo, loc === 'capilar' || loc === 'glomerulo'); hot(R.gloT, loc === 'capilar' || loc === 'glomerulo');
  if (loc === 'arteria') set(R.art, { 'stroke-width': e.key === 'isquemica' || e.key === 'fibrodisplasia' ? 13 - 9 * Ls : 13 });
  if (loc === 'arteriola') set(R.arl, { 'stroke-width': 7 - 4 * Ls });
  set(R.kid, { style: { filter: `url(#relB) saturate(${(0.35 + 0.65 * health).toFixed(2)})` } });
  set(R.fade, { opacity: 0.5 * (1 - health) });
  set(R.infarct, { opacity: g.necrosis != null ? 0.15 + 0.6 * (g.necrosis / 100) : 0 });
  const site = { arteria: [118, 190], segmentaria: [230, 140], arteriola: [382, 192], capilar: [434, 200], glomerulo: [434, 200] }[loc];
  if (site) set(R.pulse, { cx: site[0], cy: site[1], r: 12 + 14 * Ls, opacity: Ls > 0.05 ? 0.4 + 0.5 * Ls : 0 });
  txt(R.kT, `${tr('schem.rinon')} · ${tr('schem.fg')} ${Math.round(fg)}`);
  // the section
  const view = VIEW[e.key] || 'hyaline';
  const lum = (s) => R.lumen && set(R.lumen, { style: { transform: `translate(${PX}px, ${PY}px) scale(${s.toFixed(3)})` } });
  if (view === 'hyaline') { set(R.hya, { opacity: 0.25 + 0.7 * Ls }); lum(1 - 0.55 * Ls); }
  if (view === 'onion') { set(R.onion, { opacity: Ls }); lum(1 - 0.75 * Ls); }
  if (view === 'plaque') { set(R.plq, { opacity: 0.2 + 0.8 * Ls }); set(R.lumen, { style: { transform: `translate(${PX}px, ${(PY + 22 * Ls).toFixed(1)}px) scale(${(1 - 0.6 * Ls).toFixed(3)})` } }); }
  if (view === 'beads') for (let i = 0; i < 5; i++) set(R[`bd${i}`], { style: { transform: `translate(${PX - 80 + i * 40}px, ${PY}px) scale(${(0.3 + 0.7 * Ls).toFixed(3)})` } });
  if (view === 'embolus') set(R.clot, { style: { transform: `translate(${PX}px, ${PY}px) scale(${(0.2 + 0.85 * Ls).toFixed(3)})` } });
  if (view === 'clefts') { set(R.clefts, { opacity: Ls }); lum(1 - 0.3 * Ls); }
  if (view === 'tma') for (let i = 0; i < 5; i++) {
    set(R[`th${i}`], { style: { transform: `translate(${PX + [-40, 34, -44, 36, 0][i]}px, ${PY + [-36, -40, 32, 34, 0][i]}px) scale(${(Ls * (0.6 + 0.1 * i)).toFixed(3)})` } });
    show(R[`sc${i}`], Ls > 0.2 + 0.1 * i);
  }
  if (view === 'vasculitis') { set(R.fib, { opacity: 0.9 * Ls }); set(R.neut, { opacity: Ls }); lum(1 - 0.4 * Ls); }
  const parts = [];
  if (g.pas != null) parts.push(`BP ${Math.round(g.pas)}${g.tad != null ? `/${Math.round(g.tad)}` : ''}`);
  if (g.plaq != null) parts.push(`PLT ${Math.round(g.plaq)}`);
  if (g.ldh != null) parts.push(`LDH ${Math.round(g.ldh)}`);
  txt(R.read, parts.join(' · '));
}
