// Builds src/assets/human/human.bin, the 3D man in the player, from MakeHuman's CC0 data.
//   node scripts/human/build.mjs <folder>
// The folder needs (both CC0 1.0, see LICENSE.ASSETS.md in each repository):
//   mh-model/  base.obj, rig.game_engine.json, weights.game_engine.json and the .target.gz files named in
//              `shape`, from github.com/makehumancommunity/mpfb2 (src/mpfb/data)
//   mh-parts/  clothes/shoes05, hair/short04, eyebrows/eyebrow001, eyes/low-poly (.obj and .mhclo), from
//              makehuman_system_assets_cc0.zip at files.makehumancommunity.org
// The clothes, skin colours and muscle areas are made here. eye.webp and brow.webp are the eye and
// eyebrow textures from the same pack, made smaller.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const S = process.argv[2], M = S + '/mh-model/', P = S + '/mh-parts/', OUT = new URL('../../src/assets/human/human.bin', import.meta.url)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a) => Math.hypot(...a), norm = (a) => { const l = len(a) || 1; return a.map((v) => v / l) }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const band = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x))

function obj(file) {
  const v = [], vt = [], groups = {}; let g = 'none'
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const p = line.trim().split(/\s+/)
    if (p[0] === 'v') v.push(p.slice(1, 4).map(Number)); else if (p[0] === 'vt') vt.push(p.slice(1, 3).map(Number))
    else if (p[0] === 'g') g = p[1]; else if (p[0] === 'f') (groups[g] ??= []).push(p.slice(1).map((s) => { const [a, b] = s.split('/'); return [a - 1, b ? b - 1 : -1] }))
  }
  return { v, vt, groups }
}
const base = obj(M + 'base.obj'); const V = base.v
const shape = { 'asian-male-young': 0.55, 'caucasian-male-young': 0.45, 'universal-male-young-maxmuscle-averageweight': 1, 'male-young-maxmuscle-averageweight-idealproportions': 0.8, 'male-young-maxmuscle-averageweight-maxheight': 0.12, 'torso-vshape-incr': 0.5, 'torso-muscle-pectoral-incr': 0.6, 'torso-muscle-dorsi-incr': 0.2, 'l-upperarm-muscle-incr': 0.7, 'r-upperarm-muscle-incr': 0.7, 'l-lowerarm-muscle-incr': 0.45, 'r-lowerarm-muscle-incr': 0.45, 'l-upperarm-shoulder-muscle-incr': 0.6, 'r-upperarm-shoulder-muscle-incr': 0.6 }
for (const [name, k] of Object.entries(shape)) for (const line of gunzipSync(readFileSync(M + name + '.target.gz')).toString().split('\n')) {
  if (!line || line[0] === '#') continue; const [i, x, y, z] = line.trim().split(/\s+/).map(Number); V[i][0] += x * k; V[i][1] += y * k; V[i][2] += z * k }
const raw = V.map((p) => [...p])
const mean = (ids) => ids.reduce((a, i) => [a[0] + V[i][0] / ids.length, a[1] + V[i][1] / ids.length, a[2] + V[i][2] / ids.length], [0, 0, 0])
const cube = (n) => mean([...new Set(base.groups[n].flat().map((c) => c[0]))])
const ground = cube('joint-ground')[1]
const metres = (p) => [p[0] * 0.1, (p[1] - ground) * 0.1, p[2] * 0.1]

// --- skeleton
const rig = JSON.parse(readFileSync(M + 'rig.game_engine.json')), W = JSON.parse(readFileSync(M + 'weights.game_engine.json')).weights
const order = []; const visit = (n) => { order.push(n); for (const [k, b] of Object.entries(rig)) if (b.parent === n) visit(k) }; visit('Root')
const J = {}, T = {}
for (const n of order) { J[n] = metres(cube(rig[n].head.cube_name)); T[n] = metres(rig[n].tail.cube_name ? cube(rig[n].tail.cube_name) : mean(rig[n].tail.vertex_indices)) }
const skin = V.map(() => [])
for (const [bone, list] of Object.entries(W)) { const b = order.indexOf(bone); if (b < 0) continue; for (const [i, w] of list) skin[i]?.push([b, w]) }
const top4 = (list) => { const m = new Map(); for (const [b, w] of list) m.set(b, (m.get(b) ?? 0) + w); const a = [...m].sort((x, y) => y[1] - x[1]).slice(0, 4); const s = a.reduce((t, x) => t + x[1], 0) || 1; return a.length ? a.map(([b, w]) => [b, w / s]) : [[0, 1]] }
for (let i = 0; i < V.length; i++) { V[i] = metres(V[i]); skin[i] = top4(skin[i]) }

// --- meshes: corner = {p, uv, w, n}
const uvOf = (o, i) => (i < 0 ? [0, 0] : o.vt[i])
function mesh(o, faces, pos, weights) {
  const key = new Map(), verts = [], tris = []
  const id = ([a, b]) => { const k = a + '/' + b; if (!key.has(k)) { key.set(k, verts.length); verts.push({ p: pos[a], uv: uvOf(o, b), w: weights[a], src: a }) } return key.get(k) }
  for (const f of faces) { const c = f.map(id); for (let i = 2; i < c.length; i++) tris.push([c[0], c[i - 1], c[i]]) }
  return normals({ verts, tris })
}
function normals(m) {
  const acc = new Map(); const k = (v) => v.p.map((x) => Math.round(x * 2e4)).join()
  for (const [a, b, c] of m.tris) { const n = cross(sub(m.verts[b].p, m.verts[a].p), sub(m.verts[c].p, m.verts[a].p)); for (const i of [a, b, c]) { const q = k(m.verts[i]); const s = acc.get(q) ?? [0, 0, 0]; acc.set(q, [s[0] + n[0], s[1] + n[1], s[2] + n[2]]) } }
  for (const v of m.verts) v.n = norm(acc.get(k(v)) ?? [0, 1, 0]); return m
}
/** Keeps the part of a mesh where field(v) > 0, cutting triangles along the edge. */
function clip(m, field) {
  const f = m.verts.map(field), verts = [], tris = [], keep = new Map(), cut = new Map()
  const K = (i) => { if (!keep.has(i)) { keep.set(i, verts.length); verts.push(m.verts[i]) } return keep.get(i) }
  const C = (a, b) => { if (a > b) [a, b] = [b, a]; const q = a + '_' + b; if (!cut.has(q)) { const t = f[a] / (f[a] - f[b]), A = m.verts[a], B = m.verts[b], L = (x, y) => x.map((v, i) => v + (y[i] - v) * t); cut.set(q, verts.length); verts.push({ ...A, p: L(A.p, B.p), uv: L(A.uv, B.uv), n: norm(L(A.n, B.n)), w: top4([...A.w.map(([x, w]) => [x, w * (1 - t)]), ...B.w.map(([x, w]) => [x, w * t])]), hem: true }) } return cut.get(q) }
  for (const t of m.tris) { const out = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if (f[a] > 0) out.push(K(a)); if (f[a] > 0 !== f[b] > 0) out.push(C(a, b)) } for (let i = 2; i < out.length; i++) tris.push([out[0], out[i - 1], out[i]]) }
  return { verts, tris }
}
const body0 = mesh(base, base.groups.body, V, skin)
function smooth(m) {
  const verts = [...m.verts], mid = new Map(), tris = []
  const M = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { const A = m.verts[a], B = m.verts[b], h = A.p.map((x, i) => (x + B.p[i]) / 2), pr = (V) => { const d = dot(sub(h, V.p), V.n); return h.map((x, i) => x - V.n[i] * d) }, pa = pr(A), pb = pr(B)
    mid.set(k, verts.length); verts.push({ ...A, p: h.map((x, i) => x * 0.35 + (pa[i] + pb[i]) * 0.325), uv: A.uv.map((x, i) => (x + B.uv[i]) / 2), n: norm(A.n.map((x, i) => x + B.n[i])), w: top4([...A.w, ...B.w].map(([b, w]) => [b, w / 2])) }) } return mid.get(k) }
  for (const [a, b, c] of m.tris) { const x = M(a, b), y = M(b, c), z = M(c, a); tris.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]) }
  return normals({ verts, tris })
}
const tights = smooth(mesh(base, base.groups['helper-tights'], V, skin))

// --- landmarks
const yHip = (J.thigh_l[1]), ySh = J.upperarm_l[1], hw = J.upperarm_l[0]
console.log('height', Math.max(...body0.verts.map((v) => v.p[1])).toFixed(3), 'hip', yHip.toFixed(3), 'shoulder', ySh.toFixed(3), hw.toFixed(3), 'verts', body0.verts.length, tights.verts.length)
const along = (p, b) => { const d = sub(T[b], J[b]); return dot(sub(p, J[b]), d) / dot(d, d) }
const boneW = (v, ...names) => v.w.reduce((s, [b, w]) => s + (names.includes(order[b].replace(/_[lr]$/, '')) ? w : 0), 0)
const armT = (v) => along(v.p, v.p[0] > 0 ? 'upperarm_l' : 'upperarm_r')

// --- muscle areas, as a weight per vertex
const NAMES = ['biceps', 'triceps', 'forearm', 'front-deltoids', 'back-deltoids', 'trapezius', 'upper-back', 'lower-back', 'chest', 'abs', 'obliques', 'gluteal', 'quadriceps', 'hamstring', 'calves']
function muscles(v) {
  const [x, y, z] = v.p, ax = Math.abs(x), s = x > 0 ? 'l' : 'r', u = (y - yHip) / (ySh - yHip), n = v.n
  const arm = boneW(v, 'upperarm'), fore = boneW(v, 'lowerarm'), torso = boneW(v, 'spine_01', 'spine_02', 'spine_03', 'pelvis', 'clavicle', 'neck_01'), thigh = boneW(v, 'thigh'), shin = boneW(v, 'calf')
  const ta = along(v.p, 'upperarm_' + s), tf = along(v.p, 'lowerarm_' + s), tt = along(v.p, 'thigh_' + s), tc = along(v.p, 'calf_' + s)
  // Round the upper arm: which way this point lies from the bone.
  const d = sub(T['upperarm_' + s], J['upperarm_' + s]), o = sub(v.p, [0, 1, 2].map((i) => J['upperarm_' + s][i] + d[i] * ta)), fr = norm(o)[2]
  const tl = sub(T['thigh_' + s], J['thigh_' + s]), ot = norm(sub(v.p, [0, 1, 2].map((i) => J['thigh_' + s][i] + tl[i] * tt)))[2]
  const front = ss(0.05, 0.4, n[2]), back = ss(0.05, 0.4, -n[2])
  const shoulder = ss(hw * 0.72, hw * 0.92, ax) * ss(0.72, 0.85, u + Math.max(0, ax - hw) * 0.8)
  return [
    arm * band(0.28, 0.42, 0.85, 1, ta) * ss(0, 0.45, fr), arm * band(0.25, 0.4, 0.85, 1, ta) * ss(0, 0.45, -fr), fore * band(0, 0.12, 0.6, 0.85, tf),
    shoulder * (1 - ss(0.3, 0.45, ta)) * ss(-0.1, 0.25, n[2]), shoulder * (1 - ss(0.3, 0.45, ta)) * ss(-0.1, 0.25, -n[2]),
    torso * Math.max(back * ss(0.62, 0.95, u) * (1 - ss(0.05, 0.1, ax - 0.06 * ss(0.8, 1.1, u))), ss(0.2, 0.6, n[1]) * ss(1, 1.1, u) * (1 - ss(hw * 0.65, hw * 0.85, ax)) * (1 - ss(1.25, 1.4, u))),
    torso * back * band(0.36, 0.5, 0.86, 0.98, u) * ss(0.035, 0.07, ax) * (1 - shoulder), torso * back * band(0.12, 0.2, 0.38, 0.5, u) * (1 - ss(0.06, 0.1, ax)),
    torso * front * band(0.6, 0.68, 0.94, 1.02, u) * ss(0.004, 0.018, ax) * (1 - shoulder), torso * front * band(0.02, 0.1, 0.56, 0.64, u) * (1 - ss(0.065, 0.09, ax)), torso * ss(-0.3, 0.1, n[2]) * band(0.08, 0.16, 0.5, 0.62, u) * ss(0.07, 0.1, ax),
    ss(0, 0.35, -n[2]) * band(-0.28, -0.18, 0.12, 0.22, u) * ss(0.005, 0.02, ax) * (1 - boneW(v, 'calf')) * (torso + thigh),
    thigh * band(0.1, 0.24, 0.82, 0.93, tt) * ss(-0.15, 0.3, ot), thigh * band(0.22, 0.34, 0.85, 0.96, tt) * ss(0.05, 0.45, -ot), shin * band(0.02, 0.12, 0.5, 0.68, tc) * ss(-0.1, 0.3, -n[2]),
  ].map((w) => Math.round(255 * Math.min(1, Math.max(0, w))))
}

// --- vest and shorts, cut from the body-hugging layer
const push = (m, f) => normals({ tris: m.tris, verts: m.verts.map((v) => ({ ...v, p: v.p.map((c, i) => c + v.n[i] * f(v)) })) })
const neckY = J.neck_01[1]
const vestField = (v) => { const [x, y, z] = v.p, ax = Math.abs(x)
  const bottom = y - (yHip + 0.02)
  // Neckline: a scoop, lower in front. Armholes: just inside the shoulder.
  const depth = 0.07 + 0.055 * ss(-0.05, 0.03, z - J.neck_01[2]); const scoop = Math.hypot(x / 0.092, (y - (neckY + 0.045)) / depth) - 1
  const t = armT(v); const arm = (hw * 0.76 - ax) + Math.max(0, ySh - 0.05 - y) * 0.28
  return Math.min(bottom, scoop * 0.08, t > -0.4 ? arm : 1, y > neckY + 0.06 ? -0.01 : 1) }
/** Lays cloth on the skin, as far from it as `gap` says. */
function drape(m, gap) {
  const skinPts = body0.verts.filter((v) => v.p[1] > yHip - 0.05 && boneW(v, 'lowerarm', 'hand') < 0.1)
  const d = m.verts.map((v) => { if (v.p[1] < yHip || boneW(v, 'lowerarm', 'hand') > 0.5) return 0; let best = 1, b; for (const q of skinPts) { const e = (q.p[0] - v.p[0]) ** 2 + (q.p[1] - v.p[1]) ** 2 + (q.p[2] - v.p[2]) ** 2; if (e < best && dot(q.n, v.n) > 0.2) { best = e; b = q } } return b && best < 0.0025 ? dot(sub(v.p, b.p), b.n) - gap : 0 })
  return normals({ tris: m.tris, verts: m.verts.map((v, i) => ({ ...v, p: v.p.map((c, a) => c - v.n[a] * d[i]) })) })
}
const vest = clip(drape(tights, 0.006), vestField)
const legT = (v) => along(v.p, v.p[0] > 0 ? 'thigh_l' : 'thigh_r')
const waist = yHip + 0.075
const shortsField = (v) => Math.min(waist - v.p[1], boneW(v, 'calf', 'foot') > 0.5 ? -1 : (0.52 - legT(v)) * 0.42, boneW(v, 'hand', 'lowerarm', 'upperarm') > 0.3 ? -1 : 1)
const shorts = clip(push(tights, (v) => 0.008 + 0.02 * ss(0, 0.55, legT(v))), shortsField)
console.log('vest', vest.verts.length, vest.tris.length, 'shorts', shorts.verts.length, shorts.tris.length)

// Skin well inside the clothes is never seen, and would poke through.
const inside = (v) => (v.p[1] > yHip && v.p[1] < yHip + 0.12 && boneW(v, 'pelvis', 'spine_01', 'spine_02', 'thigh') > 0.9) || Math.min(vestField(v) - 0.03, 1) > 0 || Math.min(shortsField(v) - 0.03, 1) > 0
const bodyTris = body0.tris.filter((t) => !t.every((i) => inside(body0.verts[i])) && !t.every((i) => boneW(body0.verts[i], 'foot', 'ball') > 0.75) && !t.every((i) => body0.verts[i].p[1] < J.foot_l[1] + 0.075))
const used = new Map(), body = { verts: [], tris: [] }
body.tris = bodyTris.map((t) => t.map((i) => { if (!used.has(i)) { used.set(i, body.verts.length); body.verts.push(body0.verts[i]) } return used.get(i) }))

// --- hair, shoes, eyes, brows: each point is tied to three points of the body
function fitted(dir, name) {
  const f = `${P}${dir}/${name}/${name}`; if (!existsSync(f + '.obj') || !existsSync(f + '.mhclo')) { console.log('missing', f); return }
  const o = obj(f + '.obj'), scale = [1, 1, 1], pos = [], w = []; let on = false
  for (const line of readFileSync(f + '.mhclo', 'utf8').split(/\r?\n/)) {
    const p = line.trim().split(/\s+/)
    if (/^[xyz]_scale$/.test(p[0])) { const a = 'xyz'.indexOf(p[0][0]); scale[a] = Math.abs(raw[p[1]][a] - raw[p[2]][a]) / +p[3]; continue }
    if (p[0] === 'verts') { on = true; continue } if (!on) continue
    if (p.length === 1 && /^\d+$/.test(p[0])) { pos.push(V[+p[0]]); w.push(skin[+p[0]]) }
    else if (p.length >= 9 && /^\d+$/.test(p[0])) { const n = p.map(Number), q = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) q[a] += raw[n[k]][a] * n[3 + k]; for (let a = 0; a < 3; a++) q[a] += n[6 + a] * scale[a]; pos.push(metres(q)); w.push(top4([0, 1, 2].flatMap((k) => skin[n[k]].map(([b, x]) => [b, x * Math.max(0, n[3 + k])])))) }
    else if (pos.length) on = false
  }
  if (pos.length !== o.v.length) console.log('warning', name, pos.length, o.v.length)
  return mesh(o, Object.values(o.groups).flat(), pos, w)
}
// Hair without the long sideburns, which need a texture to look right.
const eye = mean2(fitted('eyes', 'low-poly').verts), mouth = mean2([...new Set(base.groups['helper-upper-teeth'].flat().map((c) => c[0]))].map((i) => ({ p: V[i] })))
function mean2(v) { return [0, 1, 2].map((a) => v.reduce((t, x) => t + x.p[a], 0) / v.length) }
console.log('eye', eye, 'mouth', mouth)
const headZ = J.head[2]
const hairLine = (p) => p[1] - (eye[1] + 0.004 + 0.056 * ss(headZ + 0.055, headZ + 0.09, p[2]) - 0.05 * ss(headZ + 0.01, headZ - 0.05, p[2]))
// Painted colours, as a tint per vertex (sRGB 0-255).
const SKIN = [199, 146, 112], HAIR = [26, 20, 17], LIP = [170, 104, 88], mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
function paint(v) { const [x, y, z] = v.p, ax = Math.abs(x); let c = SKIN
  if (y > J.neck_01[1]) {
    const face = z > headZ + 0.05
    if (face) { c = mixc(c, [196, 122, 96], 0.45 * (1 - ss(0.008, 0.03, Math.hypot(ax - 0.038, y - (eye[1] - 0.035)))))
      c = mixc(c, [150, 108, 86], 0.35 * ss(mouth[1] + 0.02, mouth[1] - 0.01, y) * (1 - ss(0.035, 0.06, ax)) * 0.6)
      c = mixc(c, LIP, 1 - ss(0.75, 1.1, Math.hypot(ax / 0.0265, (y - (mouth[1] + LIPY)) / 0.0095))) }
    const ear = ax > 0.068 && y < eye[1] + 0.03 && y > eye[1] - 0.05
    if (!ear) c = mixc(c, HAIR, 0.92 * ss(-0.012, 0.012, hairLine(v.p))) }
  if (boneW(v, 'hand', 'index_01', 'index_02', 'index_03', 'middle_01', 'middle_02', 'middle_03', 'ring_01', 'ring_02', 'ring_03', 'pinky_01', 'pinky_02', 'pinky_03', 'thumb_01', 'thumb_02', 'thumb_03') > 0.4) c = mixc(c, [205, 136, 108], 0.35)
  return c.map(Math.round) }
const LIPY = +(process.argv[5] ?? -0.0145)
const shoePaint = (v) => { const h = v.p[1] - sole; return h < 0.02 ? [186, 192, 198] : h > 0.095 ? [30, 33, 38] : [48, 54, 62] }
let sole = 0
const parts = { body, vest, shorts, shoes: smooth(fitted('clothes', process.argv[4] ?? 'shoes05')), hair: clip(smooth(fitted('hair', process.argv[3] ?? 'short04')), (v) => hairLine(v.p) + 0.004), brows: fitted('eyebrows', 'eyebrow001'), eyes: fitted('eyes', 'low-poly') }
sole = Math.min(...parts.shoes.verts.map((v) => v.p[1]))

// --- write: header length, JSON header, then the arrays. Read by src/three/human.ts.
const chunks = []; let at = 0
const put = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - (b.length % 4)) % 4, o = at; chunks.push(b, Buffer.alloc(pad)); at += b.length + pad; return [o, arr.length] }
/** Four weights as bytes that add up to exactly 255. */
const bytes = (w) => { const a = [0, 1, 2, 3].map((i) => Math.round((w[i]?.[1] ?? 0) * 255)); a[0] += 255 - a.reduce((x, y) => x + y); return a }
const meta = { unit: 1 / 16000, bones: order.map((n) => ({ name: n, parent: order.indexOf(rig[n].parent), head: J[n].map((x) => +x.toFixed(4)), tail: T[n].map((x) => +x.toFixed(4)) })), muscles: NAMES, meshes: {} }
for (const [name, m] of Object.entries(parts)) {
  const e = { position: put(Int16Array.from(m.verts.flatMap((v) => v.p.map((x) => Math.round(x * 16000))))), normal: put(Int8Array.from(m.verts.flatMap((v) => v.n.map((x) => Math.round(x * 127))))), joints: put(Uint8Array.from(m.verts.flatMap((v) => [0, 1, 2, 3].map((i) => v.w[i]?.[0] ?? 0)))), weights: put(Uint8Array.from(m.verts.flatMap((v) => bytes(v.w)))), index: put(Uint16Array.from(m.tris.flat())) }
  if (['brows', 'eyes'].includes(name)) e.uv = put(Float32Array.from(m.verts.flatMap((v) => v.uv)))
  if (['body', 'vest', 'shorts'].includes(name)) {
    // Soften the muscle edges over the neighbouring points.
    const ids = new Map(), id = m.verts.map((v) => { const k = v.p.map((x) => Math.round(x * 2e4)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k) }), near = Array.from({ length: ids.size }, () => new Set()); let cur = []
    m.tris.forEach((t) => t.forEach((a) => t.forEach((b) => near[id[a]].add(id[b]))))
    m.verts.forEach((v, i) => (cur[id[i]] ??= muscles(v)))
    for (let r = 0; r < (name === 'body' ? 4 : 7); r++) cur = cur.map((_, i) => NAMES.map((_, k) => { let t = 0; for (const j of near[i]) t += cur[j][k]; return t / near[i].size }))
    e.muscles = put(Uint8Array.from(id.flatMap((i) => cur[i].map(Math.round))))
  }
  if (name === 'body') e.color = put(Uint8Array.from(m.verts.flatMap(paint)))
  if (name === 'shoes') e.color = put(Uint8Array.from(m.verts.flatMap(shoePaint)))
  meta.meshes[name] = e
}
let header = JSON.stringify(meta); header += ' '.repeat((4 - (header.length % 4)) % 4)
const size = Buffer.alloc(4); size.writeUInt32LE(header.length)
writeFileSync(OUT, Buffer.concat([size, Buffer.from(header), ...chunks])); console.log('bytes', at + header.length + 4)
