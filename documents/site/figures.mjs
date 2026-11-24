// DeploySutra-specific figures. Colours come from CSS variables so every figure follows the light/dark theme.
// Gate colours are never green: red = BLOCKED, amber = HUMAN_REVIEW_REQUIRED.
import {esc, ICONS, icon} from './diagrams.mjs';

Object.assign(ICONS, {
  rocket: '<path d="M5 15c-1 1-1.500 4-1.500 4s3-.500 4-1.500M9 12l3 3M14 4c3-1 6-1 6-1s0 3-1 6l-5 5-5-5z"/><circle cx="15" cy="9" r="1.200"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10M18 11c0 4-6 3-12 6"/>',
  database: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.700 3.100 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3.100 3 7 3s7-1.300 7-3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17.500l9 5 9-5"/>',
  network: '<circle cx="12" cy="5" r="2.500"/><circle cx="5" cy="19" r="2.500"/><circle cx="19" cy="19" r="2.500"/><path d="M12 7.500v4M12 11.500L6 17M12 11.500l6 5.500"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21a2 2 0 0 0 4 0"/>',
  robot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16.500h6"/>'
});

let uid = 0;
const LOGO_PATHS = '<path d="M16 5l9 3.500v6.500c0 5.500-4 9.500-9 12-5-2.500-9-6.500-9-12V8.500z"/><path d="M11.500 15.500l3 3 6-6.500"/>';
const TILE = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b6e66"/><stop offset="1" stop-color="#1d5fd8"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#${id})"/><g transform="translate(0 0.500)" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${LOGO_PATHS}</g>`;
export const logo = (size = 30) => `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">${TILE('lg' + (++uid))}</svg>`;
export const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${TILE('g')}</svg>`);

const wrap = (inner, label, alt) => `<figure class="dia" role="group" aria-label="${esc(alt || label)}">${inner}<figcaption>${esc(label)}</figcaption></figure>`;
const mods = a => `<div class="mods">${a.map(m => `<span>${esc(m)}</span>`).join('')}</div>`;

/** Architecture as stacked layers. */
export function layers() {
  return `<div class="layers"><div class="layer b"><h4>Shell</h4><p>Reads files, writes reports, sets exit codes. The only layer that touches disk or sockets.</p>${mods(['cli/index', 'cli/install', 'server (loopback API)', 'server/mcp (stdio)'])}</div>`
    + `<div class="layer"><h4>Reporting</h4><p>Turns a sealed report into HTML, Markdown and JSON. Refuses tampered input. Escapes every untrusted string.</p>${mods(['renderHTML', 'renderMarkdown', 'saveReports'])}</div>`
    + `<div class="layer"><h4>Core (pure, deterministic)</h4><p>Same input gives the same bytes and the same digest.</p>${mods(['yaml', 'manifest', 'rules', 'blast', 'assess', 'corpus', 'audit', 'util'])}</div>`
    + `<div class="layer g"><h4>Runtime</h4><p>Node.js 20+ built-ins only. No dependencies, no network, no cluster, no telemetry, no model call.</p></div></div>`;
}

/** The three gate states: two real, one that does not exist. */
export function gates() {
  return `<div class="gates"><div class="gatec bad"><h4>BLOCKED</h4><p>A finding in the profile's blocking set, or missing rollback evidence.</p><p><b>Exit code 2.</b> A human may still accept the risk, deliberately.</p></div>`
    + `<div class="gatec warn"><h4>HUMAN_REVIEW_REQUIRED</h4><p>Static checks found nothing that blocks under this profile.</p><p><b>Not an approval.</b> A person must now decide.</p></div>`
    + `<div class="gatec ghost"><h4>READY</h4><p>Does not exist. Static checks cannot prove a release is safe, so the tool cannot say so.</p><p>The self-audit proves no input can reach it.</p></div></div>`;
}

/** Profiles: which severities block. */
export function profiles() {
  const sev = (s, on) => `<span class="sev ${on ? (s === 'HIGH' ? 'bad' : 'warn') : 'info'}">${s}${on ? ' blocks' : ''}</span>`;
  const p = (n, d, hi, med) => `<div class="prof"><h4>${n}</h4><div class="sevs">${sev('HIGH', hi)}${sev('MEDIUM', med)}<span class="sev info">LOW reviews</span></div><p>${d}</p></div>`;
  return `<div class="profiles">${p('development', 'Throw-away environments. Only the loudest risks stop you.', true, false)}${p('staging', 'Default. Pre-production rehearsal.', true, false)}${p('production', 'Real users. Medium risks also stop the line.', true, true)}</div>`;
}

/** Rollback ledger: five prerequisites, none ever "verified" by the tool. */
export function ledger() {
  const rows = [['Previous artifact', 'An immutable, known-good version you can redeploy.'], ['Backup verified', 'Someone confirmed the backup is valid, not just that it ran.'], ['Restore test', 'A restore was actually performed and worked.'], ['Rollback procedure', 'Written steps a person can follow at 3 a.m.'], ['Operator approval', 'An authorised human signed off, recorded elsewhere.']];
  return `<div class="ledger">${rows.map(([t, d], i) => `<div class="led"><span class="n">${i + 1}</span><div><b>${t}</b><span class="d">${d}</span></div><span class="sev warn">DECLARED, NOT VERIFIED</span></div>`).join('')}</div><p class="legend"><span>A ticked box in a JSON file is a declaration. Only a drill that a person observes closes the gap.</span></p>`;
}

const NODE = {w: 150, h: 44};
/** BlastMap for the demo stack: Ingress -> Service -> Deployment -> config, with UNKNOWN nodes dashed. */
export function blastmap() {
  const nodes = [
    ['ing', 'Ingress', 'shop', 20, 130, 'neutral'], ['svc', 'Service', 'shop  (changed)', 220, 130, 'warn'], ['dep', 'Deployment', 'shop  (changed)', 420, 130, 'bad'],
    ['cm', 'ConfigMap', 'shop-config', 620, 50, 'neutral'], ['sec', 'Secret', 'shop-db  UNKNOWN', 620, 130, 'unk'], ['sa', 'ServiceAccount', 'shop  UNKNOWN', 620, 210, 'unk']];
  const at = id => nodes.find(n => n[0] === id);
  const edges = [['ing', 'svc', 'routes-to'], ['svc', 'dep', 'routes-to'], ['dep', 'cm', 'reads-config'], ['dep', 'sec', 'reads-secret'], ['dep', 'sa', 'runs-as']];
  const id = 'bm' + (++uid);
  let h = `<svg viewBox="0 0 800 290" role="img" aria-hidden="true"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1l8 4-8 4z" class="d-head"/></marker></defs>`;
  for (const [a, b, rel] of edges) {
    const A = at(a), B = at(b), x1 = A[3] + NODE.w, y1 = A[4] + NODE.h / 2, x2 = B[3], y2 = B[4] + NODE.h / 2, unk = B[5] === 'unk';
    h += `<path d="M${x1} ${y1} C ${x1 + 30} ${y1}, ${x2 - 30} ${y2}, ${x2 - 4} ${y2}" class="d-line${unk ? ' dash' : ''}" fill="none" marker-end="url(#${id})"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" text-anchor="middle" class="d-s rel">${rel}</text>`;
  }
  for (const [, kind, name, x, y, k] of nodes) h += `<rect x="${x}" y="${y}" width="${NODE.w}" height="${NODE.h}" rx="10" class="d-box ${k === 'unk' ? 'unk k-neutral' : 'k-' + k}"/><text x="${x + 10}" y="${y + 18}" class="d-t sm">${esc(kind)}</text><text x="${x + 10}" y="${y + 35}" class="d-s">${esc(name)}</text>`;
  h += '</svg>';
  const rows = [['Ingress shop', 'neutral', ''], ['Service shop (changed)', 'warn', 'routes-to'], ['Deployment shop (changed)', 'bad', 'routes-to'], ['ConfigMap shop-config', 'neutral', 'reads-config'], ['Secret shop-db: UNKNOWN', 'unk', 'reads-secret'], ['ServiceAccount shop: UNKNOWN', 'unk', 'runs-as']];
  const vw = 330, bh = 44, gap = 26, pad = 10, VH = rows.length * bh + (rows.length - 1) * gap + pad * 2;
  const id2 = 'bm' + (++uid);
  let v = `<svg viewBox="0 0 ${vw} ${VH}" role="img" aria-hidden="true"><defs><marker id="${id2}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1l8 4-8 4z" class="d-head"/></marker></defs>`;
  rows.forEach(([t, k, rel], i) => {
    const y = pad + i * (bh + gap), x = pad + (i >= 3 ? 28 : 0);
    v += `<rect x="${x}" y="${y}" width="${vw - pad * 2 - (i >= 3 ? 28 : 0)}" height="${bh}" rx="10" class="d-box ${k === 'unk' ? 'unk k-neutral' : 'k-' + k}"/><text x="${x + 12}" y="${y + 27}" class="d-t sm">${esc(t)}</text>`;
    if (i > 0 && rel) v += `<text x="${vw - pad - 8}" y="${y - 8}" text-anchor="end" class="d-s rel">${rel}</text>`;
    if (i < rows.length - 1 && i < 3) v += `<line x1="${vw / 2}" y1="${y + bh + 2}" x2="${vw / 2}" y2="${y + bh + gap - 3}" class="d-line${rows[i + 1][1] === 'unk' ? ' dash' : ''}" marker-end="url(#${id2})"/>`;
  });
  v += '</svg>';
  const legend = '<p class="legend"><span><i class="bad"></i>changed, highest risk</span><span><i class="warn"></i>changed</span><span><i></i>connected, unchanged</span><span><i class="unk"></i>UNKNOWN: referenced but not supplied</span></p>';
  return wrap(`<div class="dia-h">${h}</div><div class="dia-v">${v}</div>${legend}`, 'BlastMap built from the demo stack. Only edges present in the supplied manifests are drawn; the rest stay UNKNOWN.', 'Dependency graph: Ingress routes to Service routes to Deployment, which reads a ConfigMap, a Secret and runs as a ServiceAccount. Secret and ServiceAccount are unknown because they were not supplied.');
}

/** A takeaway call-out. */
export const takeaway = (text) => `<div class="takeaway">${icon('check', 20)}<p>${text}</p></div>`;
