/* ANA QUEST · Ilustración original en SVG generada por código (sin imágenes externas). */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  let uid = 0;
  const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const f1 = (n) => n.toFixed(1);
  const grad = (id, stops, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${stops.map((s) => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`;
  const rad = (id, stops) => `<radialGradient id="${id}">${stops.map((s) => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2] == null ? 1 : s[2]}"/>`).join('')}</radialGradient>`;
  function smooth(pts) { let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x, y] = pts[i], m = (x0 + x) / 2; d += `C${f1(m)} ${f1(y0)} ${f1(m)} ${f1(y)} ${f1(x)} ${f1(y)}`; } return d; }
  function ridge(r, y, amp, n, fill, jag) {
    const p = []; for (let i = 0; i <= n; i++) p.push([-20 + (1240 * i) / n, y + (r() - 0.5) * 2 * amp]);
    const d = jag ? 'M' + p.map((q) => q.map(f1).join(' ')).join('L') : smooth(p);
    return `<path d="${d}L1240 820L-20 820Z" fill="${fill}"/>`;
  }
  const cloud = (x, y, s, c, o) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><path d="M0 40c-34 0-38-34-8-38C-4-26 40-34 56-8 78-26 116-10 108 14c30 0 28 28 2 28z"/></g>`;

  /* ---------- Mundos ---------- */
  function forest(u) {
    const r = rng(11);
    let s = `<defs>${grad(u + 's', [[0, '#8fd0b4'], [0.45, '#d9efc0'], [0.75, '#ffe7ab']])}${rad(u + 'g', [[0, '#fff8dc'], [0.35, '#ffeeb0', 0.8], [1, '#ffe7ab', 0]])}${grad(u + 'r', [[0, '#fff6cf', 0.55], [1, '#fff6cf', 0]])}${rad(u + 'm', [[0, '#9ff5df', 0.9], [1, '#9ff5df', 0]])}</defs><rect width="1200" height="800" fill="url(#${u}s)"/><circle cx="700" cy="330" r="300" fill="url(#${u}g)"/>`;
    s += ridge(r, 420, 26, 7, '#a9d8b2') + ridge(r, 470, 24, 8, '#7fc3a4');
    const pine = (x, y, h, c) => { let p = ''; for (let i = 0; i < 4; i++) { const w = h * (0.13 + i * 0.055), t = y - h + i * h * 0.2; p += `<path d="M${f1(x)} ${f1(t)}Q${f1(x + w * 0.3)} ${f1(t + h * 0.2)} ${f1(x + w)} ${f1(t + h * 0.31)}Q${f1(x)} ${f1(t + h * 0.25)} ${f1(x - w)} ${f1(t + h * 0.31)}Q${f1(x - w * 0.3)} ${f1(t + h * 0.2)} ${f1(x)} ${f1(t)}Z"/>`; } return `<g fill="${c}">${p}<rect x="${f1(x - h * 0.018)}" y="${f1(y - h * 0.15)}" width="${f1(h * 0.036)}" height="${f1(h * 0.18)}"/></g>`; };
    for (let i = 0; i < 26; i++) s += pine(i * 48 + r() * 20, 500 + r() * 26, 110 + r() * 80, '#62b096');
    s += ridge(r, 520, 18, 7, '#4a9c86');
    for (let i = 0; i < 15; i++) { const x = i * 86 + r() * 30; if (x > 470 && x < 800) continue; s += pine(x, 580 + r() * 20, 200 + r() * 110, '#33806f'); }
    for (const [x, w] of [[560, 60], [690, 90], [840, 50]]) s += `<path d="M${x} 0h${w}l${-150} 800h${-w * 2.2}z" fill="url(#${u}r)"/>`;
    s += ridge(r, 610, 14, 6, '#2b7365') + `<path d="M560 812C590 730 720 700 660 650S560 600 640 560" stroke="#f3e2a0" stroke-width="34" fill="none" opacity=".75" stroke-linecap="round"/>`;
    const big = (x, w, c, c2, k) => `<path d="M${x - w * 1.5} 830C${x - w * 0.6} 720 ${x - w * 0.55} 400 ${x - w * 0.7} -20H${x + w * 0.7}C${x + w * 0.5} 400 ${x + w * 0.6} 720 ${x + w * 1.7} 830Z" fill="${c}"/><path d="M${x + w * 0.1} -20C${x + w * 0.02} 400 ${x + w * 0.1} 700 ${x + w * 0.5} 830H${x + w * 1.7}C${x + w * 0.6} 720 ${x + w * 0.5} 400 ${x + w * 0.7} -20Z" fill="${c2}"/><path d="M${x} 210C${x + k * 60} 190 ${x + k * 130} 130 ${x + k * 190} 60" stroke="${c}" stroke-width="${w * 0.36}" fill="none" stroke-linecap="round"/>`;
    s += big(70, 74, '#1d5752', '#17484a', 1) + big(1130, 84, '#1d5752', '#17484a', -1);
    for (let i = 0; i < 46; i++) { const L = i % 2, x = L ? r() * 330 : 1200 - r() * 340, y = r() * 130 - 20; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(50 + r() * 50)}" ry="${f1(26 + r() * 22)}" fill="${['#1f6a5b', '#2b7f69', '#195650'][i % 3]}"/>`; }
    s += ridge(r, 716, 12, 6, '#17504d') + ridge(r, 760, 12, 7, '#0f3c42');
    const mush = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="60" cy="-24" fill="url(#${u}m)"/><path d="M-7 0C-5-14-5-20-6-30H6C5-20 5-14 7 0Z" fill="#fff3d8"/><path d="M-30-26C-28-56 28-56 30-26Q0-16-30-26Z" fill="${c}"/><g fill="#fff" opacity=".85"><circle cx="-10" cy="-38" r="4"/><circle cx="8" cy="-44" r="3"/><circle cx="16" cy="-32" r="4"/></g></g>`;
    s += mush(250, 726, 1.2, '#ff7b63') + mush(300, 742, 0.75, '#ff9d5c') + mush(905, 738, 1, '#ff7b63') + mush(960, 748, 1.35, '#f2647a') + mush(160, 770, 0.9, '#ff9d5c');
    for (let i = 0; i < 34; i++) { const x = r() * 1200, y = 770 + r() * 30, k = 26 + r() * 34; s += `<path d="M${f1(x)} ${f1(y)}q-14-${f1(k * 0.8)} -26-${f1(k)}q22 8 26 ${f1(k)}q2-${f1(k)} 18-${f1(k * 1.1)}q-8 20-18 ${f1(k * 1.1)}" fill="${i % 2 ? '#1f6a5b' : '#165049'}"/>`; }
    return s;
  }
  function island(u) {
    const r = rng(5);
    let s = `<defs>${grad(u + 's', [[0, '#2fa9dc'], [0.5, '#9be3ee'], [0.62, '#e2f8ea']])}${grad(u + 'w', [[0, '#5fd0cf'], [0.35, '#1fa3b7'], [1, '#0a5f86']])}${grad(u + 'a', [[0, '#ffe9b0'], [1, '#f3bd78']])}${grad(u + 'c', [[0, '#f0a27b'], [1, '#b95f58']])}</defs><rect width="1200" height="800" fill="url(#${u}s)"/><circle cx="930" cy="130" r="58" fill="#fff6d2"/><circle cx="930" cy="130" r="96" fill="#fff6d2" opacity=".3"/>`;
    s += cloud(130, 110, 1.6, '#fff', 0.92) + cloud(520, 60, 1.1, '#fff', 0.8) + cloud(990, 250, 1.3, '#fff', 0.75) + cloud(330, 270, 0.8, '#fff', 0.6);
    s += `<path d="M-10 420L90 350 150 372 230 300 330 382 420 420Z" fill="#7cc7cf"/><path d="M880 420L980 340 1060 366 1130 320 1230 420Z" fill="#8bd0d2"/><rect y="414" width="1200" height="400" fill="url(#${u}w)"/>`;
    for (let i = 0; i < 40; i++) { const y = 424 + Math.pow(r(), 1.5) * 330, w = 20 + (y - 400) * 0.35; s += `<path d="M${f1(r() * 1200)} ${f1(y)}q${f1(w / 2)}-5 ${f1(w)} 0" stroke="#d9fbf3" stroke-width="${f1(1.5 + (y - 400) / 130)}" fill="none" opacity=".5" stroke-linecap="round"/>`; }
    s += `<g transform="translate(250 436)"><path d="M-64 0H70C60 30 40 40 4 40S-50 28-64 0Z" fill="#8a4a3b"/><path d="M-64 0H70l-4 10H-58Z" fill="#b9684c"/><path d="M0 0V-120" stroke="#6c382e" stroke-width="6"/><path d="M6-116C60-100 66-50 62-14H6Z" fill="#fffaf0"/><path d="M-6-104C-46-80-54-40-50-14H-6Z" fill="#ffe3c0"/><path d="M6-80q36 4 52 26" stroke="#ff6b57" stroke-width="9" fill="none"/><path d="M0-122l26 8-26 10Z" fill="#ff6b57"/></g>`;
    s += `<path d="M560 520C600 330 660 250 730 262 780 180 880 190 930 290 1010 300 1060 420 1110 540Z" fill="url(#${u}c)"/><path d="M730 262C770 330 740 420 790 530H930C900 430 950 370 930 290 880 190 780 180 730 262Z" fill="#fff" opacity=".12"/><path d="M640 330C700 240 740 262 730 262 780 180 880 190 930 290 985 294 1010 330 1030 366 980 340 950 350 930 340 880 300 800 290 760 320 710 320 680 300 640 330Z" fill="#2f9c77"/><path d="M806 296C800 380 812 440 804 524H836C828 440 840 380 832 298Z" fill="#e8fffb" opacity=".9"/>`;
    s += `<path d="M420 640C480 520 620 500 800 508S1160 540 1230 600V820H300C330 740 380 700 420 640Z" fill="url(#${u}a)"/><path d="M300 820C330 740 380 700 420 640 480 520 620 500 800 508" stroke="#fff" stroke-width="12" fill="none" opacity=".75"/>`;
    const palm = (x, y, k, fl) => { let l = ''; for (const a of [-160, -125, -80, -35, 0, 30]) l += `<path transform="rotate(${a})" d="M0 0C40-26 96-22 130 22 90 4 44 6 0 0Z"/>`; return `<g transform="translate(${x} ${y}) scale(${k * fl} ${k})"><path d="M-9 0C-4-90 14-150 46-204L58-198C34-146 16-88 16 0Z" fill="#9a5f43"/><g stroke="#7a4733" stroke-width="3">${[30, 62, 94, 126, 156].map((q) => `<path d="M${-4 + q * 0.13} ${-q}l17 3"/>`).join('')}</g><g transform="translate(52 -200)" fill="#1f8a63">${l}</g><g transform="translate(52 -200)" fill="#33ad78"><path d="M0 0C-36-30-90-20-116 26-78 6-40 8 0 0Z"/><path d="M0 0C30-40 78-50 112-26 74-22 40-10 0 0Z"/></g><g fill="#7a4733"><circle cx="46" cy="-188" r="9"/><circle cx="62" cy="-186" r="9"/></g></g>`; };
    s += palm(1010, 610, 1.25, 1) + palm(1080, 640, 1, -1) + palm(560, 600, 0.95, -1);
    s += `<g transform="translate(770 640)"><path d="M-46-34H46V16H-46Z" fill="#a4573c"/><path d="M-46-34C-46-66 46-66 46-34Z" fill="#c26d47"/><path d="M-46-34H46v9H-46ZM-8-60H8V16H-8Z" fill="#ffc24b"/><circle cy="-22" r="6" fill="#7a3b2a"/></g>`;
    for (let i = 0; i < 14; i++) s += `<circle cx="${f1(480 + r() * 700)}" cy="${f1(680 + r() * 110)}" r="${f1(3 + r() * 6)}" fill="${['#fff', '#ff9d8a', '#e9a45f'][i % 3]}" opacity=".8"/>`;
    s += `<path d="M-20 820C40 740 60 690 150 700S260 770 330 820Z" fill="#0d5a6d"/><path d="M-20 820C30 770 70 740 130 748S220 790 260 820Z" fill="#0a4560"/>`;
    return s;
  }
  function valley(u) {
    const r = rng(23);
    let s = `<defs>${grad(u + 's', [[0, '#3b1f5c'], [0.35, '#a83a70'], [0.62, '#ff8a5a'], [0.75, '#ffc978']])}${rad(u + 'g', [[0, '#ffe6a3'], [1, '#ff9d5c', 0]])}${grad(u + 'l', [[0, '#ffe08a'], [1, '#ff6a3d']])}</defs><rect width="1200" height="800" fill="url(#${u}s)"/><circle cx="560" cy="470" r="330" fill="url(#${u}g)"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${f1(r() * 1200)}" cy="${f1(r() * 180)}" r="${f1(0.8 + r() * 1.6)}" fill="#fff" opacity="${f1(0.3 + r() * 0.6)}"/>`;
    s += cloud(80, 210, 1.7, '#ff9d7a', 0.55) + cloud(820, 170, 2, '#d8567c', 0.5) + cloud(420, 120, 1.2, '#c2487a', 0.5);
    s += ridge(r, 430, 60, 13, '#c4527a', 1) + `<path d="M760 560L900 250 926 262 948 240 972 256 1130 560Z" fill="#7d2f63"/><path d="M900 250L926 262 948 240 972 256 962 300 940 286 930 340 912 292Z" fill="url(#${u}l)"/><path d="M935 236c-30-46 24-66-6-120 60 30 44 76 34 120z" fill="#ffd9b0" opacity=".35"/>` + ridge(r, 500, 56, 11, '#8a3468', 1) + ridge(r, 560, 40, 9, '#642a5b', 1);
    s += `<path d="M470 520C540 560 430 600 560 640S560 740 700 820H380C420 730 480 690 430 640S420 560 470 520Z" fill="url(#${u}l)" opacity=".95"/>`;
    const drag = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><path d="M0 0C-20-14-44-18-70-6-50-50-90-84-140-90-116-70-120-50-104-34-126-40-150-30-160-12-120-20-100 0-70 14-40 22-10 20 10 14 40 24 70 20 100 34 86 14 60 4 40 0 60-30 100-40 140-36 116-60 60-70 26-40Z"/><path d="M-70-6c-16-6-30-2-38 10 12-2 22 6 38 10z"/></g>`;
    s += drag(300, 230, 0.75, '#4a1f4e') + drag(720, 150, 0.4, '#5d2557');
    s += `<path d="M-20 820V560C60 520 90 600 170 590S260 680 330 690 400 760 420 820Z" fill="#43204c"/><path d="M1220 820V520C1130 500 1100 590 1010 600S900 690 820 710 740 780 720 820Z" fill="#3a1b45"/>`;
    const cr = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0L-28-52-10-86 4-50 0 0Z" fill="${c}"/><path d="M0 0L4-50 22-70 34-36 24 0Z" fill="${c}" opacity=".75"/><path d="M-10-86L4-50 0 0-12-46Z" fill="#fff" opacity=".35"/></g>`;
    s += cr(130, 612, 1.1, '#ff8fa3') + cr(1060, 610, 1.4, '#ffb36b') + cr(960, 660, 0.8, '#ff8fa3') + cr(270, 700, 0.8, '#ffb36b');
    s += `<g transform="translate(1110 556)"><path d="M-70 0C-60 34 60 34 70 0Q0 20-70 0Z" fill="#2a1335"/><ellipse cx="-24" cy="-12" rx="19" ry="25" fill="#ffd9a0"/><ellipse cx="20" cy="-12" rx="19" ry="25" fill="#9fe0d0"/><path d="M-76 0q76 30 152 0l-6 12q-70 26-140 0z" fill="#5a2c58"/></g>`;
    s += ridge(r, 765, 12, 8, '#29123a');
    return s;
  }
  function castle(u) {
    const r = rng(31);
    let s = `<defs>${grad(u + 's', [[0, '#0a1440'], [0.5, '#23418e'], [0.8, '#6f9bdc']])}${rad(u + 'g', [[0, '#fff4cf', 0.7], [1, '#8fb4ff', 0]])}${grad(u + 'k', [[0, '#3a5bb0'], [1, '#1b2c6b']])}</defs><rect width="1200" height="800" fill="url(#${u}s)"/>`;
    for (let i = 0; i < 130; i++) s += `<circle cx="${f1(r() * 1200)}" cy="${f1(Math.pow(r(), 1.4) * 480)}" r="${f1(0.7 + r() * 1.9)}" fill="${i % 7 ? '#fff' : '#ffe08a'}" opacity="${f1(0.35 + r() * 0.65)}"/>`;
    s += `<circle cx="300" cy="190" r="190" fill="url(#${u}g)"/><circle cx="300" cy="190" r="74" fill="#fff4d2"/><g fill="#f1dca6"><circle cx="276" cy="170" r="14"/><circle cx="322" cy="214" r="18"/><circle cx="330" cy="158" r="7"/></g>`;
    s += `<g stroke="#ffe9a8" stroke-width="1.6" opacity=".75" fill="none"><path d="M880 90l70 34 64-28 40 66-60 44-84-18-30-64"/></g><g fill="#fff6d0">${[[880, 90], [950, 124], [1014, 96], [1054, 162], [994, 206], [910, 188]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5"/>`).join('')}</g>`;
    s += ridge(r, 500, 50, 10, '#4a6fbd', 1) + ridge(r, 560, 36, 8, '#34539f', 1);
    const tower = (x, w, y, roof, c) => { let win = ''; for (let j = 0; j < 3; j++) win += `<path d="M${x - 7} ${y + 46 + j * 62}v-14a7 7 0 0 1 14 0v14z" fill="#ffd56b"/>`; return `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${680 - y}" fill="url(#${u}k)"/><rect x="${x + w * 0.14}" y="${y}" width="${w * 0.36}" height="${680 - y}" fill="#101c4e" opacity=".35"/><path d="M${x - w * 0.68} ${y}Q${x - w * 0.12} ${y - roof * 0.45} ${x} ${y - roof}Q${x + w * 0.12} ${y - roof * 0.45} ${x + w * 0.68} ${y}Z" fill="${c}"/><path d="M${x} ${y - roof}Q${x + w * 0.12} ${y - roof * 0.45} ${x + w * 0.68} ${y}H${x + w * 0.1}Z" fill="#000" opacity=".16"/><path d="M${x} ${y - roof}v-28l22 8-22 9" stroke="#ffd56b" stroke-width="2" fill="#ff6b57"/>${win}`; };
    s += tower(520, 60, 400, 110, '#c94f73') + tower(860, 62, 380, 120, '#c94f73') + tower(610, 78, 310, 150, '#e0607a') + tower(780, 74, 330, 140, '#e0607a') + tower(695, 100, 230, 190, '#f07a83');
    let cren = ''; for (let x = 486; x < 900; x += 34) cren += `<rect x="${x}" y="484" width="20" height="20"/>`;
    s += `<g fill="#2b4796">${cren}<rect x="480" y="500" width="426" height="190"/></g><path d="M655 690V600a40 40 0 0 1 80 0v90Z" fill="#ffce6a"/><path d="M668 690V604a27 27 0 0 1 54 0v86Z" fill="#7a3b2a"/>`;
    s += `<path d="M-20 700C160 620 360 670 500 676S900 660 1230 640V820H-20Z" fill="#14235c"/><path d="M660 690C640 730 740 750 640 820H860C860 760 760 740 735 690Z" fill="#c9b98a" opacity=".55"/>`;
    for (let i = 0; i < 22; i++) { const x = r() * 1200; if (x > 560 && x < 920) continue; const k = 50 + r() * 70, y = 740 + r() * 40; s += `<path d="M${f1(x)} ${f1(y - k)}L${f1(x + k * 0.26)} ${f1(y)}H${f1(x - k * 0.26)}Z" fill="${i % 2 ? '#0e1a48' : '#182a69'}"/>`; }
    s += ridge(r, 772, 9, 8, '#0a1238');
    return s;
  }
  const WORLDS = [forest, island, valley, castle];
  function scene(i, cls) { const u = 'w' + ++uid; return `<svg class="${cls || 'scene'}" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${WORLDS[i](u)}</svg>`; }

  /* ---------- Mascotas ---------- */
  const PET = {
    dragon: { name: 'Dragón', a: '#2fae8f', b: '#1b7f74', c: '#ffe3a1', d: '#ff8a4f', eye: '#ffb02e' },
    fox: { name: 'Zorro mágico', a: '#ff8b4a', b: '#d9602f', c: '#fff3e2', d: '#57d6d0', eye: '#2f8f7a' },
    unicorn: { name: 'Unicornio', a: '#f4f1ff', b: '#cfcbea', c: '#ffffff', d: '#ff7fa5', eye: '#4a62c9' },
    cat: { name: 'Gato fantástico', a: '#4b5c9e', b: '#33417a', c: '#dfe6ff', d: '#ffd35c', eye: '#8fe36b' },
    custom: { name: 'Criatura única', a: '#c774c9', b: '#9a4aa3', c: '#ffe8f6', d: '#ffd35c', eye: '#3a9bd9' }
  };
  const HUES = [['#e8697d', '#b8465f'], ['#f0a23c', '#c4772a'], ['#58b368', '#35834b'], ['#3fa7c9', '#2a7898'], ['#6d7fe0', '#4a58b0'], ['#c774c9', '#9a4aa3']];
  const PATTERNS = ['liso', 'motas', 'rayas'];
  const EARS = ['redondas', 'largas', 'antenas'];

  /** o: {sp, stage 0-3, acc:[], mood, hue, pattern, ears} · lienzo 240×260 */
  function pet(o) {
    const u = 'p' + ++uid, sp = o.sp || 'dragon', st = o.stage || 0, P = Object.assign({}, PET[sp]), acc = o.acc || [], mood = o.mood || 'happy';
    if (sp === 'custom' && o.hue != null) { P.a = HUES[o.hue][0]; P.b = HUES[o.hue][1]; }
    const has = (k) => acc.includes(k);
    let s = `<defs>${rad(u + 'b', [[0, '#fff', 0.5], [0.6, '#fff', 0.06], [1, '#fff', 0]])}${rad(u + 'q', [[0, P.d, 0.55], [1, P.d, 0]])}<clipPath id="${u}h"><path d="M52 92C52 46 84 26 120 26S188 46 188 92 160 146 120 146 52 136 52 92Z"/></clipPath></defs>`;
    if (st >= 3) s += `<circle cx="120" cy="130" r="118" fill="url(#${u}q)" class="aura"/>`;
    s += `<ellipse cx="120" cy="244" rx="66" ry="10" fill="#000" opacity=".18"/>`;
    // alas
    const wing = (c, c2) => `<g class="wing"><path d="M84 168C40 150 14 108 8 70 34 84 44 84 54 98 58 88 66 92 78 118Z" fill="${c}"/><path d="M84 168C50 146 28 108 8 70 40 100 60 122 84 168Z" fill="${c2}"/></g><g class="wing r" transform="translate(240 0) scale(-1 1)"><path d="M84 168C40 150 14 108 8 70 34 84 44 84 54 98 58 88 66 92 78 118Z" fill="${c}"/><path d="M84 168C50 146 28 108 8 70 40 100 60 122 84 168Z" fill="${c2}"/></g>`;
    if (sp === 'dragon' && st >= 1) s += `<g transform="translate(${120 - 120 * (0.6 + st * 0.15)} ${150 - 150 * (0.6 + st * 0.15)}) scale(${0.6 + st * 0.15})">${wing(P.d, P.b)}</g>`;
    if ((sp === 'unicorn' && st >= 2) || (sp === 'custom' && st >= 2) || has('alas')) s += wing('#ffffff', has('alas') ? '#bfe9ff' : '#ffd9e6');
    // cola
    if (sp === 'dragon') s += `<path d="M160 214C204 226 222 196 206 168 214 170 222 166 226 156 206 150 192 158 192 174 196 192 180 202 156 194Z" fill="${P.b}"/><path d="M200 172l26-20-4 26z" fill="${P.d}"/>`;
    else if (sp === 'fox') { for (let i = 0; i < 1 + Math.min(2, st); i++) s += `<g transform="rotate(${i * -24} 160 210)"><path d="M150 216C196 236 236 200 222 142 218 124 204 116 200 118 206 160 186 188 150 194Z" fill="${i ? P.b : P.a}"/><path d="M222 142C218 124 204 116 200 118 203 138 200 152 194 164 206 168 216 162 223 152Z" fill="${st >= 2 ? P.d : P.c}"/></g>`; }
    else if (sp === 'unicorn') s += `<path d="M156 206C206 190 214 226 196 244 194 232 184 232 178 240 180 224 168 218 152 220Z" fill="${P.d}"/><path d="M158 208C196 200 204 222 194 238 186 222 174 214 156 216Z" fill="#ffc65c"/>`;
    else if (sp === 'cat') s += `<path d="M158 220C206 224 218 186 204 158 200 148 188 152 192 162 200 186 186 202 156 200Z" fill="${P.b}"/><path d="M204 158C200 148 188 152 192 162l4 12c6 2 10 0 11-4z" fill="${P.d}"/>`;
    else s += `<path d="M160 214q40 6 40-28" stroke="${P.b}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="200" cy="180" r="15" fill="${P.d}"/>`;
    // cuerpo
    s += `<path d="M76 236C62 190 78 130 120 130S178 190 164 236C150 246 90 246 76 236Z" fill="${P.a}"/><path d="M140 134C176 150 176 200 164 236 152 244 136 244 128 243 150 220 156 170 140 134Z" fill="${P.b}" opacity=".55"/><path d="M94 236C86 200 96 160 120 160S154 200 146 236C136 242 104 242 94 236Z" fill="${P.c}"/>`;
    if (sp === 'dragon') s += `<g stroke="${P.d}" stroke-width="3" opacity=".5" stroke-linecap="round"><path d="M102 180h36M98 198h44M97 216h46"/></g>`;
    s += `<path d="M82 240c-14 0-14-20 4-20s20 20 6 20zM148 240c-14 0-12-20 6-20s18 20 4 20z" fill="${sp === 'unicorn' ? '#b9a5d8' : P.b}"/>`;
    // orejas y cuernos detrás
    const ear = (d, d2) => { const e = `<path d="${d}" fill="${P.a}"/><path d="${d2}" fill="${sp === 'fox' || sp === 'cat' ? (sp === 'fox' ? '#7a3322' : '#ff9db4') : P.c}"/>`; return e + `<g transform="translate(240 0) scale(-1 1)">${e}</g>`; };
    if (sp === 'fox') s += ear('M56 82C46 44 46 18 54 4 78 16 96 32 104 48Z', 'M64 66C58 44 58 30 60 20 74 30 84 38 90 48Z');
    else if (sp === 'cat') s += ear('M56 86C48 52 50 28 56 14 78 24 94 36 104 46Z', 'M64 68C60 50 61 38 63 30 76 38 84 42 90 50Z');
    else if (sp === 'unicorn') s += ear('M66 60C52 40 54 22 58 14 78 20 88 34 90 48Z', 'M70 52C62 40 62 32 63 26 74 32 80 40 82 48Z');
    else if (sp === 'dragon') { const hn = `<path d="M74 48C58 38 50 20 54 2 66 20 84 26 94 36Z" fill="${P.c}"/><path d="M56 92C38 84 30 70 30 58 44 66 54 66 62 72Z" fill="${P.d}"/>`; s += hn + `<g transform="translate(240 0) scale(-1 1)">${hn}</g>`; }
    else { const k = o.ears || 0; s += k === 2 ? `<g stroke="${P.b}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M96 34C90 16 80 10 70 8M144 34C150 16 160 10 170 8"/></g><circle cx="68" cy="8" r="9" fill="${P.d}"/><circle cx="172" cy="8" r="9" fill="${P.d}"/>` : k === 1 ? ear('M74 60C40 20 44-6 58-4 82 0 98 24 100 40Z', 'M76 48C58 22 56 8 62 8 78 12 88 28 90 40Z') : `<circle cx="70" cy="40" r="24" fill="${P.a}"/><circle cx="170" cy="40" r="24" fill="${P.a}"/><circle cx="70" cy="40" r="13" fill="${P.c}"/><circle cx="170" cy="40" r="13" fill="${P.c}"/>`; }
    // cabeza
    s += `<path d="M52 92C52 46 84 26 120 26S188 46 188 92 160 146 120 146 52 136 52 92Z" fill="${P.a}"/><g clip-path="url(#${u}h)"><path d="M150 20C200 40 200 120 150 150 210 150 210 20 150 20Z" fill="${P.b}" opacity=".5"/>`;
    if (sp === 'fox') s += `<path d="M40 100C70 92 92 104 106 124 114 116 126 116 134 124 148 104 170 92 200 100V160H40Z" fill="${P.c}"/>`;
    else if (sp === 'cat') s += `<path d="M120 20v28M102 24l6 20M138 24l-6 20" stroke="${P.b}" stroke-width="7" stroke-linecap="round"/><ellipse cx="120" cy="128" rx="36" ry="24" fill="${P.c}"/>${st >= 1 ? `<path d="M58 78l18 6M56 94h18M182 78l-18 6M184 94h-18" stroke="${P.d}" stroke-width="4" stroke-linecap="round"/>` : ''}`;
    else s += `<ellipse cx="120" cy="126" rx="38" ry="24" fill="${P.c}"/>`;
    if (sp === 'custom' && o.pattern === 1) s += `<g fill="${P.d}" opacity=".75"><circle cx="78" cy="58" r="8"/><circle cx="98" cy="42" r="5"/><circle cx="164" cy="62" r="9"/><circle cx="148" cy="44" r="5"/></g>`;
    if (sp === 'custom' && o.pattern === 2) s += `<g stroke="${P.d}" stroke-width="7" opacity=".7" stroke-linecap="round"><path d="M120 24v24M98 28l6 18M142 28l-6 18"/></g>`;
    s += `<ellipse cx="96" cy="58" rx="44" ry="28" fill="url(#${u}b)"/></g>`;
    if (sp === 'dragon' && st >= 1) s += `<g fill="${P.d}">${[[104, 30, 12], [120, 26, 16], [136, 30, 12]].map((q) => `<path d="M${q[0] - 7} ${q[1]}L${q[0]} ${q[1] - q[2]}L${q[0] + 7} ${q[1]}Z"/>`).join('')}</g>`;
    if (sp === 'unicorn' || (sp === 'custom' && st >= 3)) s += `<path d="M110 34L120 ${-2 - st * 3}L130 34Q120 40 110 34Z" fill="#ffd56b"/><path d="M112 26l15-5M114 16l10-4" stroke="#e09a35" stroke-width="2.5"/>`;
    if (sp === 'unicorn') s += `<path d="M104 34C70 26 44 50 44 92 44 116 36 126 30 132 50 136 64 120 64 98 66 74 82 60 112 56 124 50 118 36 104 34Z" fill="${P.d}"/><path d="M98 40C72 40 56 62 55 92 55 108 50 120 46 126 60 120 62 108 63 98 66 74 82 58 104 54Z" fill="#ffc65c"/>`;
    // cara
    const eye = (x) => mood === 'joy' ? `<path d="M${x - 14} 98q14-20 28 0" stroke="#2a2140" stroke-width="6" fill="none" stroke-linecap="round"/>`
      : `<g class="eye"><ellipse cx="${x}" cy="94" rx="15" ry="18" fill="#241c3a"/><ellipse cx="${x}" cy="98" rx="11" ry="12.5" fill="${P.eye}"/><ellipse cx="${x}" cy="${mood === 'think' ? 91 : 95}" rx="6.5" ry="8.5" fill="#241c3a"/><circle cx="${x + 5}" cy="86" r="5" fill="#fff"/><circle cx="${x - 5}" cy="102" r="2.6" fill="#fff" opacity=".85"/></g>`;
    s += eye(88) + eye(152);
    if (mood === 'think') s += `<path d="M76 68q12-8 24-2M140 62q12-6 24 4" stroke="${P.b}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<g fill="#ff7a90" opacity=".4"><ellipse cx="68" cy="116" rx="10" ry="6"/><ellipse cx="172" cy="116" rx="10" ry="6"/></g>`;
    s += sp === 'dragon' ? `<g fill="${P.b}"><circle cx="112" cy="114" r="3"/><circle cx="128" cy="114" r="3"/></g>` : `<path d="M113 112h14q-1 8-7 9-6-1-7-9z" fill="${sp === 'unicorn' ? '#e39ab5' : '#3a2638'}"/>`;
    s += mood === 'joy' ? `<path d="M104 124q16 22 32 0z" fill="#7a2a3c"/><path d="M112 131q8 8 16 0z" fill="#ff8a94"/>` : mood === 'think' ? `<ellipse cx="120" cy="130" rx="4.5" ry="5" fill="#7a2a3c"/>` : `<path d="M108 125q6 8 12 1 6 7 12-1" stroke="#3a2638" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    if (sp === 'cat') s += `<g stroke="#fff" stroke-width="2" opacity=".8"><path d="M70 122l-28-4M70 128l-26 6M170 122l28-4M170 128l26 6"/></g>`;
    if (st >= 2) s += `<path d="M120 60l5 9 10 2-7 7 1 10-9-5-9 5 1-10-7-7 10-2z" fill="${P.d}" stroke="#fff" stroke-width="1.5"/>`;
    // accesorios
    if (has('bufanda')) s += `<path d="M78 146C100 162 140 162 162 146L166 160C140 178 100 178 74 160Z" fill="#ff6b57"/><path d="M138 164l18 40 14-6-16-38z" fill="#e14f43"/><path d="M147 184l14-6M151 193l14-6" stroke="#ffd35c" stroke-width="3"/>`;
    if (has('collar')) s += `<path d="M80 148C104 164 136 164 160 148" stroke="#ffc24b" stroke-width="7" fill="none"/><path d="M120 158l12 12-12 16-12-16z" fill="#57d6d0" stroke="#fff" stroke-width="2"/>`;
    if (has('capa')) s = s.replace('<path d="M76 236C62', `<path d="M84 146C50 170 44 220 40 240 90 252 150 252 200 240 196 220 190 170 156 146Z" fill="#7a2f63"/><path d="M76 236C62`) + `<path d="M84 146q36 22 72 0l-4 12q-32 16-64 0z" fill="#7a2f63"/><circle cx="120" cy="160" r="7" fill="#ffc24b"/>`;
    if (has('gafas')) s += `<g fill="#bfefff" fill-opacity=".25" stroke="#2a2140" stroke-width="5"><circle cx="88" cy="95" r="23"/><circle cx="152" cy="95" r="23"/><path d="M111 93q9-7 18 0" fill="none"/></g>`;
    if (has('gorro')) s += `<g transform="rotate(-8 120 30)"><ellipse cx="120" cy="36" rx="62" ry="13" fill="#23306b"/><path d="M80 34C92 0 110-24 146-34 140-14 152 10 160 34 140 44 100 44 80 34Z" fill="#33469a"/><path d="M82 28c24 10 52 10 76 0l2 8c-26 10-54 10-80 0z" fill="#ffc24b"/><path d="M118-4l4 7 8 1-6 5 1 8-7-4-7 4 1-8-6-5 8-1z" fill="#ffe08a"/></g>`;
    if (has('corona')) s += `<path d="M84 40L78 6 102 22 120-4 138 22 162 6 156 40Q120 52 84 40Z" fill="#ffc24b" stroke="#d98f1f" stroke-width="2"/><g fill="#ff6b57"><circle cx="120" cy="32" r="5"/><circle cx="98" cy="30" r="4" fill="#57d6d0"/><circle cx="142" cy="30" r="4" fill="#57d6d0"/></g>`;
    if (has('flores')) s += `<g>${[[78, 48, '#ff7fa5'], [98, 34, '#ffd35c'], [120, 28, '#ff8f6b'], [142, 34, '#8fd3ff'], [162, 48, '#ff7fa5']].map((q) => `<g transform="translate(${q[0]} ${q[1]})" fill="${q[2]}"><circle cx="0" cy="-7" r="6"/><circle cx="7" cy="-2" r="6"/><circle cx="4" cy="6" r="6"/><circle cx="-4" cy="6" r="6"/><circle cx="-7" cy="-2" r="6"/><circle r="4" fill="#fff6d0"/></g>`).join('')}</g>`;
    if (has('auriculares')) s += `<path d="M54 96C46 18 194 18 186 96" stroke="#2a2f55" stroke-width="9" fill="none"/><rect x="40" y="82" width="22" height="40" rx="10" fill="#ff6b57"/><rect x="178" y="82" width="22" height="40" rx="10" fill="#ff6b57"/>`;
    const k = 0.82 + st * 0.06;
    return `<svg class="pet ${mood}" viewBox="0 -44 240 300" role="img" aria-label="${P.name}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${120 - 120 * k} ${250 - 250 * k}) scale(${k})"><g class="petbody">${s}</g></g></svg>`;
  }

  /* ---------- Personaje ---------- */
  const SKIN = ['#ffe0c7', '#f5c49c', '#dc9e6e', '#a96a43', '#6f412a'];
  const HAIR = ['#2b1d1a', '#6b3d22', '#b4682e', '#e8b04b', '#c8453b', '#3f7fc4', '#d45f9e'];
  const CLOAK = [['#d9483f', '#a42f35'], ['#1f8f86', '#146766'], ['#3b56b5', '#273b86'], ['#e08a24', '#b0641a'], ['#7a3b86', '#562562'], ['#3f8f4a', '#2b6636']];
  function hero(o) {
    const sk = SKIN[o.skin || 0], hr = HAIR[o.hairc == null ? 1 : o.hairc], C = CLOAK[o.cloak || 0], hs = o.hair || 0;
    const back = [
      `<path d="M44 60C30 100 34 130 44 146 60 152 100 152 116 146 126 130 130 100 116 60Z" fill="${hr}"/>`,
      `<path d="M116 52C150 56 152 100 138 134 132 124 122 126 118 118 128 98 122 78 108 68Z" fill="${hr}"/>`,
      `<circle cx="36" cy="66" r="20" fill="${hr}"/><circle cx="124" cy="66" r="20" fill="${hr}"/>`,
      `<path d="M38 66C32 90 38 102 48 108H112C122 102 128 90 122 66Z" fill="${hr}"/>`,
      `<g fill="${hr}">${[[40, 50], [34, 72], [42, 92], [120, 50], [126, 72], [118, 92], [60, 32], [80, 26], [100, 32]].map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="21"/>`).join('')}</g>`][hs];
    const front = hs === 4 ? `<path d="M46 62C48 40 64 32 80 32S112 40 114 62C104 48 92 46 80 48 66 46 56 50 46 62Z" fill="${hr}"/>` :
      `<path d="M42 74C38 40 58 22 82 22S124 42 118 74C114 60 106 52 98 48 88 58 66 58 54 54 48 60 44 66 42 74Z" fill="${hr}"/>`;
    return `<svg class="hero" viewBox="0 0 160 250" role="img" aria-label="Tu personaje" xmlns="http://www.w3.org/2000/svg"><ellipse cx="80" cy="242" rx="44" ry="7" fill="#000" opacity=".18"/>${back}<path d="M50 120C30 160 24 200 22 224 40 232 120 232 138 224 136 200 130 160 110 120Z" fill="${C[1]}"/><path d="M64 190l-2 46h16l4-44 4 44h16l-4-46Z" fill="#3a3560"/><path d="M58 228h22v10H54q-2-8 4-10zM82 228h22q6 2 4 10H82z" fill="#6b3a28"/><path d="M58 122C52 150 52 180 54 200H106C108 180 108 150 102 122Z" fill="#f7efe0"/><path d="M54 170h52v9H54z" fill="#8a4f32"/><rect x="74" y="168" width="12" height="13" rx="2" fill="#ffc24b"/><path d="M58 122C44 132 36 158 38 180l12 2C52 162 56 150 64 140Z" fill="#f7efe0"/><circle cx="44" cy="184" r="8" fill="${sk}"/><path d="M102 122C118 130 128 146 132 160l-10 7C114 152 106 146 98 142Z" fill="#f7efe0"/><circle cx="129" cy="166" r="8" fill="${sk}"/><path d="M129 72V240" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><circle cx="129" cy="62" r="24" fill="#ffd56b" opacity=".3" class="aura"/><path d="M129 44l9 14-9 16-9-16z" fill="#ffe08a" stroke="#fff" stroke-width="2"/><path d="M48 124C60 114 100 114 112 124L116 142C96 134 64 134 44 142Z" fill="${C[0]}"/><path d="M44 142C38 160 34 180 30 200 28 212 26 218 22 224L40 228C44 196 50 166 58 138Z" fill="${C[0]}"/><circle cx="80" cy="132" r="6" fill="#ffc24b"/><rect x="72" y="104" width="16" height="18" fill="${sk}"/><path d="M46 74C46 44 60 34 80 34S114 44 114 74 98 114 80 114 46 104 46 74Z" fill="${sk}"/>${front}<g fill="#2b2140"><ellipse cx="66" cy="80" rx="5" ry="6.5"/><ellipse cx="94" cy="80" rx="5" ry="6.5"/></g><g fill="#fff"><circle cx="68" cy="77" r="2"/><circle cx="96" cy="77" r="2"/></g><path d="M59 69q7-4 13-1M88 68q7-3 13 1" stroke="${hr}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M72 96q8 8 16 0" stroke="#9a3f3f" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#ff7a70" opacity=".35"><circle cx="58" cy="92" r="6"/><circle cx="102" cy="92" r="6"/></g></svg>`;
  }

  /* ---------- Objetos contables (40×40) ---------- */
  const SYM = {
    animales: '<path d="M20 34c-9 0-13-4-12-9s7-9 12-9 11 4 12 9-3 9-12 9z"/><ellipse cx="8" cy="16" rx="4" ry="5.5"/><ellipse cx="15.500" cy="9" rx="4" ry="6"/><ellipse cx="24.500" cy="9" rx="4" ry="6"/><ellipse cx="32" cy="16" rx="4" ry="5.500"/>',
    fantasia: '<path d="M20 3l11 11-11 23L9 14z"/><path d="M20 3l4 11-4 23-4-23z" fill="#fff" opacity=".45"/>',
    musica: '<path d="M14 6l20-3v22a6 5 0 1 1-4-5V11l-12 2v17a6 5 0 1 1-4-5z"/>',
    deportes: '<circle cx="20" cy="20" r="16"/><path d="M20 12l8 6-3 9H15l-3-9zM20 4v8M28 18l7-3M25 27l4 7M15 27l-4 7M12 18l-7-3" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="2" stroke-opacity=".7"/>',
    moda: '<circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="11" fill="#fff" opacity=".25"/><g fill="#173049"><circle cx="16" cy="16" r="2.600"/><circle cx="24" cy="16" r="2.600"/><circle cx="16" cy="24" r="2.600"/><circle cx="24" cy="24" r="2.600"/></g>',
    naturaleza: '<path d="M6 34C4 14 16 4 35 5 36 24 26 36 9 31z"/><path d="M6 35C12 24 20 16 29 11" stroke="#fff" stroke-width="2.400" fill="none" opacity=".7"/>',
    misterios: '<path d="M13 5a10 10 0 1 0 5 18l3 3h4v4h4v4h7v-7L23 17A10 10 0 0 0 13 5z"/><circle cx="12" cy="13" r="3.500" fill="#fff" opacity=".8"/>',
    videojuegos: '<path d="M10 11h20c7 0 9 20 4 21-4 1-6-6-9-6H15c-3 0-5 7-9 6C1 31 3 11 10 11z"/><path d="M12 15v8M8 19h8" stroke="#fff" stroke-width="3"/><g fill="#fff"><circle cx="26" cy="21" r="2.300"/><circle cx="30" cy="16.500" r="2.300"/></g>',
    cocina: '<circle cx="20" cy="20" r="16"/><g fill="#5b2f1d"><circle cx="14" cy="14" r="2.800"/><circle cx="25" cy="12" r="2.400"/><circle cx="28" cy="22" r="2.800"/><circle cx="18" cy="25" r="2.800"/><circle cx="11" cy="22" r="2"/></g>',
    espacio: '<circle cx="20" cy="20" r="11"/><path d="M4 26C2 20 36 6 38 13 39 20 8 32 4 26z" fill="none" stroke="#7a3b86" stroke-width="3.400"/>'
  };
  const SYMC = { animales: '#e0673f', fantasia: '#19a7a0', musica: '#3b63c9', deportes: '#e0552f', moda: '#d4497a', naturaleza: '#2f9c5a', misterios: '#c98a12', videojuegos: '#5560cc', cocina: '#c9853f', espacio: '#e08a24' };
  const sym = (k, x, y, sz, c) => `<svg x="${x}" y="${y}" width="${sz}" height="${sz}" viewBox="0 0 40 40" fill="${c || SYMC[k]}">${SYM[k]}</svg>`;

  /* ---------- Iconos y tesoros ---------- */
  const I = {
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', lab: '<path d="M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 15h10"/>', paw: '<path d="M12 20c-5 0-6-3-5-5s3-4 5-4 4 2 5 4 0 5-5 5zM5 11V9M9 7V5M15 7V5M19 11V9"/>', games: '<path d="M4 8h16v11H4zM8 8V5h8v3M8 13h4M10 11v4M16 13h.01"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1 2 1 2.500h6c0-.5 0-1.500 1-2.500A6 6 0 0 0 12 3z"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 7q3.500 5 0 10"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6"/>', repeat: '<path d="M4 12a8 8 0 1 1 3 6M4 20v-5h5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 13l5 5L20 7"/>', del: '<path d="M8 6h12v12H8l-5-6zM12 10l4 4M16 10l-4 4"/>', family: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.300"/><path d="M3 20c0-5 10-5 10 0M14 20c0-4 7-4 7 0"/>', rot: '<path d="M5 9a8 8 0 0 1 14 0M19 4v5h-5M19 15a8 8 0 0 1-14 0M5 20v-5h5"/>', star: '<path d="M12 3l2.700 6 6.300.6-4.800 4.300 1.400 6.300L12 17l-5.600 3.200 1.400-6.300L3 9.600 9.300 9z"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>', play: '<path d="M8 5l11 7-11 7z"/>'
  };
  const icon = (k, s) => `<svg class="ic" width="${s || 24}" height="${s || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  const coin = (s) => `<svg class="ic" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc24b" stroke="#c98412" stroke-width="2"/><path d="M12 6l1.700 4.100 4.300.4-3.300 2.900 1 4.300L12 15.400 8.300 17.700l1-4.300L6 10.500l4.300-.4z" fill="#fff4c9"/></svg>`;
  const T = [
    ['Brújula de bruma', '<circle cx="32" cy="34" r="22" fill="#c98412"/><circle cx="32" cy="34" r="17" fill="#e9fbf4"/><path d="M32 20l5 14-5 14-5-14z" fill="#e0552f"/><path d="M27 34h10l-5 14z" fill="#24405e"/><rect x="28" y="4" width="8" height="8" rx="4" fill="#c98412"/>'],
    ['Pluma de fénix', '<path d="M12 56C16 30 28 10 54 6 54 32 40 46 18 50z" fill="#ff7a4a"/><path d="M20 46C24 32 34 18 54 6 50 24 40 38 22 45z" fill="#ffc24b"/><path d="M10 58C18 40 30 26 44 16" stroke="#8a2f2a" stroke-width="2.500" fill="none"/>'],
    ['Seta luminosa', '<path d="M26 56c2-12 2-18 1-24h10c-1 6-1 12 1 24z" fill="#fff1d6"/><path d="M8 34C10 8 54 8 56 34 40 42 24 42 8 34z" fill="#19a7a0"/><g fill="#c9fff2"><circle cx="22" cy="24" r="4"/><circle cx="36" cy="18" r="3"/><circle cx="44" cy="28" r="4"/></g>'],
    ['Bellota de cobre', '<path d="M18 28h28c0 18-8 26-14 30-6-4-14-12-14-30z" fill="#d98a4a"/><path d="M12 28C12 12 52 12 52 28z" fill="#7a4327"/><path d="M32 14V5" stroke="#7a4327" stroke-width="5"/>'],
    ['Caracola cantora', '<path d="M8 44C8 20 26 8 44 14 60 20 58 44 42 46 30 47 26 34 36 30" fill="#ffd9c2" stroke="#e0705a" stroke-width="4"/><path d="M8 44c10 14 26 14 34 2z" fill="#ff9d8a"/>'],
    ['Perla del alba', '<path d="M6 34C12 58 52 58 58 34z" fill="#3b8fb0"/><circle cx="32" cy="32" r="12" fill="#fff6e6"/><circle cx="28" cy="28" r="4" fill="#fff"/><path d="M6 32C12 8 52 8 58 32 44 22 20 22 6 32z" fill="#5fb9cf"/>'],
    ['Mapa doblado', '<path d="M8 14l16-6 16 6 16-6v42l-16 6-16-6-16 6z" fill="#ffe3a8"/><path d="M24 8v42M40 14v42" stroke="#d9a45c" stroke-width="2"/><path d="M14 40q8-14 18-8t18-12" stroke="#e0552f" stroke-width="3" stroke-dasharray="5 4" fill="none"/>'],
    ['Botella con mensaje', '<path d="M26 6h12v12c8 4 10 10 10 18v18q0 4-4 4H20q-4 0-4-4V36c0-8 2-14 10-18z" fill="#8fdccb"/><rect x="25" y="3" width="14" height="8" rx="2" fill="#b0713f"/><path d="M24 34h16v16H24z" fill="#fff3d6"/>'],
    ['Escama de dragón', '<path d="M32 4C54 14 56 40 32 60 8 40 10 14 32 4z" fill="#d9483f"/><path d="M32 4C44 18 44 40 32 60 40 36 38 18 32 4z" fill="#ff9d5c"/>'],
    ['Huevo de ámbar', '<path d="M32 5C48 5 54 28 54 38 54 52 44 60 32 60S10 52 10 38C10 28 16 5 32 5z" fill="#f0a23c"/><path d="M13 30l9 6 9-7 9 7 11-6" stroke="#fff0c2" stroke-width="4" fill="none"/>'],
    ['Cristal de lava', '<path d="M14 58L8 30 22 6 34 26 32 58z" fill="#ff6a3d"/><path d="M32 58l2-32 12-10 12 20-8 22z" fill="#ffb04a"/><path d="M22 6l12 20-2 32L20 30z" fill="#fff" opacity=".3"/>'],
    ['Cuerno del viento', '<path d="M6 20C28 14 48 26 58 54 44 50 38 40 30 38 18 36 10 32 6 20z" fill="#f2e3c2"/><path d="M6 20l6 12 6-14zM40 30l-6 10" stroke="#c98412" stroke-width="4" fill="#ffc24b"/>'],
    ['Llave de luna', '<path d="M22 6a16 16 0 1 0 8 28l22 22 6-6-6-6 4-4-6-6-4 4-10-10A16 16 0 0 0 22 6z" fill="#b9c9ff"/><circle cx="20" cy="22" r="7" fill="#33469a"/>'],
    ['Reloj sin prisa', '<circle cx="32" cy="36" r="22" fill="#e9eefc" stroke="#c98412" stroke-width="5"/><circle cx="25" cy="33" r="2.500" fill="#24405e"/><circle cx="39" cy="33" r="2.500" fill="#24405e"/><path d="M24 42q8 7 16 0" stroke="#24405e" stroke-width="3" fill="none"/><rect x="28" y="4" width="8" height="10" rx="3" fill="#c98412"/>'],
    ['Pergamino estelar', '<path d="M12 10h36v40H12z" fill="#ffe9bd"/><rect x="6" y="5" width="48" height="9" rx="4" fill="#c98412"/><rect x="6" y="48" width="48" height="9" rx="4" fill="#c98412"/><path d="M30 20l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#33469a"/>'],
    ['Corona de lumbre', '<path d="M10 50L6 18l14 12L32 8l12 22 14-12-4 32z" fill="#ffc24b"/><path d="M10 50h44v7H10z" fill="#d98f1f"/><circle cx="32" cy="38" r="5" fill="#d9483f"/>']
  ];
  const treasure = (i, s, off) => `<svg width="${s || 64}" height="${s || 64}" viewBox="0 0 64 64" aria-hidden="true"${off ? ' style="filter:brightness(0);opacity:.16"' : ''}>${T[i][1]}</svg>`;
  const lantern = (lv, s) => { const c = ['#8794a8', '#cfe3ff', '#ffe08a', '#ffc24b', '#ffb02e'][lv]; return `<svg width="${s || 40}" height="${Math.round((s || 40) * 1.3)}" viewBox="0 0 40 52" aria-hidden="true">${lv ? `<circle cx="20" cy="28" r="${10 + lv * 2.500}" fill="${c}" opacity=".45"/>` : ''}<path d="M14 10a6 6 0 0 1 12 0" fill="none" stroke="#24314d" stroke-width="3"/><path d="M10 14h20l3 6H7z" fill="#24314d"/><path d="M9 20h22l-2 22H11z" fill="${lv ? c : '#56657d'}"/><path d="M9 20h7l1 22h-6z" fill="#fff" opacity=".3"/><path d="M20 24q6 7 0 14-6-7 0-14z" fill="${lv ? '#fff8dc' : '#76849a'}"/><path d="M8 42h24v5H8z" fill="#24314d"/></svg>`; };
  const logo = () => `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs>${grad('lg', [[0, '#0b5b63'], [1, '#0a1b40']])}${rad('lr', [[0, '#ffe08a', 0.95], [1, '#ffc24b', 0]])}</defs><rect width="512" height="512" fill="url(#lg)"/><circle cx="256" cy="262" r="210" fill="url(#lr)"/><g transform="translate(116 74) scale(7)"><path d="M14 10a6 6 0 0 1 12 0" fill="none" stroke="#0b1a3a" stroke-width="3"/><path d="M10 14h20l3 6H7z" fill="#0b1a3a"/><path d="M9 20h22l-2 22H11z" fill="#ffc24b"/><path d="M9 20h7l1 22h-6z" fill="#fff" opacity=".35"/><path d="M15 26l10 10M25 26l-10 10" stroke="#0b1a3a" stroke-width="4" stroke-linecap="round"/><path d="M8 42h24v5H8z" fill="#0b1a3a"/></g></svg>`;

  AQ.art = { scene, pet, hero, sym, icon, coin, treasure, lantern, logo, cloud, PET, HUES, PATTERNS, EARS, SKIN, HAIR, CLOAK, SYM, SYMC, TREASURES: T.map((t) => t[0]), WORLD_NAMES: ['El bosque de los números', 'La isla de los tesoros', 'El valle de los dragones', 'El castillo de los números mágicos'] };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
