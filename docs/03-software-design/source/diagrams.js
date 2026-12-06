/* Diagrams for the Software Design Description (CLN-SDD-001).
   Every diagram is plain SVG drawn at load time in a 640-unit-wide space,
   so the figures stay sharp in the PDF and can be edited here as code. */
window.SDD = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    ink: '#1f2328', line: '#2a2f37', navy: '#17324d', soft: '#56606b', faint: '#8c96a3',
    fill: '#f3f5f8', head: '#e5ebf2', pkg: '#f8f9fb', pkgLine: '#b8c2ce', white: '#ffffff',
    fut: '#9aa3ae', note: '#fffaf0', noteLine: '#c8a96a', shadow: '#d6dde6'
  };
  const F = '"IBM Plex Sans", sans-serif';
  const M = '"IBM Plex Mono", monospace';
  const cv = document.createElement('canvas').getContext('2d');
  const tw = (s, size = 10, weight = 400, fam = F, it = false) => {
    cv.font = `${it ? 'italic ' : ''}${weight} ${size}px ${fam}`;
    return cv.measureText(s).width;
  };
  const warn = (m) => { (window.SDD_WARN = window.SDD_WARN || []).push(m); };

  /* ---------- primitives ---------- */
  function el(tag, a, p) {
    const e = document.createElementNS(NS, tag);
    for (const k in a) if (a[k] !== undefined && a[k] !== null) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function T(p, x, y, s, o = {}) {
    const t = el('text', {
      x, y, 'font-size': o.size || 10, 'font-weight': o.weight || 400, 'font-family': o.fam || F,
      'text-anchor': o.anchor || 'start', fill: o.fill || C.ink, 'font-style': o.it ? 'italic' : null,
      'dominant-baseline': 'central', 'letter-spacing': o.ls || null
    }, p);
    t.textContent = s;
    return t;
  }
  function wrap(s, max, size = 10, weight = 400, fam = F) {
    const out = [];
    String(s).split('\n').forEach(part => {
      if (!max) { out.push(part); return; }
      let cur = '';
      part.split(' ').forEach(w => {
        const t = cur ? cur + ' ' + w : w;
        if (!cur || tw(t, size, weight, fam) <= max) cur = t; else { out.push(cur); cur = w; }
      });
      out.push(cur);
    });
    return out;
  }
  // block of lines centred vertically on cy
  function TB(p, x, cy, s, o = {}) {
    const size = o.size || 10, lh = o.lh || size * 1.28;
    const ls = wrap(s, o.max, size, o.weight || 400, o.fam || F);
    const y0 = cy - (ls.length - 1) * lh / 2;
    ls.forEach((l, i) => T(p, x, y0 + i * lh, l, Object.assign({ anchor: 'middle' }, o)));
    return ls.length * lh;
  }
  // block of lines starting at yTop
  function TL(p, x, yTop, s, o = {}) {
    const size = o.size || 10, lh = o.lh || size * 1.28;
    const ls = wrap(s, o.max, size, o.weight || 400, o.fam || F);
    ls.forEach((l, i) => T(p, x, yTop + lh / 2 + i * lh, l, o));
    return ls.length * lh;
  }
  function L(p, pts, o = {}) {
    const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    const f = o.fut ? '-f' : '';
    return el('path', {
      d, fill: 'none', stroke: o.stroke || (o.fut ? C.fut : C.line), 'stroke-width': o.w || 1,
      'stroke-dasharray': o.dash ? (o.dash === true ? '4 3' : o.dash) : null,
      'stroke-linejoin': 'round',
      'marker-end': o.end ? `url(#m-${o.end}${(o.end === 'arr' || o.end === 'open') ? f : ''})` : null,
      'marker-start': o.start ? `url(#m-${o.start})` : null
    }, p);
  }
  // text with a white halo box behind it
  function label(p, x, y, s, o = {}) {
    const size = o.size || 8.6, weight = o.weight || 400, lh = size * 1.25;
    const ls = wrap(s, o.max, size, weight, o.fam || F);
    const w = Math.max(...ls.map(l => tw(l, size, weight, o.fam || F, o.it)));
    const h = ls.length * lh;
    const anchor = o.anchor || 'middle';
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    if (o.bg !== false) el('rect', { x: x0 - 2, y: y - h / 2 - 1, width: w + 4, height: h + 2, fill: C.white, opacity: 0.94 }, p);
    ls.forEach((l, i) => T(p, x, y - h / 2 + lh / 2 + i * lh, l, { size, anchor, fill: o.fill || C.soft, it: o.it, weight, fam: o.fam }));
    return { w, h };
  }
  function note(p, x, y, w, txt, o = {}) {
    const size = o.size || 8.4, lh = size * 1.3;
    const ls = wrap(txt, w - 14, size);
    const h = ls.length * lh + 10;
    el('path', { d: `M${x},${y} H${x + w - 9} L${x + w},${y + 9} V${y + h} H${x} Z`, fill: C.note, stroke: C.noteLine, 'stroke-width': 0.9 }, p);
    el('path', { d: `M${x + w - 9},${y} V${y + 9} H${x + w}`, fill: 'none', stroke: C.noteLine, 'stroke-width': 0.9 }, p);
    ls.forEach((l, i) => T(p, x + 7, y + 5 + lh / 2 + i * lh, l, { size, fill: C.ink, weight: (o.boldFirst && i === 0) ? 600 : 400 }));
    return { x, y, w, h, kind: 'rect', cx: x + w / 2, cy: y + h / 2 };
  }

  /* ---------- geometry ---------- */
  function exitPt(S, p, d) {
    if (S.kind === 'circle') {
      const ox = p[0] - S.cx, oy = p[1] - S.cy, b = ox * d[0] + oy * d[1], c = ox * ox + oy * oy - S.r * S.r;
      const t = -b + Math.sqrt(Math.max(0, b * b - c));
      return [p[0] + d[0] * t, p[1] + d[1] * t];
    }
    if (S.kind === 'ell') {
      const dx = d[0], dy = d[1];
      const t = 1 / Math.sqrt((dx * dx) / (S.rx * S.rx) + (dy * dy) / (S.ry * S.ry));
      return [S.cx + dx * t, S.cy + dy * t];
    }
    let t = Infinity;
    if (d[0] > 1e-9) t = Math.min(t, (S.x + S.w - p[0]) / d[0]);
    if (d[0] < -1e-9) t = Math.min(t, (S.x - p[0]) / d[0]);
    if (d[1] > 1e-9) t = Math.min(t, (S.y + S.h - p[1]) / d[1]);
    if (d[1] < -1e-9) t = Math.min(t, (S.y - p[1]) / d[1]);
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  }
  function pt(S, toward) {
    if (S.kind === 'pt') return [S.x, S.y];
    const dx = toward[0] - S.cx, dy = toward[1] - S.cy, l = Math.hypot(dx, dy) || 1;
    return exitPt(S, [S.cx, S.cy], [dx / l, dy / l]);
  }
  const ctr = (S) => S.kind === 'pt' ? [S.x, S.y] : [S.cx, S.cy];

  /* ---------- shared marker definitions ---------- */
  function defs() {
    if (document.getElementById('sdd-defs')) return;
    const s = el('svg', { id: 'sdd-defs', width: 0, height: 0, style: 'position:absolute;width:0;height:0;overflow:hidden' });
    document.body.prepend(s);
    const d = el('defs', {}, s);
    const mk = (id, path, w, h, rx, ry, fill, stroke, start) => {
      const m = el('marker', {
        id, viewBox: `0 0 ${w} ${h}`, refX: rx, refY: ry, markerWidth: w, markerHeight: h,
        markerUnits: 'userSpaceOnUse', orient: start ? 'auto-start-reverse' : 'auto', style: 'overflow:visible'
      }, d);
      el('path', { d: path, fill, stroke, 'stroke-width': 1, 'stroke-linejoin': 'miter' }, m);
    };
    mk('m-arr', 'M0,0 L9,3.5 L0,7 z', 9, 7, 9, 3.5, C.line, 'none');
    mk('m-arr-f', 'M0,0 L9,3.5 L0,7 z', 9, 7, 9, 3.5, C.fut, 'none');
    mk('m-open', 'M0.5,0.5 L9,4 L0.5,7.5', 10, 8, 9, 4, 'none', C.line);
    mk('m-open-f', 'M0.5,0.5 L9,4 L0.5,7.5', 10, 8, 9, 4, 'none', C.fut);
    mk('m-tri', 'M1,1 L13,7 L1,13 z', 14, 14, 13, 7, C.white, C.line);
    mk('m-dia', 'M1,6 L8,1 L15,6 L8,11 z', 16, 12, 15, 6, C.line, C.line, true);
  }

  /* ---------- reusable UML shapes ---------- */
  function actor(g, x, y, name, o = {}) {
    const s = C.line;
    el('circle', { cx: x, cy: y, r: 7, fill: C.white, stroke: s, 'stroke-width': 1.1 }, g);
    L(g, [[x, y + 7], [x, y + 27]]);
    L(g, [[x - 12, y + 14], [x + 12, y + 14]]);
    L(g, [[x - 10, y + 41], [x, y + 27], [x + 10, y + 41]]);
    TL(g, x, y + 46, name, { size: 9.5, weight: 600, anchor: 'middle', max: o.max || 90, lh: 11.5 });
    return { kind: 'pt', x: x + (o.left ? -14 : 14), y: y + 18 };
  }
  function uc(g, cx, cy, id, name, o = {}) {
    const rx = o.rx || 80, ry = o.ry || 19;
    el('ellipse', { cx, cy, rx, ry, fill: C.white, stroke: C.line, 'stroke-width': 1 }, g);
    T(g, cx, cy - 7, id, { size: 7.4, anchor: 'middle', fill: C.faint, weight: 500 });
    T(g, cx, cy + 5, name, { size: 9.1, anchor: 'middle', weight: 500 });
    if (tw(name, 9.1, 500) > rx * 2 - 16) warn('use case label too wide: ' + name);
    return { kind: 'ell', cx, cy, rx, ry };
  }
  function sysBox(g, x, y, w, h, name, o = {}) {
    el('rect', { x, y, width: w, height: h, fill: C.white, stroke: C.line, 'stroke-width': 1.1 }, g);
    T(g, x + w / 2, y + 10, '«system»', { size: 7.6, anchor: 'middle', fill: C.soft });
    TL(g, x + w / 2, y + 16, name, { size: 9, weight: 600, anchor: 'middle', max: w - 8, lh: 11 });
    return { kind: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  }
  function boundary(g, x, y, w, h, title) {
    el('rect', { x, y, width: w, height: h, fill: 'none', stroke: C.navy, 'stroke-width': 1.3 }, g);
    T(g, x + w / 2, y + 13, title, { size: 9.6, weight: 700, anchor: 'middle', fill: C.navy });
  }
  function pkg(g, x, y, w, h, name) {
    el('rect', { x, y, width: w, height: h, rx: 3, fill: C.pkg, stroke: C.pkgLine, 'stroke-dasharray': '3 2' }, g);
    T(g, x + 8, y + 10, name, { size: 8.2, weight: 600, fill: C.soft });
  }
  // an actor's line meets a use case at the side of the oval that faces the actor,
  // so lines from one actor to a column of use cases never cut through the other ovals
  function side(E, P) {
    if (E.kind === 'ell' && P.kind === 'pt' && Math.abs(P.x - E.cx) > E.rx) return [E.cx + Math.sign(P.x - E.cx) * E.rx, E.cy];
    return null;
  }
  function assoc(g, A, B, o = {}) {
    const a = side(A, B) || pt(A, ctr(B)), b = side(B, A) || pt(B, ctr(A));
    L(g, [a, b], o);
  }
  function rel(g, A, B, kind, o = {}) {
    const via = o.via || [];
    const a = pt(A, via.length ? via[0] : ctr(B));
    const b = pt(B, via.length ? via[via.length - 1] : ctr(A));
    L(g, [a, ...via, b], { dash: '4 3', end: 'open' });
    const m = o.lp || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (o.ldy !== undefined ? o.ldy : -9)];
    label(g, m[0], m[1], `«${kind}»` + (o.cond ? ' ' + o.cond : ''), { size: 7.9, fill: C.soft, anchor: o.la || 'middle', max: o.lmax });
  }
  function cls(g, x, y, w, sp) {
    const attrs = sp.attrs || [], ops = sp.ops || [];
    const hh = sp.st ? 32 : 22, lh = 12.2, pad = 5;
    const ah = attrs.length ? attrs.length * lh + pad * 2 - 2 : 8;
    const oh = sp.noOps ? 0 : (ops.length ? ops.length * lh + pad * 2 - 2 : 8);
    const h = hh + ah + oh;
    const stroke = sp.fut ? C.fut : C.line;
    el('rect', { x, y, width: w, height: h, fill: C.white, stroke, 'stroke-width': 1 }, g);
    el('rect', { x, y, width: w, height: hh, fill: sp.fill || C.head, stroke, 'stroke-width': 1 }, g);
    if (sp.st) T(g, x + w / 2, y + 10, `«${sp.st}»`, { size: 7.8, anchor: 'middle', fill: C.soft });
    T(g, x + w / 2, y + (sp.st ? 22 : 11.5), sp.name, { size: 10, weight: 700, anchor: 'middle', fill: C.navy, it: sp.it });
    if (tw(sp.name, 10, 700) > w - 8) warn('class name too wide: ' + sp.name);
    let cy = y + hh + pad + lh / 2 - 1;
    attrs.forEach(a => {
      T(g, x + 6, cy, a, { size: 8.5, fam: M });
      if (tw(a, 8.5, 400, M) > w - 10) warn('attribute too wide: ' + sp.name + ' / ' + a);
      cy += lh;
    });
    const yo = y + hh + ah;
    if (!sp.noOps) {
      L(g, [[x, yo], [x + w, yo]], { stroke });
      let oy = yo + pad + lh / 2 - 1;
      ops.forEach(o => {
        T(g, x + 6, oy, o, { size: 8.5, fam: M });
        if (tw(o, 8.5, 400, M) > w - 10) warn('operation too wide: ' + sp.name + ' / ' + o);
        oy += lh;
      });
    }
    return { kind: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2, top: y, bottom: y + h, left: x, right: x + w };
  }
  function node3d(g, x, y, w, h, title, st, o = {}) {
    const d = 8, s = o.fut ? C.fut : C.line, dash = o.fut ? '4 3' : null;
    el('path', { d: `M${x},${y + d} L${x + d},${y} H${x + w + d} V${y + h - d} L${x + w},${y + h}`, fill: '#e3e9f0', stroke: s, 'stroke-dasharray': dash }, g);
    L(g, [[x + w, y + d], [x + w + d, y]], { stroke: s, dash });
    el('rect', { x, y: y + d, width: w, height: h - d, fill: o.fill || C.fill, stroke: s, 'stroke-dasharray': dash }, g);
    if (st) T(g, x + 8, y + d + 10, `«${st}»`, { size: 7.8, fill: C.soft });
    T(g, x + 8, y + d + (st ? 23 : 12), title, { size: 10, weight: 700, fill: o.fut ? C.fut : C.navy });
    return { kind: 'rect', x, y: y + d, w, h: h - d, cx: x + w / 2, cy: y + d + (h - d) / 2 };
  }
  function comp(g, x, y, w, h, title, sub, o = {}) {
    const s = o.fut ? C.fut : C.line, dash = o.fut ? '4 3' : null;
    el('rect', { x, y, width: w, height: h, fill: o.fill || C.white, stroke: s, 'stroke-dasharray': dash }, g);
    if (!o.noIcon) {
      const ix = x + w - 13, iy = y + 5;
      el('rect', { x: ix, y: iy, width: 8, height: 10, fill: C.white, stroke: C.soft, 'stroke-width': 0.8 }, g);
      el('rect', { x: ix - 2.5, y: iy + 1.8, width: 5, height: 2.4, fill: C.white, stroke: C.soft, 'stroke-width': 0.8 }, g);
      el('rect', { x: ix - 2.5, y: iy + 5.8, width: 5, height: 2.4, fill: C.white, stroke: C.soft, 'stroke-width': 0.8 }, g);
    }
    const tcol = o.fut ? C.fut : C.ink;
    if (sub) {
      T(g, x + 7, y + 11, title, { size: 8.9, weight: 600, fill: tcol });
      TL(g, x + 7, y + 18, sub, { size: 7.9, fill: C.soft, max: w - 22, lh: 10 });
    } else {
      TB(g, x + (o.noIcon ? w / 2 : w / 2 - 5), y + h / 2, title, { size: 8.9, weight: 600, max: w - (o.noIcon ? 10 : 24), lh: 11, fill: tcol });
    }
    return { kind: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  }
  function act(g, cx, cy, w, h, txt) {
    el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 9, fill: C.white, stroke: C.line, 'stroke-width': 1.1 }, g);
    TB(g, cx, cy, txt, { size: 8.7, max: w - 14, lh: 11 });
    const lines = wrap(txt, w - 14, 8.7).length;
    if (lines * 11 > h - 4) warn('activity text too tall: ' + txt);
    return { kind: 'rect', x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, t: [cx, cy - h / 2], b: [cx, cy + h / 2], l: [cx - w / 2, cy], r: [cx + w / 2, cy] };
  }
  function dec(g, cx, cy) {
    const r = 11;
    el('path', { d: `M${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} L${cx - r},${cy} Z`, fill: C.white, stroke: C.line, 'stroke-width': 1.1 }, g);
    return { cx, cy, t: [cx, cy - r], b: [cx, cy + r], l: [cx - r, cy], r: [cx + r, cy] };
  }
  function startN(g, cx, cy) { el('circle', { cx, cy, r: 7, fill: C.ink }, g); return { t: [cx, cy - 7], b: [cx, cy + 7], r: [cx + 7, cy], l: [cx - 7, cy] }; }
  function endN(g, cx, cy) {
    el('circle', { cx, cy, r: 8.5, fill: C.white, stroke: C.ink, 'stroke-width': 1.2 }, g);
    el('circle', { cx, cy, r: 5, fill: C.ink }, g);
    return { t: [cx, cy - 8.5], l: [cx - 8.5, cy], r: [cx + 8.5, cy], b: [cx, cy + 8.5] };
  }
  function flowFinal(g, cx, cy) {
    el('circle', { cx, cy, r: 7.5, fill: C.white, stroke: C.ink, 'stroke-width': 1.2 }, g);
    L(g, [[cx - 5, cy - 5], [cx + 5, cy + 5]], { stroke: C.ink }); L(g, [[cx - 5, cy + 5], [cx + 5, cy - 5]], { stroke: C.ink });
    return { t: [cx, cy - 7.5], l: [cx - 7.5, cy], r: [cx + 7.5, cy] };
  }
  function hourglass(g, cx, cy) {
    el('path', { d: `M${cx - 7},${cy - 9} H${cx + 7} L${cx - 7},${cy + 9} H${cx + 7} Z`, fill: C.white, stroke: C.ink, 'stroke-width': 1.1 }, g);
    return { t: [cx, cy - 9], b: [cx, cy + 9], l: [cx - 4, cy], r: [cx + 4, cy] };
  }
  function flow(g, pts, lab, lp, o = {}) {
    L(g, pts, { end: 'arr' });
    if (lab) label(g, lp[0], lp[1], lab, { size: 8.1, anchor: o.anchor || 'middle', fill: C.soft, it: true, max: o.max });
  }

  /* ---------- extra shapes for this document ---------- */
  // crow's-foot ends for the ER diagrams ("-e" sits at a line end, "-s" at a line start)
  function erDefs() {
    if (document.getElementById('m-cf-one-e')) return;
    const d = document.querySelector('#sdd-defs defs');
    const shapes = {
      one: [['path', { d: 'M14,1 V13 M18,1 V13' }]],
      zone: [['path', { d: 'M18,1 V13' }], ['circle', { cx: 9, cy: 7, r: 3.6 }]],
      many: [['path', { d: 'M8,1 V13 M10,7 L22,1 M10,7 L22,13' }]],
      zmany: [['path', { d: 'M10,7 L22,1 M10,7 L22,13' }], ['circle', { cx: 5, cy: 7, r: 3.6 }]]
    };
    Object.keys(shapes).forEach(k => ['e', 's'].forEach(side => {
      const m = el('marker', { id: `m-cf-${k}-${side}`, viewBox: '0 0 22 14', refX: 22, refY: 7, markerWidth: 22, markerHeight: 14,
        markerUnits: 'userSpaceOnUse', orient: side === 'e' ? 'auto' : 'auto-start-reverse', style: 'overflow:visible' }, d);
      shapes[k].forEach(([tag, a]) => el(tag, Object.assign({ fill: C.white, stroke: C.line, 'stroke-width': 1 }, a), m));
    }));
  }
  // one table of an ER diagram; rows are [key, column, type]
  function ent(g, x, y, w, name, rows, o = {}) {
    const hh = 20, lh = 12.4, h = hh + 6 + rows.length * lh;
    el('rect', { x, y, width: w, height: h, fill: C.white, stroke: C.line, 'stroke-width': 1 }, g);
    el('rect', { x, y, width: w, height: hh, fill: o.fill || C.head, stroke: C.line, 'stroke-width': 1 }, g);
    T(g, x + w / 2, y + 10.5, name, { size: 9.4, weight: 700, anchor: 'middle', fill: C.navy, fam: M });
    rows.forEach((r, i) => {
      const cy = y + hh + 3 + lh / 2 + i * lh;
      if (r[0]) T(g, x + 4, cy, r[0], { size: 6.6, weight: 700, fill: r[0].includes('PK') ? C.navy : C.soft });
      T(g, x + 27, cy, r[1], { size: 7.9, fam: M, weight: r[0] && r[0].includes('PK') ? 600 : 400 });
      T(g, x + w - 4, cy, r[2], { size: 7.4, anchor: 'end', fill: C.soft });
      if (tw(r[1], 7.9, 400, M) + tw(r[2], 7.4) + 34 > w) warn('ER column too wide: ' + name + '.' + r[1]);
    });
    const rowY = (i) => y + hh + 3 + lh / 2 + i * lh;
    return { kind: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2, left: x, right: x + w, top: y, bottom: y + h, rowY };
  }
  // a relationship line with crow's-foot ends: a = end at pts[0], b = end at the last point
  function erel(g, pts, a, b) { L(g, pts, { start: `cf-${a}-s`, end: `cf-${b}-e` }); }

  // a UML state: rounded box, name, optional internal activity under a divider
  function state(g, cx, cy, w, h, name, sub) {
    el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 10, fill: C.white, stroke: C.line, 'stroke-width': 1.1 }, g);
    if (sub) {
      T(g, cx, cy - h / 2 + 12, name, { size: 9.6, weight: 700, anchor: 'middle', fill: C.navy, fam: M });
      L(g, [[cx - w / 2, cy - h / 2 + 23], [cx + w / 2, cy - h / 2 + 23]], { stroke: C.pkgLine });
      TB(g, cx, cy + 11.5, sub, { size: 8, fill: C.soft, max: w - 12, lh: 10 });
    } else T(g, cx, cy, name, { size: 9.6, weight: 700, anchor: 'middle', fill: C.navy, fam: M });
    return { kind: 'rect', x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, t: [cx, cy - h / 2], b: [cx, cy + h / 2], l: [cx - w / 2, cy], r: [cx + w / 2, cy] };
  }
  // a straight transition between two shapes; off shifts it sideways so two opposite arrows sit side by side
  function tr(g, A, B, lab, o = {}) {
    const dx = B.cx - A.cx, dy = B.cy - A.cy, len = Math.hypot(dx, dy), u = [dx / len, dy / len], n = [-u[1], u[0]];
    const off = o.off || 0;
    const p1 = [A.cx + n[0] * off, A.cy + n[1] * off], p2 = [B.cx + n[0] * off, B.cy + n[1] * off];
    const a = exitPt(A, p1, u), b = exitPt(B, p2, [-u[0], -u[1]]);
    L(g, [a, b], { end: 'arr' });
    if (lab) {
      const m = [(a[0] + b[0]) / 2 + (o.lx || 0), (a[1] + b[1]) / 2 + (o.ly || 0)];
      label(g, m[0], m[1], lab, { size: 8.1, fill: C.soft, it: true, anchor: o.anchor || 'middle', max: o.max || 110 });
    }
    return [a, b];
  }
  function bar(g, cx, cy, w) {
    el('rect', { x: cx - w / 2, y: cy - 2.2, width: w, height: 4.4, fill: C.ink }, g);
    return { t: [cx, cy - 2.2], b: [cx, cy + 2.2], at: (x, side) => [x, side === 't' ? cy - 2.2 : cy + 2.2] };
  }
  function lanes(g, list, top, height) {
    let x = 4; const X = [];
    list.forEach(([t, w], i) => {
      el('rect', { x, y: top, width: w, height, fill: i % 2 ? '#fbfcfd' : C.white, stroke: C.pkgLine }, g);
      el('rect', { x, y: top, width: w, height: 22, fill: C.head, stroke: C.pkgLine }, g);
      T(g, x + w / 2, top + 11, t, { size: 9.4, weight: 700, anchor: 'middle', fill: C.navy });
      X.push(x + w / 2); x += w;
    });
    return X;
  }
  // dotted line from a note to the element it explains
  const tie = (g, n, p) => L(g, [[n.x, n.cy], p], { dash: '2 2', stroke: C.noteLine });

  /* =====================================================================
     1. CONTEXT DIAGRAM (DFD level 0)
     ===================================================================== */
  function context(svg) {
    svg.setAttribute('viewBox', '0 0 640 540');
    const g = el('g', {}, svg);
    const P = { kind: 'circle', cx: 320, cy: 250, r: 78 };
    el('circle', { cx: P.cx, cy: P.cy, r: P.r, fill: C.head, stroke: C.navy, 'stroke-width': 1.5 }, g);
    L(g, [[P.cx - 56, P.cy - 47], [P.cx + 56, P.cy - 47]], { stroke: C.navy });
    T(g, P.cx, P.cy - 59, '0', { size: 10, weight: 700, anchor: 'middle', fill: C.navy });
    TB(g, P.cx, P.cy - 12, 'Clinic AI\nReceptionist', { size: 13, weight: 700, fill: C.navy, lh: 16 });
    TB(g, P.cx, P.cy + 27, 'WhatsApp agent · dashboard\nbackend (one per platform)', { size: 8.4, fill: C.soft, lh: 11 });

    const ent0 = (x, y, w, h, title, sub, fut) => {
      const s = fut ? C.fut : C.line, dash = fut ? '4 3' : null;
      if (!fut) el('rect', { x: x + 3, y: y + 3, width: w, height: h, fill: C.shadow }, g);
      el('rect', { x, y, width: w, height: h, fill: C.white, stroke: s, 'stroke-width': 1.1, 'stroke-dasharray': dash }, g);
      T(g, x + w / 2, y + 15, title, { size: 10.2, weight: 700, anchor: 'middle', fill: fut ? C.fut : C.navy });
      TL(g, x + w / 2, y + 23, sub, { size: 8.2, fill: C.soft, max: w - 12, lh: 10, anchor: 'middle' });
      return { kind: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
    };
    const pat = ent0(6, 218, 118, 64, 'Patient', 'WhatsApp on the phone');
    const meta = ent0(6, 14, 160, 52, 'Meta WhatsApp', 'Cloud API · templates');
    const llm = ent0(250, 14, 140, 52, 'LLM provider', 'Claude API · tool use');
    const ai = ent0(474, 14, 160, 52, 'Embeddings · STT', 'vectors · voice to text');
    const staff = ent0(516, 200, 118, 64, 'Clinic staff', 'owner · staff · browser');
    const duty = ent0(516, 316, 118, 52, 'On-duty phones', 'staff mobiles');
    const admin = ent0(490, 420, 144, 52, 'Platform admin', 'runs the SaaS');
    const mail = ent0(212, 470, 130, 52, 'Email service', 'vendor in D6');
    const cal = ent0(352, 470, 130, 52, 'External calendar', 'later (FR-BK-07)', true);
    // a one-way flow, for entities that only receive data
    function single(A, B, txt, o = {}) {
      const a = pt(A, ctr(B)), b = pt(B, ctr(A));
      L(g, [a, b], { end: 'arr' });
      label(g, (a[0] + b[0]) / 2 + (o.dx || 0), (a[1] + b[1]) / 2 + (o.dy || 0), txt, { max: o.lmax || 96, size: 8.4, anchor: o.anchor || 'middle' });
    }

    function pair(A, B, ab, ba, o = {}) {
      const dx = B.cx - A.cx, dy = B.cy - A.cy, len = Math.hypot(dx, dy);
      const u = [dx / len, dy / len], n = [-u[1], u[0]], off = 6, lmax = o.lmax || 110;
      const one = (S1, S2, sgn, txt, dir, ddy) => {
        const p1 = [S1.cx + n[0] * off * sgn, S1.cy + n[1] * off * sgn];
        const p2 = [S2.cx + n[0] * off * sgn, S2.cy + n[1] * off * sgn];
        const a = exitPt(S1, p1, dir), b = exitPt(S2, p2, [-dir[0], -dir[1]]);
        L(g, [a, b], { end: 'arr', fut: o.fut, dash: o.fut ? '4 3' : null });
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (ddy || 0)];
        const nx = n[0] * sgn, ny = n[1] * sgn;
        const ls = wrap(txt, lmax, 8.4), h = ls.length * 10.5;
        const w = Math.max(...ls.map(l => tw(l, 8.4)));
        if (Math.abs(u[0]) >= Math.abs(u[1])) {
          const gap = 5 + Math.abs(u[1] / (u[0] || 1e-9)) * w / 2;
          label(g, mid[0], mid[1] + Math.sign(ny || 1) * (gap + h / 2), txt, { max: lmax, size: 8.4, fill: o.fut ? C.fut : C.soft });
        } else {
          const gap = 6 + Math.abs(u[0] / u[1]) * h / 2;
          label(g, mid[0] + Math.sign(nx || 1) * gap, mid[1], txt, { max: lmax, size: 8.4, anchor: nx > 0 ? 'start' : 'end', fill: o.fut ? C.fut : C.soft });
        }
      };
      one(A, B, +1, ab, u, o.dy1);
      one(B, A, -1, ba, [-u[0], -u[1]], o.dy2);
    }
    pair(pat, P, 'questions · booking requests · button taps · voice notes · images',
      'answers · slot lists · booking summaries · confirmations · reminders', { lmax: 104 });
    pair(P, staff, 'conversations · urgent alerts · bookings · report', 'settings · knowledge files · replies · takeovers · manual bookings', { lmax: 104 });
    pair(P, meta, 'number connection · templates', 'delivery statuses · template approval', { lmax: 80, dy1: 4, dy2: -4 });
    pair(P, llm, 'prompt · passages · tool specs', 'replies · tool calls', { lmax: 72 });
    pair(P, ai, 'text chunks · voice audio', 'vectors · transcripts', { lmax: 130, dy1: -2, dy2: 6 });
    pair(P, admin, 'clinics · errors · AI cost', 'suspend clinic', { lmax: 80, dy1: 10, dy2: 18 });
    pair(P, cal, 'appointments', 'busy times', { lmax: 64, fut: true, dy1: -26, dy2: -26 });
    single(P, duty, 'urgent alerts · escalations (WhatsApp)', { dx: 4, dy: 8, lmax: 96 });
    single(P, mail, 'invitations · password resets · error alerts', { dx: -52, lmax: 92 });

    const lx = 6, ly = 432;
    el('rect', { x: lx, y: ly, width: 196, height: 96, fill: C.white, stroke: C.pkgLine }, g);
    T(g, lx + 8, ly + 11, 'Notation (DFD, level 0)', { size: 8.4, weight: 700, fill: C.navy });
    el('rect', { x: lx + 11, y: ly + 24, width: 26, height: 13, fill: C.shadow }, g);
    el('rect', { x: lx + 8, y: ly + 21, width: 26, height: 13, fill: C.white, stroke: C.line }, g);
    T(g, lx + 46, ly + 28, 'external entity', { size: 8.2, fill: C.soft });
    el('circle', { cx: lx + 21, cy: ly + 50, r: 8, fill: C.head, stroke: C.navy }, g);
    T(g, lx + 46, ly + 50, 'process (the whole system)', { size: 8.2, fill: C.soft });
    L(g, [[lx + 8, ly + 68], [lx + 36, ly + 68]], { end: 'arr' });
    T(g, lx + 46, ly + 68, 'data flow', { size: 8.2, fill: C.soft });
    L(g, [[lx + 8, ly + 84], [lx + 36, ly + 84]], { end: 'arr', fut: true, dash: '4 3' });
    T(g, lx + 46, ly + 84, 'future, after v1', { size: 8.2, fill: C.soft });
    note(g, 8, 300, 190, 'Patient messages travel through Meta’s Cloud API. It is drawn once, as the channel owner, to keep the diagram readable.');
  }

  /* =====================================================================
     2. USE CASE DIAGRAMS
     ===================================================================== */
  function ucPatient(svg) {
    svg.setAttribute('viewBox', '0 0 640 580');
    const g = el('g', {}, svg);
    boundary(g, 118, 6, 412, 568, 'Clinic AI Receptionist — WhatsApp channel');
    pkg(g, 130, 30, 388, 62, 'Questions');
    pkg(g, 130, 100, 388, 226, 'Appointments');
    pkg(g, 130, 334, 388, 230, 'Support and safety');
    const A = 222, B = 424;
    const u01 = uc(g, A, 64, 'UC-01', 'Ask about services and prices', { rx: 92 });
    const u02 = uc(g, A, 136, 'UC-02', 'Book an appointment', { rx: 84 });
    const u03 = uc(g, A, 186, 'UC-03', 'Reschedule an appointment', { rx: 88 });
    const u04 = uc(g, A, 236, 'UC-04', 'Cancel an appointment', { rx: 84 });
    const u05 = uc(g, A, 290, 'UC-05', 'Reply to a reminder', { rx: 84 });
    const av = uc(g, B, 162, '', 'Check availability', { rx: 70 });
    const u22 = uc(g, B, 290, 'UC-22', 'Send reminders', { rx: 66 });
    const u06 = uc(g, A, 372, 'UC-06', 'Ask for a staff member', { rx: 84 });
    const u07 = uc(g, A, 430, 'UC-07', 'Report an emergency', { rx: 84 });
    const u08 = uc(g, A, 520, 'UC-08', 'Send a voice note or image', { rx: 90 });
    const ho = uc(g, B, 400, '', 'Hand off to staff', { rx: 66 });

    const pat = actor(g, 52, 282, 'Patient');
    [u01, u02, u03, u04, u05, u06, u07, u08].forEach(u => assoc(g, pat, u));
    const sch = actor(g, 590, 246, 'Scheduler (time)', { left: true });
    assoc(g, sch, u22);
    const stf = actor(g, 590, 382, 'Clinic staff', { left: true });
    assoc(g, stf, ho);

    rel(g, u02, av, 'include', { lp: [322, 140] });
    rel(g, u03, av, 'include', { lp: [322, 182] });
    rel(g, u06, ho, 'include', { lp: [322, 378] });
    rel(g, u07, ho, 'include', { cond: '[urgent]', lp: [328, 432] });
    const n = note(g, 334, 470, 178, 'UC-05 starts when the patient answers a UC-22 reminder. Its “Reschedule” button continues as UC-03.');
    L(g, [[n.x, n.y + 6], [u22.cx - 30, u22.cy + u22.ry]], { dash: '2 2', stroke: C.noteLine });
  }

  function ucDashboard(svg) {
    svg.setAttribute('viewBox', '0 0 640 806');
    const g = el('g', {}, svg);
    boundary(g, 118, 6, 412, 794, 'Clinic AI Receptionist — Dashboard');
    pkg(g, 130, 30, 388, 190, 'Daily work');
    pkg(g, 130, 228, 388, 410, 'Clinic setup');
    pkg(g, 130, 646, 388, 146, 'Platform');
    const A = 222, B = 424;
    const u09 = uc(g, A, 66, 'UC-09', 'Monitor conversations', { rx: 84 });
    const u10 = uc(g, A, 112, 'UC-10', 'Take over and return', { rx: 84 });
    const u11 = uc(g, A, 158, 'UC-11', 'Bookings and attendance', { rx: 88 });
    const u12 = uc(g, A, 202, 'UC-12', 'View overview and report', { rx: 88 });
    const sum = uc(g, B, 112, '', 'Read AI summary', { rx: 64 });
    const u13 = uc(g, A, 264, 'UC-13', 'Clinic, doctors, services', { rx: 92 });
    const u14 = uc(g, A, 308, 'UC-14', 'Manage knowledge base', { rx: 84 });
    const u15 = uc(g, A, 352, 'UC-15', 'Set agent and emergency', { rx: 88 });
    const u16 = uc(g, A, 396, 'UC-16', 'Test the agent', { rx: 84 });
    const u17 = uc(g, A, 440, 'UC-17', 'Connect WhatsApp number', { rx: 88 });
    const u18 = uc(g, A, 484, 'UC-18', 'Turn the agent on or off', { rx: 88 });
    const u19 = uc(g, A, 528, 'UC-19', 'Manage team', { rx: 84 });
    const u20 = uc(g, A, 572, 'UC-20', 'Sign up, create workspace', { rx: 90 });
    const u24 = uc(g, A, 616, 'UC-24', 'Patient data request', { rx: 84 });
    const ans = uc(g, B, 284, '', 'Answer unanswered question', { rx: 82 });
    const chk = uc(g, B, 510, '', 'Pass go-live checklist', { rx: 72 });
    const u21 = uc(g, A, 680, 'UC-21', 'Manage clinics', { rx: 84 });
    const u23 = uc(g, A, 724, 'UC-23', 'Delete expired data', { rx: 84 });
    const u25 = uc(g, A, 768, 'UC-25', 'Escalate urgent alert', { rx: 84 });

    const stf = actor(g, 52, 100, 'Clinic staff');
    [u09, u10, u11, u12].forEach(u => assoc(g, stf, u));
    const own = actor(g, 52, 420, 'Clinic owner');
    [u13, u14, u15, u16, u17, u18, u19, u20, u24].forEach(u => assoc(g, own, u));
    L(g, [[52, 420], [52, 160]], { end: 'tri' });
    label(g, 58, 290, 'inherits all\nstaff use cases', { size: 7.9, anchor: 'start', it: true });

    const wa = sysBox(g, 548, 420, 86, 40, 'WhatsApp Cloud API');
    assoc(g, wa, u17);
    const adm = actor(g, 590, 634, 'Platform admin', { left: true });
    assoc(g, adm, u21);
    const sch = actor(g, 590, 712, 'Scheduler (time)', { left: true });
    assoc(g, sch, u23);
    assoc(g, sch, u25);

    rel(g, u10, sum, 'include', { lp: [320, 104] });
    rel(g, ans, u14, 'extend', { lp: [318, 286] });
    rel(g, u18, chk, 'include', { lp: [330, 488] });
  }

  /* =====================================================================
     3. SYSTEM ARCHITECTURE (deployment view)
     ===================================================================== */
  function architecture(svg) {
    svg.setAttribute('viewBox', '0 0 640 590');
    const g = el('g', {}, svg);
    // clients and Meta
    node3d(g, 6, 4, 150, 86, 'Patient phone', 'device');
    comp(g, 16, 50, 130, 30, 'WhatsApp app');
    node3d(g, 196, 4, 230, 86, 'Meta', 'cloud service');
    comp(g, 206, 48, 210, 34, 'WhatsApp Cloud API', 'webhooks · messages · templates');
    node3d(g, 466, 4, 166, 86, 'Clinic computer', 'device');
    comp(g, 476, 48, 146, 34, 'Browser', 'dashboard · Next.js');
    L(g, [[156, 65], [196, 65]]);
    label(g, 176, 56, 'chat', { size: 7.8 });

    // internet
    L(g, [[24, 124], [616, 124]], { w: 1.8, stroke: C.navy });
    label(g, 120, 124, 'Internet · HTTPS', { size: 8.4, fill: C.navy, weight: 600 });
    L(g, [[311, 90], [311, 124]]); label(g, 317, 107, 'webhooks · Graph API', { size: 7.8, anchor: 'start' });
    L(g, [[549, 90], [549, 124]]); label(g, 555, 107, 'HTTPS · SSE', { size: 7.8, anchor: 'start' });
    L(g, [[196, 124], [196, 160]]); label(g, 202, 142, 'HTTPS', { size: 7.8, anchor: 'start' });

    // application server
    node3d(g, 6, 152, 380, 300, 'Application server', 'container platform');
    const proc = (y, h, t) => {
      el('rect', { x: 16, y, width: 360, height: h, fill: C.white, stroke: C.pkgLine }, g);
      T(g, 24, y + 10, t, { size: 8.6, weight: 700, fill: C.navy });
    };
    proc(196, 64, 'api process — FastAPI');
    comp(g, 24, 212, 112, 40, 'Webhook ingress', 'signature · dedupe');
    comp(g, 142, 212, 112, 40, 'Dashboard API', 'REST · roles');
    comp(g, 260, 212, 108, 40, 'Realtime', 'SSE events');
    proc(268, 116, 'worker process');
    comp(g, 24, 284, 112, 40, 'Conversation', 'worker · lock · 4 s batch');
    comp(g, 142, 284, 226, 40, 'Agent core', 'safety guard · context · orchestrator · tools');
    comp(g, 24, 332, 112, 40, 'Ingestion', 'extract · chunk · embed');
    comp(g, 142, 332, 112, 40, 'Booking service', 'built-in provider');
    comp(g, 260, 332, 108, 40, 'Outbound · Notifier', 'retry · fallback · staff alerts');
    proc(392, 52, 'scheduler process (one copy)');
    comp(g, 24, 406, 344, 30, 'Scheduler', 'reminders 5 min · escalations 1 min · idle close · retention daily');

    // data
    node3d(g, 446, 152, 186, 300, 'Managed data', 'cloud services');
    comp(g, 456, 200, 166, 52, 'PostgreSQL 16', 'pgvector · full-text · RLS · source of truth');
    comp(g, 456, 284, 166, 40, 'Redis', 'job queue · locks · pub/sub events');
    comp(g, 456, 356, 166, 40, 'Object storage', 'S3 · files · images · voice');
    L(g, [[386, 226], [456, 226]]); label(g, 421, 216, 'SQL · RLS', { size: 7.8 });
    L(g, [[386, 304], [456, 304]]); label(g, 421, 294, 'jobs · events', { size: 7.8 });
    L(g, [[386, 376], [456, 376]]); label(g, 421, 366, 'files', { size: 7.8 });

    // providers
    comp(g, 6, 516, 118, 44, 'LLM provider', 'Sonnet 5.5 · Haiku 5.5');
    comp(g, 130, 516, 118, 44, 'Embeddings', 'multilingual (D2)');
    comp(g, 254, 516, 118, 44, 'Speech-to-text', 'voice notes (D2)');
    comp(g, 378, 516, 118, 44, 'Email service', 'invites · resets (D6)');
    comp(g, 502, 516, 130, 44, 'Google Calendar', 'later (FR-BK-07)', { fut: true });
    L(g, [[65, 452], [65, 516]]); label(g, 71, 484, 'prompts · tool calls', { size: 7.8, anchor: 'start' });
    L(g, [[189, 452], [189, 516]]); label(g, 195, 484, 'texts → vectors', { size: 7.8, anchor: 'start' });
    L(g, [[313, 452], [313, 516]]); label(g, 319, 484, 'audio', { size: 7.8, anchor: 'start' });
    L(g, [[370, 452], [370, 470], [437, 470], [437, 516]]); label(g, 443, 494, 'emails', { size: 7.8, anchor: 'start' });
    L(g, [[380, 452], [380, 462], [567, 462], [567, 516]], { fut: true, dash: '4 3' });
    label(g, 573, 494, 'appointments', { size: 7.8, anchor: 'start', fill: C.fut });
    T(g, 6, 580, 'Plain lines are communication paths. Grey dashed parts come after v1.', { size: 8.2, fill: C.soft, it: true });
  }

  /* =====================================================================
     4. BACKEND MODULES AND LAYERS
     ===================================================================== */
  function layers(svg) {
    svg.setAttribute('viewBox', '0 0 640 470');
    const g = el('g', {}, svg);
    const X0 = 124, WC = 508;
    const band = (y, h, title, sub) => {
      el('rect', { x: 4, y, width: 632, height: h, fill: C.pkg, stroke: C.pkgLine }, g);
      el('rect', { x: 4, y, width: 112, height: h, fill: C.head, stroke: C.pkgLine }, g);
      TB(g, 60, y + h / 2 - (sub ? 6 : 0), title, { size: 9.2, weight: 700, fill: C.navy, max: 100 });
      if (sub) TB(g, 60, y + h / 2 + 8, sub, { size: 7.8, fill: C.soft, max: 104 });
    };
    const row = (y, h, items, o = {}) => {
      const n = items.length, gap = 6, w = (WC - (n - 1) * gap) / n;
      items.forEach((t, i) => comp(g, X0 + i * (w + gap), y, w, h, t, null, Object.assign({ noIcon: true }, o)));
    };
    band(4, 46, 'Entry points', 'one per process');
    row(14, 26, ['Webhook ingress', 'Dashboard API', 'Realtime (SSE)', 'Queue workers', 'Scheduler jobs']);
    band(58, 76, 'Application services', '…Service, one per use case group');
    row(66, 26, ['Conversation', 'Booking', 'Handoff', 'Reminder', 'Notification', 'Template']);
    row(100, 26, ['Knowledge', 'Settings', 'Report', 'Auth · Team', 'PatientData', 'Readiness']);
    band(142, 46, 'Agent core', 'the AI part');
    row(152, 26, ['SafetyGuard', 'ContextBuilder', 'Retriever', 'AgentOrchestrator', 'ToolRegistry']);
    band(196, 46, 'Domain logic', 'pure · unit-tested');
    row(206, 26, ['slots · availability', 'booking policy (BR-01…10)', 'conversation states', 'red-flag matcher', '24-hour window']);
    band(250, 46, 'Data access', 'clinic-scoped');
    row(260, 26, ['Repositories (SQLAlchemy)', 'Tenant session (app.clinic_id)', 'Object storage client', 'Redis locks · pub/sub']);
    band(304, 132, 'Provider adapters', 'interfaces + first implementations');
    comp(g, X0, 312, 251, 116, 'Interfaces', 'MessagingChannel\nLLMProvider\nEmbeddingProvider\nSpeechToText\nBookingProvider\nEmailSender');
    comp(g, X0 + 257, 312, 251, 116, 'First implementations', 'WhatsAppChannel · PlaygroundChannel\nClaudeProvider\nEmbedding adapter (vendor in D2)\nSpeech-to-text adapter (vendor in D2)\nInternalBookingProvider\nEmail adapter (vendor in D6)');
    L(g, [[16, 448], [16, 462]], { end: 'arr' });
    T(g, 26, 455, 'Dependencies point downward only: a layer uses the layers below it and never the ones above.', { size: 8.2, fill: C.soft, it: true });
  }

  /* =====================================================================
     5. RAG PIPELINE (activity, two partitions)
     ===================================================================== */
  function rag(svg) {
    svg.setAttribute('viewBox', '0 0 640 560');
    const g = el('g', {}, svg);
    const [ix, rx] = lanes(g, [['Indexing — Ingestion worker', 300], ['Retrieval — every agent turn', 332]], 4, 552);
    // indexing
    const s1 = startN(g, ix, 46);
    const a1 = act(g, ix, 86, 220, 30, 'Owner uploads a file or saves an FAQ');
    const a2 = act(g, ix, 136, 220, 30, 'Extract the text (PDF · Word · text)');
    const d1 = dec(g, ix, 182);
    const a3 = act(g, ix - 62, 234, 112, 44, 'FAQ: keep question + answer as one chunk');
    const a4 = act(g, ix + 62, 234, 112, 44, 'File: split by headings, ~400 tokens, 60 overlap');
    const m1 = dec(g, ix, 284);
    const a5 = act(g, ix, 330, 220, 30, 'Embed every chunk');
    const a6 = act(g, ix, 382, 220, 44, 'Store chunk with clinic_id, vector and tsvector');
    const a7 = act(g, ix, 440, 220, 40, 'Flag prices that differ from the services table (BR-08); mark Ready (≤ 2 min)');
    const e1 = endN(g, ix, 486);
    flow(g, [s1.b, a1.t]); flow(g, [a1.b, a2.t]); flow(g, [a2.b, d1.t]);
    flow(g, [d1.l, [ix - 62, 182], a3.t], '[FAQ]', [ix - 70, 170]);
    flow(g, [d1.r, [ix + 62, 182], a4.t], '[file]', [ix + 70, 170]);
    flow(g, [a3.b, [ix - 62, 284], m1.l]); flow(g, [a4.b, [ix + 62, 284], m1.r]);
    flow(g, [m1.b, a5.t]); flow(g, [a5.b, a6.t]); flow(g, [a6.b, a7.t]); flow(g, [a7.b, e1.t]);
    // retrieval
    const s2 = startN(g, rx, 46);
    const b1 = act(g, rx, 86, 240, 30, 'Patient question, in any dialect');
    const b2 = act(g, rx, 136, 240, 30, 'Rewrite it as a search query (small model)');
    const f = bar(g, rx, 176, 220);
    const b3 = act(g, rx - 70, 222, 120, 44, 'Vector search (pgvector HNSW)');
    const b4 = act(g, rx + 70, 222, 120, 44, 'Full-text search (tsvector)');
    const j = bar(g, rx, 268, 220);
    const b5 = act(g, rx, 308, 240, 30, 'Merge with RRF, keep the top 5');
    const d2 = dec(g, rx, 352);
    const b6 = act(g, rx - 74, 410, 130, 44, 'Add passages to the prompt as reference data');
    const b7 = act(g, rx + 74, 410, 130, 56, 'Say “I don’t know”, offer staff, record_unanswered');
    const e2 = endN(g, rx - 74, 486), e3 = endN(g, rx + 74, 486);
    flow(g, [s2.b, b1.t]); flow(g, [b1.b, b2.t]); flow(g, [b2.b, f.t]);
    flow(g, [f.at(rx - 70, 'b'), b3.t]); flow(g, [f.at(rx + 70, 'b'), b4.t]);
    flow(g, [b3.b, j.at(rx - 70, 't')]); flow(g, [b4.b, j.at(rx + 70, 't')]);
    flow(g, [j.b, b5.t]); flow(g, [b5.b, d2.t]);
    flow(g, [d2.l, [rx - 74, 352], b6.t], '[top score ≥ threshold]', [rx - 80, 340], { anchor: 'end' });
    flow(g, [d2.r, [rx + 74, 352], b7.t], '[below]', [rx + 80, 340], { anchor: 'start' });
    flow(g, [b6.b, e2.t]); flow(g, [b7.b, e3.t]);
    // object flow between the partitions
    L(g, [[a6.r[0], a6.r[1]], [300, 382], [300, 222], [b3.l[0], 222]], { dash: '4 3', end: 'open' });
    label(g, 296, 300, 'knowledge_chunks', { size: 7.8, anchor: 'end', fam: M });
    T(g, 12, 528, 'Both searches are filtered by clinic_id. The fork bar means the two searches run in parallel.', { size: 8.2, fill: C.soft, it: true });
    T(g, 12, 544, 'Prices, durations and free slots never come from here: tools read them from the database.', { size: 8.2, fill: C.soft, it: true });
  }

  /* =====================================================================
     6. DOMAIN CLASS DIAGRAM (the core objects that have behaviour)
     ===================================================================== */
  function domain(svg) {
    svg.setAttribute('viewBox', '0 0 640 736');
    const g = el('g', {}, svg);
    const clinic = cls(g, 236, 4, 168, { name: 'Clinic', attrs: ['id: UUID', 'name: string', 'timezone: string', 'currency: Currency', 'status: active | suspended', 'agent_enabled: bool'], ops: ['+ isLive(): bool', '+ isOpen(at): bool'] });
    const Y2 = 186;
    const pat = cls(g, 4, Y2, 150, { name: 'Patient', attrs: ['id: UUID', 'phone: E164', 'name: string?', 'notice_shown_at: ts?', 'opted_out_at: ts?'], noOps: true });
    const cfg = cls(g, 166, Y2, 150, { name: 'AgentConfig', attrs: ['tone: Tone', 'languages: Language[]', 'emergency_msg: text', 'red_flags: string[]', 'on_duty_phones: E164[]'], noOps: true });
    const svc = cls(g, 328, Y2, 150, { name: 'Service', attrs: ['id: UUID', 'name: string', 'price: Money', 'duration_min: int'], ops: ['+ activeOffer(day)'] });
    const prc = cls(g, 490, Y2, 146, { name: 'Practitioner', attrs: ['id: UUID', 'name: string', 'gender: Gender'], ops: ['+ freeSlots(day)'] });
    L(g, [[320, clinic.bottom], [320, 166]], { start: 'dia' });
    L(g, [[pat.cx, 166], [prc.cx, 166]]);
    [[pat, '*'], [cfg, '1'], [svc, '*'], [prc, '*']].forEach(([c, m]) => { L(g, [[c.cx, 166], [c.cx, Y2]]); T(g, c.cx + 5, Y2 - 8, m, { size: 9.5 }); });

    const Y3 = 360;
    const conv = cls(g, 4, Y3, 176, { name: 'Conversation', attrs: ['status: ConversationStatus', 'priority: Priority', 'assigned_to: User?', 'handoff_reason: text?', 'summary: text?'],
      ops: ['+ takeOver(user)', '+ release()', '+ markUrgent()', '+ close()'] });
    const prop = cls(g, 214, Y3, 176, { name: 'BookingProposal', attrs: ['kind: ProposalKind', 'starts_at: timestamptz?', 'attendee_name: string', 'status: ProposalStatus', 'expires_at: timestamptz'],
      ops: ['+ apply(): Booking', '+ isExpired(now): bool'] });
    const bk = cls(g, 424, Y3, 212, { name: 'Booking', attrs: ['reference: string', 'attendee_name: string', 'period: tstzrange', 'price: Money', 'status: BookingStatus', 'source: Source'],
      ops: ['+ confirm()', '+ reschedule(start)', '+ cancel(reason)', '+ markAttended(ok: bool)'] });
    // patient 1 -- * conversation
    L(g, [[pat.cx, pat.bottom], [pat.cx, Y3]]);
    T(g, pat.cx + 5, pat.bottom + 8, '1', { size: 8.6 }); T(g, pat.cx + 5, Y3 - 8, '*', { size: 9.5 });
    // conversation 1 -- * proposal
    L(g, [[conv.right, 390], [prop.x, 390]]);
    T(g, conv.right + 4, 382, '1', { size: 8.6 }); T(g, prop.x - 4, 382, '*', { size: 9.5, anchor: 'end' });
    // proposal 0..1 -> 0..1 booking
    L(g, [[prop.right, 390], [bk.x, 390]], { end: 'open' });
    label(g, (prop.right + bk.x) / 2, 380, 'applies to', { size: 7.6 });
    T(g, bk.x - 4, 402, '0..1', { size: 8, anchor: 'end' });
    // booking * -- 1 service / practitioner
    L(g, [[452, Y3], [452, svc.bottom]]); T(g, 457, svc.bottom + 8, '1', { size: 8.6 }); T(g, 457, Y3 - 8, '*', { size: 9.5 });
    L(g, [[600, Y3], [600, prc.bottom]]); T(g, 605, prc.bottom + 8, '1', { size: 8.6 }); T(g, 605, Y3 - 8, '*', { size: 9.5 });
    // patient 1 -- * booking (route under row 2)
    L(g, [[130, pat.bottom], [130, 336], [626, 336], [626, Y3]]);
    T(g, 621, Y3 - 8, '*', { size: 9.5, anchor: 'end' });

    const Y4 = 580;
    const msg = cls(g, 4, Y4, 176, { name: 'Message', attrs: ['direction: in | out', 'sender: SenderType', 'type: MessageType', 'body · transcript', 'delivery: DeliveryStatus'], noOps: true });
    L(g, [[conv.cx, conv.bottom], [conv.cx, Y4]], { start: 'dia' });
    T(g, conv.cx + 5, Y4 - 8, '*', { size: 9.5 });
    const rem = cls(g, 424, Y4, 212, { name: 'Reminder', attrs: ['scheduled_at: timestamptz', 'status: ReminderStatus'], ops: ['+ send()'] });
    L(g, [[bk.cx, bk.bottom], [bk.cx, Y4]], { start: 'dia' });
    T(g, bk.cx + 5, Y4 - 8, '*', { size: 9.5 });
    cls(g, 196, 548, 214, { st: 'enumerations', name: 'Value types', fill: '#eef0f3', attrs: [
      'ConversationStatus = {agent,', '   waiting_staff, human, closed}', 'Priority = {normal, urgent}',
      'BookingStatus = {booked, confirmed,', '   cancelled, completed, no_show}', 'Source = {agent, staff}',
      'ProposalKind = {book,', '   reschedule, cancel}', 'ProposalStatus = {pending,', '   confirmed, expired}'], noOps: true });
  }

  /* =====================================================================
     7. ER DIAGRAMS
     ===================================================================== */
  function erLegend(g, x, y) {
    el('rect', { x, y, width: 140, height: 92, fill: C.white, stroke: C.pkgLine }, g);
    T(g, x + 8, y + 11, 'Notation (crow’s foot)', { size: 8.4, weight: 700, fill: C.navy });
    [['one', 'exactly one'], ['zone', 'zero or one'], ['many', 'one or many'], ['zmany', 'zero or many']].forEach(([k, t], i) => {
      const yy = y + 28 + i * 17;
      L(g, [[x + 8, yy], [x + 42, yy]], { end: `cf-${k}-e` });
      T(g, x + 52, yy, t, { size: 8.2, fill: C.soft });
    });
  }
  function erdClinic(svg) {
    svg.setAttribute('viewBox', '0 0 640 470');
    erDefs();
    const g = el('g', {}, svg);
    const XL = 4, XM = 245, XR = 486, W = 150, TL = 170, TR = 470;
    const clin = ent(g, XM, 4, W, 'clinics', [['PK', 'id', 'uuid'], ['', 'name', 'text'], ['', 'specialty', 'text'], ['', 'address', 'text'], ['', 'map_url', 'text?'],
      ['', 'phone', 'text'], ['', 'timezone', 'text'], ['', 'currency', 'char(3)'], ['', 'privacy_url', 'text'], ['', 'status', 'text'], ['', 'agent_enabled', 'bool'],
      ['', 'keep_msgs_m', 'int'], ['', 'keep_media_d', 'int'], ['', 'created_at', 'timestamptz']]);
    let yl = 4, yr = 4;
    const left = (name, rows) => { const t = ent(g, XL, yl, W, name, rows); yl = t.bottom + 12; return t; };
    const right = (name, rows) => { const t = ent(g, XR, yr, W, name, rows); yr = t.bottom + 12; return t; };
    const users = left('users', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['UK', 'email', 'text'], ['', 'password_hash', 'text'], ['', 'role', 'text'], ['', 'name', 'text'], ['', 'phone', 'text?']]);
    const inv = left('invitations', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'email', 'text'], ['', 'role', 'text'], ['UK', 'token_hash', 'text'], ['', 'expires_at', 'ts']]);
    const wa = left('whatsapp_accounts', [['PK', 'id', 'uuid'], ['FK UK', 'clinic_id', 'uuid'], ['UK', 'phone_number_id', 'text'], ['', 'display_phone', 'text'], ['', 'token_enc', 'bytea'], ['', 'status', 'text']]);
    const tpl = left('whatsapp_templates', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'purpose', 'text'], ['', 'language', 'text'], ['', 'meta_name', 'text'], ['', 'status', 'text']]);
    const ac = right('agent_configs', [['PK FK', 'clinic_id', 'uuid'], ['', 'tone', 'text'], ['', 'languages', 'text[]'], ['', 'instructions', 'text'], ['', 'emergency_msg', 'text'],
      ['', 'emergency_phone', 'text'], ['', 'red_flags', 'text[]'], ['', 'on_duty_phones', 'text[]'], ['', 'escalate_min', 'int'], ['', 'away_msg', 'text']]);
    const br = right('booking_rules', [['PK FK', 'clinic_id', 'uuid'], ['', 'cancel_window_h', 'int'], ['', 'min_notice_h', 'int'], ['', 'max_days_ahead', 'int'], ['', 'reminder_h', 'int']]);
    const ch = right('clinic_hours', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'weekday', 'smallint'], ['', 'open_time', 'time'], ['', 'close_time', 'time']]);
    // left trunk
    L(g, [[XM, clin.y + 40], [TL, clin.y + 40]], { start: 'cf-one-s' });
    L(g, [[TL, clin.y + 40], [TL, tpl.cy]]);
    [[users, 'many'], [inv, 'zmany'], [wa, 'zone'], [tpl, 'zmany']].forEach(([t, k]) => L(g, [[TL, t.cy], [XL + W, t.cy]], { end: `cf-${k}-e` }));
    // right trunk
    L(g, [[XM + W, clin.y + 40], [TR, clin.y + 40]], { start: 'cf-one-s' });
    L(g, [[TR, clin.y + 40], [TR, ch.cy]]);
    [[ac, 'one'], [br, 'one'], [ch, 'zmany']].forEach(([t, k]) => L(g, [[TR, t.cy], [XR, t.cy]], { end: `cf-${k}-e` }));
    const pa = ent(g, XM, clin.bottom + 18, W, 'platform_admins', [['PK', 'id', 'uuid'], ['UK', 'email', 'text'], ['', 'password_hash', 'text'], ['', 'name', 'text']]);
    const n1 = note(g, XM - 10, pa.bottom + 10, 170, 'platform_admins has no clinic_id. Admins read clinic totals through views that hold no messages (FR-AC-04).');
    note(g, XM - 10, n1.y + n1.h + 10, 170, 'booking_rules: CHECK reminder_h > cancel_window_h, so the agent can still handle “Reschedule” in a reminder (BR-09).');
    erLegend(g, XR, yr + 6);
  }
  function erdResources(svg) {
    svg.setAttribute('viewBox', '0 0 640 412');
    erDefs();
    const g = el('g', {}, svg);
    const X0 = 4, X1 = 240, X2 = 476, W = 160;
    const pr = ent(g, X0, 4, W, 'practitioners', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'name', 'text'], ['', 'title', 'text'], ['', 'gender', 'text'], ['', 'active', 'bool']]);
    const sv = ent(g, X0, 200, W, 'services', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'name', 'text'], ['', 'description', 'text'], ['', 'price', 'numeric'], ['', 'duration_min', 'int'], ['', 'active', 'bool']]);
    const wh = ent(g, X1, 4, W, 'working_hours', [['PK', 'id', 'uuid'], ['FK', 'practitioner_id', 'uuid'], ['', 'weekday', 'smallint'], ['', 'start_time', 'time'], ['', 'end_time', 'time']]);
    const bp = ent(g, X1, wh.bottom + 12, W, 'blocked_periods', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'practitioner_id', 'uuid?'], ['', 'starts_at', 'timestamptz'], ['', 'ends_at', 'timestamptz'], ['', 'reason', 'text']]);
    const ps = ent(g, X1, bp.bottom + 16, W, 'practitioner_services', [['PK FK', 'practitioner_id', 'uuid'], ['PK FK', 'service_id', 'uuid']]);
    const of = ent(g, X1, ps.bottom + 16, W, 'offers', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'service_id', 'uuid'], ['', 'offer_price', 'numeric'], ['', 'starts_on', 'date'], ['', 'ends_on', 'date']]);
    erel(g, [[pr.right, wh.rowY(1)], [X1, wh.rowY(1)]], 'one', 'zmany');
    erel(g, [[pr.right, pr.rowY(3)], [228, pr.rowY(3)], [228, bp.rowY(2)], [X1, bp.rowY(2)]], 'zone', 'zmany');
    erel(g, [[pr.right, pr.rowY(5)], [218, pr.rowY(5)], [218, ps.rowY(0)], [X1, ps.rowY(0)]], 'one', 'zmany');
    erel(g, [[sv.right, ps.rowY(1)], [X1, ps.rowY(1)]], 'one', 'zmany');
    const oy = Math.min(sv.bottom - 8, of.rowY(2));
    erel(g, [[sv.right, oy], [210, oy], [210, of.rowY(2)], [X1, of.rowY(2)]], 'one', 'zmany');
    erLegend(g, X2, 4);
    note(g, X2, 110, 158, 'clinic_id → clinics (ERD 1). Every table is filtered by RLS.');
    note(g, X2, 166, 158, 'blocked_periods with an empty practitioner_id closes the whole clinic (holidays).');
    note(g, X2, 232, 158, 'Prices, durations and offers live only here, never in the knowledge base (BR-08). The agent mentions an offer only while starts_on ≤ today ≤ ends_on (BR-05).');
  }
  function erdConversations(svg) {
    svg.setAttribute('viewBox', '0 0 640 560');
    erDefs();
    const g = el('g', {}, svg);
    const X = [4, 166, 328, 490], W = 146;
    const pat = ent(g, X[0], 4, W, 'patients', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'phone', 'text'], ['', 'name', 'text?'], ['', 'notice_shown_at', 'ts?'], ['', 'opted_out_at', 'ts?']]);
    const conv = ent(g, X[1], 4, W, 'conversations', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'patient_id', 'uuid'], ['', 'status', 'text'], ['', 'priority', 'text'],
      ['FK', 'assigned_user_id', 'uuid?'], ['', 'handoff_reason', 'text?'], ['', 'outcome', 'text?'], ['', 'summary', 'text?'], ['', 'is_sandbox', 'bool'], ['', 'last_patient_msg_at', 'ts']]);
    const msg = ent(g, X[2], 4, W, 'messages', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'conversation_id', 'uuid'], ['', 'direction', 'text'], ['', 'sender_type', 'text'],
      ['', 'type', 'text'], ['', 'body', 'text?'], ['', 'transcript', 'text?'], ['UK', 'wa_message_id', 'text?'], ['', 'delivery', 'text'], ['', 'processed_at', 'ts?']]);
    const med = ent(g, X[3], 4, W, 'media', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK UK', 'message_id', 'uuid'], ['', 'storage_key', 'text'], ['', 'mime', 'text'], ['', 'expires_at', 'ts']]);
    erel(g, [[pat.right, 40], [conv.x, 40]], 'one', 'zmany');
    erel(g, [[conv.right, 40], [msg.x, 40]], 'one', 'zmany');
    erel(g, [[msg.right, 40], [med.x, 40]], 'one', 'zone');
    const Y2 = 196;
    const bk = ent(g, X[0], Y2, W, 'bookings', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'patient_id', 'uuid'], ['FK', 'service_id', 'uuid'], ['FK', 'practitioner_id', 'uuid'],
      ['FK UK', 'proposal_id', 'uuid?'], ['', 'attendee_name', 'text'], ['', 'period', 'tstzrange'], ['', 'price', 'numeric'], ['', 'status', 'text'], ['', 'source', 'text'],
      ['UK', 'reference', 'text'], ['', 'msg_consent', 'bool'], ['', 'cancel_reason', 'text?']]);
    const pp = ent(g, X[1], Y2, W, 'booking_proposals', [['PK', 'id', 'uuid'], ['FK', 'conversation_id', 'uuid'], ['', 'kind', 'text'], ['FK', 'booking_id', 'uuid?'], ['FK', 'service_id', 'uuid?'],
      ['FK', 'practitioner_id', 'uuid?'], ['', 'starts_at', 'ts?'], ['', 'attendee_name', 'text?'], ['', 'status', 'text'], ['', 'expires_at', 'ts']]);
    const rm = ent(g, X[0], bk.bottom + 30, W, 'reminders', [['PK', 'id', 'uuid'], ['FK', 'booking_id', 'uuid'], ['', 'scheduled_at', 'ts'], ['', 'status', 'text'], ['', 'wa_message_id', 'text?']]);
    erel(g, [[pat.cx, pat.bottom], [pat.cx, Y2]], 'one', 'zmany');
    erel(g, [[conv.cx, conv.bottom], [conv.cx, Y2]], 'one', 'zmany');
    erel(g, [[pp.x, bk.rowY(5)], [bk.right, bk.rowY(5)]], 'zone', 'zone');
    erel(g, [[bk.cx, bk.bottom], [bk.cx, rm.y]], 'one', 'zmany');
    erLegend(g, 490, 206);
    note(g, 328, 206, 150, 'service_id, practitioner_id → ERD 2.\nassigned_user_id → users (ERD 1).\nts = timestamptz.');
    note(g, 328, 318, 308, 'booking_proposals.kind is book, reschedule or cancel. A reschedule or cancel proposal points to its booking (booking_id). The server applies a proposal only when the patient taps Confirm (BR-02).');
    note(g, 166, 372, 300, 'bookings.period has an exclusion constraint: two active bookings of one practitioner can never overlap (FR-BK-04). attendee_name may differ from the patient: the phone owner can book for a child (BR-10).');
    note(g, 166, 446, 300, 'messages.processed_at stays empty until a worker reads the message in a batch (ADR-09). conversations.last_patient_msg_at drives the 24-hour window (FR-WA-09).');
  }
  function erdKnowledge(svg) {
    svg.setAttribute('viewBox', '0 0 640 400');
    erDefs();
    const g = el('g', {}, svg);
    const X = [4, 166, 328, 490], W = 146;
    const src = ent(g, X[0], 4, W, 'knowledge_sources', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'type', 'file | faq'], ['', 'title', 'text'], ['', 'storage_key', 'text?'],
      ['', 'faq_answer', 'text?'], ['', 'status', 'text'], ['', 'error', 'text?'], ['', 'price_conflicts', 'jsonb']]);
    const ch = ent(g, X[1], 4, W, 'knowledge_chunks', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'source_id', 'uuid'], ['', 'content', 'text'], ['', 'embedding', 'vector'], ['', 'tsv', 'tsvector']]);
    erel(g, [[src.right, 40], [ch.x, 40]], 'one', 'zmany');
    const Y2 = 184;
    const uq = ent(g, X[0], Y2, W, 'unanswered_questions', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'question', 'text'], ['', 'embedding', 'vector'], ['', 'count', 'int'],
      ['', 'is_medical', 'bool'], ['', 'status', 'text'], ['FK', 'answer_source_id', 'uuid?'], ['', 'last_asked_at', 'ts']]);
    erel(g, [[src.cx, src.bottom], [src.cx, uq.y]], 'zone', 'zmany');
    ent(g, X[2], 4, W, 'agent_traces', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'message_id', 'uuid'], ['', 'model', 'text'], ['', 'retrieved', 'jsonb'], ['', 'tool_calls', 'jsonb'], ['', 'tokens_in', 'int'], ['', 'tokens_out', 'int'], ['', 'cost_usd', 'numeric'], ['', 'latency_ms', 'int']]);
    ent(g, X[3], 4, W, 'audit_logs', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'actor_type', 'text'], ['', 'actor_id', 'uuid?'], ['', 'action', 'text'], ['', 'target', 'text'], ['', 'details', 'jsonb'], ['', 'created_at', 'ts']]);
    const sa = ent(g, X[2], Y2, W, 'staff_alerts', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['FK', 'conversation_id', 'uuid'], ['', 'level', 'smallint'], ['', 'sent_to', 'text[]'], ['', 'sent_at', 'ts'], ['', 'acknowledged_at', 'ts?']]);
    ent(g, X[3], Y2, W, 'data_requests', [['PK', 'id', 'uuid'], ['FK', 'clinic_id', 'uuid'], ['', 'patient_phone', 'text'], ['', 'kind', 'export | delete'], ['', 'status', 'text'], ['', 'requested_at', 'ts'], ['', 'done_at', 'ts?']]);
    note(g, 166, 108, 150, 'Indexes: HNSW on embedding (chunks and unanswered questions), GIN on tsv.');
    note(g, 166, 184, 150, 'A new unanswered question joins an open one when their embeddings are close (cosine ≥ 0.85); count goes up (FR-DB-05).');
    note(g, 328, sa.bottom + 12, 308, 'agent_traces.message_id → messages (ERD 3), one trace per agent turn (NFR-OBS-01). audit_logs is append-only (NFR-SEC-06). staff_alerts: level 1 is the first alert, level 2 the escalation when acknowledged_at stays empty past escalate_min (FR-HO-06).');
  }

  /* =====================================================================
     8. SERVICE CLASS DIAGRAMS
     ===================================================================== */
  function agentCore(svg) {
    svg.setAttribute('viewBox', '0 0 640 560');
    const g = el('g', {}, svg);
    const cs = cls(g, 196, 4, 248, { name: 'ConversationService', attrs: ['channel: MessagingChannel', 'stt: SpeechToText', 'lock: ConversationLock'],
      ops: ['+ handleBatch(conversationId)', '+ handleButton(reply)', '+ takeOver(id, user)', '+ release(id)'] });
    const Y2 = 160;
    const sg = cls(g, 4, Y2, 150, { name: 'SafetyGuard', ops: ['+ screenInput(msg, cfg)', '+ checkOutput(reply, ev)'] });
    const ao = cls(g, 166, Y2, 150, { name: 'AgentOrchestrator', attrs: ['llm: LLMProvider', 'maxToolCalls = 5'], ops: ['+ handle(turn): Result'] });
    const bs = cls(g, 328, Y2, 150, { name: 'BookingService', attrs: ['provider: BookingProvider'], ops: ['+ availability(q)', '+ propose(req)', '+ proposeChange(id, start)', '+ proposeCancel(id)', '+ apply(proposalId)'] });
    const hs = cls(g, 490, Y2, 146, { name: 'HandoffService', ops: ['+ handoff(id, why, prio)', '+ summarize(id)', '+ alertStaff(id, level)'] });
    L(g, [[320, cs.bottom], [320, 140]], { dash: '4 3' });
    label(g, 326, 128, '«use»', { size: 7.9, anchor: 'start' });
    L(g, [[sg.cx, 140], [hs.cx, 140]], { dash: '4 3' });
    [sg, ao, bs, hs].forEach(c => L(g, [[c.cx, 140], [c.cx, Y2]], { dash: '4 3', end: 'open' }));

    const Y3 = 330;
    const cb = cls(g, 4, Y3, 150, { name: 'ContextBuilder', ops: ['+ build(conv, clinic)'] });
    const trg = cls(g, 166, Y3, 150, { name: 'ToolRegistry', ops: ['+ specs(): ToolSpec[]', '+ execute(name, args, ctx)'] });
    const bp = cls(g, 328, Y3, 150, { st: 'interface', name: 'BookingProvider', it: true, ops: ['+ getAvailability(q)', '+ create(req)', '+ update(id, start)', '+ cancel(id)'] });
    const tc = cls(g, 490, Y3, 146, { st: 'built by the server', name: 'ToolContext', attrs: ['clinicId: UUID', 'patientPhone: E164', 'conversationId: UUID', 'sandbox: bool'], noOps: true });
    L(g, [[ao.x + 20, ao.bottom], [ao.x + 20, 312], [cb.cx, 312], [cb.cx, Y3]], { dash: '4 3', end: 'open' });
    L(g, [[ao.cx + 20, ao.bottom], [ao.cx + 20, Y3]], { dash: '4 3', end: 'open' });
    L(g, [[ao.x, 196], [sg.right, 196]], { dash: '4 3', end: 'open' });
    L(g, [[bs.cx, bs.bottom], [bs.cx, Y3]], { dash: '4 3', end: 'open' });
    L(g, [[trg.right, Y3 + 30], [322, Y3 + 30], [322, bs.bottom - 12], [bs.x, bs.bottom - 12]], { dash: '4 3', end: 'open' });
    label(g, 318, 300, 'booking tools', { size: 7.6, anchor: 'end' });

    const Y4 = 470;
    const rt = cls(g, 4, Y4, 150, { name: 'Retriever', attrs: ['embedder: EmbeddingProvider'], ops: ['+ search(clinic, q, k)'] });
    const tl = cls(g, 166, Y4, 150, { st: 'interface', name: 'Tool', it: true, ops: ['+ name: string', '+ run(args, ctx)'] });
    const ib = cls(g, 328, Y4, 150, { name: 'InternalBookingProvider', attrs: ['tables of ERD 2 and 3'], noOps: true });
    const gc = cls(g, 490, Y4, 146, { st: 'later (FR-BK-07)', name: 'GoogleCalendarProvider', fut: true, attrs: ['Calendar API v3'], noOps: true });
    L(g, [[cb.cx, cb.bottom], [cb.cx, Y4]], { dash: '4 3', end: 'open' });
    L(g, [[trg.cx, trg.bottom], [trg.cx, Y4]], { start: 'dia' });
    T(g, trg.cx + 5, Y4 - 8, '*', { size: 9.5 });
    L(g, [[ib.cx, Y4], [ib.cx, bp.bottom]], { dash: '4 3', end: 'tri' });
    L(g, [[gc.cx, Y4], [gc.cx, 448], [440, 448], [440, bp.bottom]], { dash: '4 3', end: 'tri', stroke: C.fut });
  }
  function providers(svg) {
    svg.setAttribute('viewBox', '0 0 640 262');
    const g = el('g', {}, svg);
    const mc = cls(g, 4, 4, 236, { st: 'interface', name: 'MessagingChannel', it: true, ops: ['+ send(to, message): MsgId', '+ parseWebhook(body): Incoming[]', '+ verify(signature, body): bool'] });
    const lp = cls(g, 246, 4, 128, { st: 'interface', name: 'LLMProvider', it: true, ops: ['+ complete(req): Reply', '+ countTokens(req)'] });
    const ep = cls(g, 380, 4, 128, { st: 'interface', name: 'EmbeddingProvider', it: true, ops: ['+ embed(texts)', '+ dimensions(): int'] });
    const sp = cls(g, 514, 4, 122, { st: 'interface', name: 'SpeechToText', it: true, ops: ['+ transcribe(audio)'] });
    const Y = 150;
    const w1 = cls(g, 4, Y, 115, { name: 'WhatsAppChannel', attrs: ['Cloud API'], noOps: true });
    const w2 = cls(g, 125, Y, 115, { name: 'PlaygroundChannel', attrs: ['sandbox = true'], noOps: true });
    const c1 = cls(g, 246, Y, 128, { name: 'ClaudeProvider', attrs: ['turn: sonnet-5-5', 'small: haiku-5-5'], noOps: true });
    const e1 = cls(g, 380, Y, 128, { st: 'vendor in D2', name: 'EmbeddingAdapter', noOps: true, attrs: ['multilingual'] });
    const s1 = cls(g, 514, Y, 122, { st: 'vendor in D2', name: 'SttAdapter', noOps: true, attrs: ['Arabic dialects'] });
    [[w1, mc, 62], [w2, mc, 182], [c1, lp], [e1, ep], [s1, sp]].forEach(([i, f, x]) => {
      const xx = x || i.cx;
      L(g, [[xx, Y], [xx, f.bottom]], { dash: '4 3', end: 'tri' });
    });
    T(g, 4, 250, 'Business logic depends only on the interfaces (NFR-SCM-02). A new provider is a new class; nothing else changes.', { size: 8.2, fill: C.soft, it: true });
  }

  /* =====================================================================
     9. ACTIVITY DIAGRAMS
     ===================================================================== */
  function actIncoming(svg) {
    svg.setAttribute('viewBox', '0 0 640 830');
    const g = el('g', {}, svg);
    const [A, B] = lanes(g, [['Webhook ingress', 150], ['Conversation worker', 246], ['Agent core', 236]], 4, 822);
    const C1 = 470, C2 = 590;
    // ingress
    const s = startN(g, A, 46);
    const a1 = act(g, A, 86, 130, 30, 'Receive POST from Meta');
    const d1 = dec(g, A, 134);
    const f1 = flowFinal(g, 26, 134);
    const a2 = act(g, A, 188, 130, 40, 'Save message (unique wa_message_id)');
    const d2 = dec(g, A, 240);
    const f2 = flowFinal(g, 26, 240);
    const a3 = act(g, A, 292, 130, 40, 'Enqueue the job, reply 200 within 5 s');
    flow(g, [s.b, a1.t]); flow(g, [a1.b, d1.t]);
    flow(g, [d1.l, f1.r]); label(g, 26, 152, '[bad signature]', { size: 7.8, it: true, anchor: 'start' });
    flow(g, [d1.b, a2.t], '[valid]', [A + 6, 156], { anchor: 'start' });
    flow(g, [a2.b, d2.t]);
    flow(g, [d2.l, f2.r]); label(g, 26, 258, '[already seen]', { size: 7.8, it: true, anchor: 'start' });
    flow(g, [d2.b, a3.t], '[new]', [A + 6, 262], { anchor: 'start' });
    // worker
    const b1 = act(g, B, 292, 200, 32, 'Lock the conversation; wait 4 s; read all new messages as one batch');
    const b2 = act(g, B, 344, 200, 32, 'Load patient and clinic. Voice: transcribe. Image or file: store it.');
    const d3 = dec(g, B, 394);
    const b3 = act(g, B - 62, 462, 112, 48, 'Confirm the proposal, create the booking (no LLM)');
    const e1 = endN(g, B - 62, 518);
    const d4 = dec(g, B + 62, 394);
    const b4 = act(g, B + 62, 469, 112, 62, 'Agent off: send the away message. Human or urgent: no reply; staff see it.');
    const e2 = endN(g, B + 62, 518);
    flow(g, [a3.r, b1.l]);
    flow(g, [b1.b, b2.t]); flow(g, [b2.b, d3.t]);
    flow(g, [d3.l, [B - 62, 394], b3.t], '[Confirm button]', [B - 66, 382], { anchor: 'end' });
    flow(g, [d3.r, d4.l], '[other]', [B + 31, 384]);
    flow(g, [d4.b, b4.t], '[agent off · human · urgent]', [B + 56, 420], { anchor: 'end', max: 52 });
    flow(g, [b3.b, e1.t]); flow(g, [b4.b, e2.t]);
    // agent core
    const c1 = act(g, C1, 394, 130, 40, 'Screen input: red flags, injection');
    flow(g, [d4.r, c1.l], '[agent · waiting, not urgent]', [379, 377], { max: 60 });
    const d5 = dec(g, C1, 446);
    flow(g, [c1.b, d5.t]);
    const c2 = act(g, C2, 446, 88, 70, 'Fixed emergency message · urgent · alert on-duty phones');
    const e3 = endN(g, C2, 510);
    flow(g, [d5.r, c2.l], '[red flag]', [513, 438]);
    flow(g, [c2.b, e3.t]);
    const c3 = act(g, C1, 500, 130, 40, 'Build context (prompt layers, history, passages)');
    flow(g, [d5.b, c3.t], '[clear]', [C1 + 6, 466], { anchor: 'start' });
    const c4 = act(g, C1, 556, 130, 32, 'Call the LLM with tool specs');
    const d6 = dec(g, C1, 604);
    const c5 = act(g, C2, 604, 88, 44, 'Run the tool with server context');
    const c6 = act(g, C1, 658, 130, 40, 'Check the reply against tool results');
    const d7 = dec(g, C1, 710);
    const c7 = act(g, C2, 710, 88, 44, 'Retry once, else hand off');
    const e4 = endN(g, C2, 762);
    flow(g, [c3.b, c4.t]); flow(g, [c4.b, d6.t]);
    flow(g, [d6.r, c5.l], '[tool call, < 5]', [513, 594]);
    flow(g, [c5.t, [C2, 556], c4.r]);
    flow(g, [d6.b, c6.t], '[final reply]', [C1 + 6, 626], { anchor: 'start' });
    flow(g, [c6.b, d7.t]);
    flow(g, [d7.r, c7.l], '[mismatch]', [C1 + 50, 700]);
    flow(g, [c7.b, e4.t]);
    const b5 = act(g, B, 760, 200, 32, 'Send the reply; mark the batch processed; save the trace');
    const e5 = endN(g, B, 804);
    flow(g, [d7.b, [C1, 760], b5.r], '[ok]', [C1 + 6, 734], { anchor: 'start' });
    flow(g, [b5.b, e5.t]);
  }

  function actBooking(svg) {
    svg.setAttribute('viewBox', '0 0 640 670');
    const g = el('g', {}, svg);
    const cx = 170, w = 240;
    const s = startN(g, cx, 14);
    const a1 = act(g, cx, 52, w, 30, 'Patient asks to book');
    const m0 = dec(g, cx, 94);
    const a2 = act(g, cx, 138, w, 40, 'Ask only for what is missing: service, day, doctor, who the visit is for (FR-AG-05)');
    const m1 = dec(g, cx, 184);
    const a3 = act(g, cx, 226, w, 30, 'check_availability (service, optional doctor or gender)');
    const d1 = dec(g, cx, 268);
    const a4 = act(g, 345, 268, 100, 40, 'Offer the nearest free days');
    const a5 = act(g, cx, 312, w, 30, 'Send up to 10 slots as an interactive list');
    const a6 = act(g, cx, 358, w, 40, 'Patient picks a slot; ask the attendee’s name if unknown (BR-10)');
    const a7 = act(g, cx, 410, w, 40, 'propose_booking: summary with Confirm and Edit (valid 30 min)');
    const d2 = dec(g, cx, 460);
    const f1 = flowFinal(g, 70, 460);
    const a8 = act(g, cx, 510, w, 40, 'Server re-checks the slot and inserts the booking');
    const d3 = dec(g, cx, 560);
    const a9 = act(g, cx, 608, w, 40, 'Send the confirmation with the reference; schedule the reminder');
    const e = endN(g, cx, 652);
    flow(g, [s.b, a1.t]); flow(g, [a1.b, m0.t]); flow(g, [m0.b, a2.t]); flow(g, [a2.b, m1.t]); flow(g, [m1.b, a3.t]);
    flow(g, [a3.b, d1.t]);
    flow(g, [d1.r, a4.l], '[none free]', [d1.r[0] + 34, 258]);
    flow(g, [a4.t, [345, 94], m0.r]);
    flow(g, [d1.b, a5.t], '[free slots]', [cx + 6, 288], { anchor: 'start' });
    flow(g, [a5.b, a6.t]); flow(g, [a6.b, a7.t]); flow(g, [a7.b, d2.t]);
    flow(g, [d2.r, [414, 460], [414, 94], [345, 94]]);
    label(g, 408, 440, '[Edit]', { size: 8.1, it: true, anchor: 'end' });
    flow(g, [d2.l, f1.r]); label(g, 70, 476, '[no reply in 30 min]', { size: 7.8, it: true });
    flow(g, [d2.b, a8.t], '[Confirm]', [cx + 6, 482], { anchor: 'start' });
    flow(g, [a8.b, d3.t]);
    flow(g, [d3.l, [30, 560], [30, 184], m1.l]);
    label(g, 36, 540, '[slot taken: apologise]', { size: 7.8, it: true, anchor: 'start' });
    flow(g, [d3.b, a9.t], '[inserted]', [cx + 6, 582], { anchor: 'start' });
    flow(g, [a9.b, e.t]);
    const n1 = note(g, 430, 196, 206, 'Prices, durations and offers come from clinic data (services, offers), never from the model or the knowledge base (BR-08).');
    const n2 = note(g, 430, 386, 206, 'The Confirm button is handled by the server. The LLM has no tool that saves a booking (BR-02).');
    const n3 = note(g, 430, 500, 206, 'Two patients tap the same slot: the database accepts one, the other gets new slots (FR-BK-04).');
    tie(g, n1, [a3.r[0], a3.r[1]]); tie(g, n2, [a7.r[0], a7.r[1]]); tie(g, n3, [a8.r[0], a8.r[1]]);
  }

  function actChange(svg) {
    svg.setAttribute('viewBox', '0 0 640 550');
    const g = el('g', {}, svg);
    const cx = 170, w = 240;
    const s = startN(g, cx, 14);
    const a1 = act(g, cx, 52, w, 30, 'Patient asks to cancel or reschedule');
    const a2 = act(g, cx, 98, w, 30, 'list_my_bookings (sender’s phone only)');
    const d1 = dec(g, cx, 144);
    const a3 = act(g, 370, 144, 110, 40, 'Say there is no upcoming booking');
    const e1 = endN(g, 370, 194);
    const a4 = act(g, cx, 192, w, 30, 'Agree which booking (ask if several)');
    const d2 = dec(g, cx, 238);
    const a5 = act(g, 370, 238, 110, 40, 'Hand off to staff with the reason (BR-03)');
    const e2 = endN(g, 446, 238);
    const d3 = dec(g, cx, 290);
    const a6 = act(g, cx, 340, w, 30, 'propose_cancellation: summary with Confirm');
    const a7 = act(g, 370, 340, 110, 52, 'Availability steps, then propose_reschedule');
    const m = dec(g, cx, 398);
    const d4 = dec(g, cx, 440);
    const f1 = flowFinal(g, 70, 440);
    const a8 = act(g, cx, 490, w, 40, 'Server applies the change, sends the confirmation, moves or cancels the reminder');
    const e3 = endN(g, cx, 534);
    flow(g, [s.b, a1.t]); flow(g, [a1.b, a2.t]); flow(g, [a2.b, d1.t]);
    flow(g, [d1.r, a3.l], '[none]', [d1.r[0] + 34, 134]); flow(g, [a3.b, e1.t]);
    flow(g, [d1.b, a4.t], '[one or more]', [cx + 6, 164], { anchor: 'start' });
    flow(g, [a4.b, d2.t]);
    flow(g, [d2.r, a5.l], '[inside window]', [d2.r[0] + 46, 228]); flow(g, [a5.r, e2.l]);
    flow(g, [d2.b, d3.t], '[outside window]', [cx + 6, 260], { anchor: 'start' });
    flow(g, [d3.b, a6.t], '[cancel]', [cx + 6, 310], { anchor: 'start' });
    flow(g, [d3.r, [370, 290], a7.t], '[reschedule]', [300, 280]);
    flow(g, [a6.b, m.t]); flow(g, [a7.b, [370, 398], m.r]);
    flow(g, [m.b, d4.t]);
    flow(g, [d4.l, f1.r]); label(g, 70, 456, '[no tap in 30 min]', { size: 7.8, it: true });
    flow(g, [d4.b, a8.t], '[taps Confirm]', [cx + 6, 460], { anchor: 'start' });
    flow(g, [a8.b, e3.t]);
    const n1 = note(g, 448, 82, 188, 'The tool sees only bookings made from the sender’s phone (SAF-04).');
    const n2 = note(g, 448, 200, 188, 'The window is booking_rules.cancel_window_h, set by the clinic.');
    const n3 = note(g, 448, 430, 188, 'The LLM has no tool that changes a booking. The server applies the proposal only on the Confirm tap (BR-02).');
    tie(g, n3, [a8.r[0], a8.r[1]]);
    tie(g, n1, [a2.r[0], a2.r[1]]);
  }

  /* =====================================================================
     10. SEQUENCE DIAGRAMS (generic layout from the reference engine)
     ===================================================================== */
  function seq(svg, spec) {
    const W = 640, parts = spec.parts, n = parts.length, m = spec.margin || 50, sp = (W - 2 * m) / (n - 1);
    const X = {}; parts.forEach((p, i) => { X[p.id] = m + i * sp; });
    const gF = el('g', {}, svg), gL = el('g', {}, svg), gH = el('g', {}, svg), gM = el('g', {}, svg);
    parts.forEach(p => {
      const x = X[p.id];
      if (p.actor) {
        el('circle', { cx: x, cy: 10, r: 5, fill: C.white, stroke: C.line }, gH);
        L(gH, [[x, 15], [x, 27]]); L(gH, [[x - 8, 20], [x + 8, 20]]); L(gH, [[x - 7, 36], [x, 27], [x + 7, 36]]);
        T(gH, x, 43, p.label, { size: 9, weight: 600, anchor: 'middle' });
      } else {
        const need = Math.max(tw(p.label, 9, 600), p.sub ? tw(p.sub, 7.9) : 0) + 12;
        const bw = Math.min(sp - 6, Math.max(64, need));
        if (need > sp - 6) warn('sequence header too wide: ' + p.label);
        el('rect', { x: x - bw / 2, y: 3, width: bw, height: 40, fill: C.head, stroke: C.line }, gH);
        if (p.sub) {
          T(gH, x, 17, p.label, { size: 9, weight: 600, anchor: 'middle', fill: C.navy });
          T(gH, x, 30, p.sub, { size: 7.9, anchor: 'middle', fill: C.soft });
        } else T(gH, x, 23, p.label, { size: 9, weight: 600, anchor: 'middle', fill: C.navy });
      }
    });
    let y = 70, num = 0;
    const stack = [];
    spec.steps.forEach(s => {
      if (s.m) {
        num++;
        const x1 = X[s.m[0]], x2 = X[s.m[1]];
        const txt = num + '. ' + s.t, avail = Math.abs(x2 - x1) - 14;
        const max = tw(txt, 8.4) > avail ? avail : undefined;
        const ls = max ? wrap(txt, max, 8.4) : [txt];
        if (Math.max(...ls.map(l => tw(l, 8.4))) > avail + 0.5) warn('message label wider than its lifelines: ' + txt);
        y += (ls.length - 1) * 10.5;
        L(gM, [[x1, y], [x2 + (x2 > x1 ? -1 : 1), y]], { dash: s.r ? '4 3' : null, end: s.r ? 'open' : 'arr' });
        label(gM, (x1 + x2) / 2, y - 7.5 - (ls.length - 1) * 5.25, txt, { size: 8.4, fill: C.ink, max });
        y += 25;
      } else if (s.self) {
        num++;
        const x = X[s.self], left = s.left !== undefined ? s.left : x > W - 170;
        const k = left ? -1 : 1;
        L(gM, [[x, y - 6], [x + 24 * k, y - 6], [x + 24 * k, y + 8], [x + 2 * k, y + 8]], { end: 'arr' });
        label(gM, x + 30 * k, y + 1, num + '. ' + s.t, { size: 8.4, fill: C.ink, anchor: left ? 'end' : 'start', max: s.max || 230 });
        const lines = wrap(num + '. ' + s.t, s.max || 230, 8.4).length;
        y += 30 + (lines - 1) * 10.5;
      } else if (s.frag) {
        stack.push({ kind: s.frag, cond: s.cond, y0: y - 14, span: s.span, elses: [] });
        y += 22;
      } else if (s.else) {
        stack[stack.length - 1].elses.push({ y: y - 12, cond: s.else });
        y += 20;
      } else if (s.end) {
        const f = stack.pop();
        const xs = f.span.map(id => X[id]);
        const x0 = Math.max(4, Math.min(...xs) - 40), x1 = Math.min(636, Math.max(...xs) + 40);
        const h = y - 10 - f.y0;
        el('rect', { x: x0, y: f.y0, width: x1 - x0, height: h, fill: 'none', stroke: C.soft, 'stroke-width': 0.9 }, gF);
        const tl = tw(f.kind, 8.4, 700) + 14;
        el('path', { d: `M${x0},${f.y0} H${x0 + tl} V${f.y0 + 9} L${x0 + tl - 6},${f.y0 + 15} H${x0} Z`, fill: C.head, stroke: C.soft, 'stroke-width': 0.9 }, gF);
        T(gF, x0 + 6, f.y0 + 7.5, f.kind, { size: 8.4, weight: 700, fill: C.navy });
        label(gM, x0 + tl + 6, f.y0 + 8, f.cond, { size: 8.2, fill: C.soft, it: true, anchor: 'start' });
        f.elses.forEach(e => {
          L(gF, [[x0, e.y], [x1, e.y]], { dash: '5 3', stroke: C.soft });
          label(gM, x0 + 8, e.y + 9, e.cond, { size: 8.2, fill: C.soft, it: true, anchor: 'start' });
        });
        y += 8;
      } else if (s.note) {
        const xs = s.over.map(id => X[id]);
        const x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34;
        const r = note(gM, Math.max(4, x0), y - 8, Math.min(636, x1) - Math.max(4, x0), s.note);
        y += r.h + 10;
      }
    });
    const yEnd = y - 6;
    parts.forEach(p => L(gL, [[X[p.id], p.actor ? 48 : 43], [X[p.id], yEnd]], { dash: '3 3', stroke: C.faint }));
    svg.setAttribute('viewBox', `0 0 ${W} ${yEnd + 6}`);
  }

  function seqBooking(svg) {
    seq(svg, {
      margin: 40,
      parts: [
        { id: 'p', label: 'Patient', actor: true },
        { id: 'wa', label: 'WhatsApp', sub: 'Cloud API' },
        { id: 'api', label: 'Webhook', sub: 'ingress' },
        { id: 'w', label: 'Worker', sub: 'conversation' },
        { id: 'ag', label: 'Agent', sub: 'orchestrator' },
        { id: 'llm', label: 'LLM', sub: 'provider' },
        { id: 'bk', label: 'Booking', sub: 'service' },
        { id: 'db', label: 'Postgres' }
      ],
      steps: [
        { m: ['p', 'wa'], t: '“Thursday evening”' },
        { m: ['wa', 'api'], t: 'POST webhook' },
        { m: ['api', 'wa'], t: '200 OK', r: true },
        { m: ['api', 'w'], t: 'job (queue)' },
        { m: ['w', 'ag'], t: 'handle(turn)' },
        { m: ['ag', 'llm'], t: 'prompt + tools' },
        { m: ['llm', 'ag'], t: 'tool_use', r: true },
        { m: ['ag', 'bk'], t: 'availability(...)' },
        { m: ['bk', 'db'], t: 'hours, blocks, bookings' },
        { m: ['bk', 'ag'], t: '3 free slots', r: true },
        { m: ['ag', 'llm'], t: 'tool result' },
        { m: ['llm', 'ag'], t: 'reply text', r: true },
        { m: ['w', 'wa'], t: 'interactive list of slots' },
        { m: ['wa', 'p'], t: 'slot list' },
        { note: 'The patient picks 19:00 and gives a name. The agent calls propose_booking; the worker sends the summary.', over: ['p', 'ag'] },
        { m: ['w', 'wa'], t: 'summary + Confirm · Edit' },
        { m: ['p', 'wa'], t: 'tap Confirm' },
        { m: ['wa', 'api'], t: 'button reply' },
        { m: ['api', 'w'], t: 'job (queue)' },
        { note: 'From here on the LLM is not called (BR-02).', over: ['ag', 'llm'] },
        { m: ['w', 'bk'], t: 'confirm(proposal_id)' },
        { m: ['bk', 'db'], t: 'INSERT booking' },
        { frag: 'alt', cond: '[slot still free]', span: ['wa', 'db'] },
        { m: ['db', 'bk'], t: 'ok', r: true },
        { m: ['bk', 'db'], t: 'INSERT reminder' },
        { m: ['w', 'wa'], t: '“Booked · LM-0214”' },
        { else: '[slot taken meanwhile]' },
        { m: ['db', 'bk'], t: 'exclusion violation', r: true },
        { m: ['w', 'wa'], t: 'apology + new slots' },
        { end: true }
      ]
    });
  }

  function seqEmergency(svg) {
    seq(svg, {
      margin: 40,
      parts: [
        { id: 'p', label: 'Patient', actor: true },
        { id: 'wa', label: 'WhatsApp', sub: 'Cloud API' },
        { id: 'w', label: 'Worker', sub: 'conversation' },
        { id: 'sg', label: 'SafetyGuard' },
        { id: 'db', label: 'Postgres' },
        { id: 'nt', label: 'Notifier' },
        { id: 'rt', label: 'Realtime', sub: 'SSE' },
        { id: 's', label: 'Staff', actor: true }
      ],
      steps: [
        { m: ['p', 'wa'], t: '“can’t breathe”' },
        { m: ['wa', 'w'], t: 'message (webhook, queue)' },
        { m: ['w', 'sg'], t: 'screen(batch)' },
        { m: ['sg', 'w'], t: 'RED_FLAG', r: true },
        { note: 'Deterministic path: the LLM is not called (ADR-05). The text names no condition.', over: ['w', 'sg'] },
        { m: ['w', 'wa'], t: 'fixed emergency message' },
        { m: ['wa', 'p'], t: 'guidance' },
        { m: ['w', 'db'], t: 'urgent, waiting_staff, audit, trace' },
        { m: ['w', 'rt'], t: 'conversation.urgent' },
        { m: ['rt', 's'], t: 'alert + sound' },
        { m: ['w', 'nt'], t: 'alertStaff(level 1)' },
        { m: ['nt', 'wa'], t: 'template alert to on-duty phones' },
        { m: ['wa', 's'], t: 'WhatsApp alert on the phone' },
        { frag: 'alt', cond: '[nobody opens it within escalate_min (10)]', span: ['wa', 's'] },
        { m: ['nt', 'wa'], t: 'alert the owner (level 2)' },
        { m: ['wa', 's'], t: 'escalation to the owner' },
        { else: '[staff opens the conversation]' },
        { m: ['s', 'db'], t: 'acknowledged_at = now' },
        { end: true }
      ]
    });
  }

  function seqTakeover(svg) {
    seq(svg, {
      margin: 44,
      parts: [
        { id: 's', label: 'Staff', actor: true },
        { id: 'ui', label: 'Dashboard', sub: 'browser' },
        { id: 'api', label: 'Dashboard', sub: 'API' },
        { id: 'db', label: 'Postgres' },
        { id: 'w', label: 'Worker', sub: 'conversation' },
        { id: 'wa', label: 'WhatsApp', sub: 'Cloud API' },
        { id: 'p', label: 'Patient', actor: true }
      ],
      steps: [
        { m: ['s', 'ui'], t: 'Take over' },
        { m: ['ui', 'api'], t: 'POST …/takeover' },
        { m: ['api', 'db'], t: 'UPDATE … WHERE status <> human' },
        { frag: 'alt', cond: '[row updated]', span: ['ui', 'wa'] },
        { m: ['api', 'wa'], t: 'notice: “Sara joined”' },
        { m: ['wa', 'p'], t: 'notice' },
        { m: ['api', 'ui'], t: '200', r: true },
        { else: '[another staff member was faster]' },
        { m: ['api', 'ui'], t: '409 + who has it', r: true },
        { end: true },
        { m: ['p', 'wa'], t: 'message' },
        { m: ['wa', 'w'], t: 'job (webhook, queue)' },
        { self: 'w', t: 'status = human: no agent reply (BR-06)', max: 130, left: true },
        { s: 1 },
        { m: ['s', 'ui'], t: 'write a reply' },
        { m: ['ui', 'api'], t: 'POST …/messages' },
        { frag: 'alt', cond: '[last patient message < 24 h]', span: ['ui', 'wa'] },
        { m: ['api', 'wa'], t: 'send as staff' },
        { else: '[window closed (FR-WA-09)]' },
        { m: ['api', 'ui'], t: '409: pick a template', r: true },
        { end: true },
        { m: ['s', 'ui'], t: 'Return to assistant' },
        { m: ['ui', 'api'], t: 'POST …/release' },
        { m: ['api', 'db'], t: 'status = agent' },
        { m: ['api', 'wa'], t: 'notice: “back to the assistant”' }
      ].filter(x => !x.s)
    });
  }

  function seqReminder(svg) {
    seq(svg, {
      margin: 50,
      parts: [
        { id: 'sch', label: 'Scheduler' },
        { id: 'db', label: 'Postgres' },
        { id: 'w', label: 'Worker' },
        { id: 'wa', label: 'WhatsApp', sub: 'Cloud API' },
        { id: 'p', label: 'Patient', actor: true }
      ],
      steps: [
        { frag: 'loop', cond: '[every 5 minutes]', span: ['sch', 'w'] },
        { m: ['sch', 'db'], t: 'due reminders (scheduled_at ≤ now)' },
        { m: ['db', 'sch'], t: 'rows', r: true },
        { m: ['sch', 'w'], t: 'enqueue send_reminder' },
        { end: true },
        { m: ['w', 'wa'], t: 'template: reminder + Confirm · Reschedule' },
        { m: ['wa', 'w'], t: 'wa_message_id', r: true },
        { m: ['w', 'db'], t: 'reminder.status = sent' },
        { m: ['wa', 'p'], t: 'reminder (24 h before)' },
        { frag: 'alt', cond: '[taps Confirm]', span: ['db', 'p'] },
        { m: ['p', 'wa'], t: 'Confirm' },
        { m: ['wa', 'w'], t: 'button reply (webhook, queue)' },
        { m: ['w', 'db'], t: 'booking.status = confirmed' },
        { m: ['w', 'wa'], t: '“See you tomorrow”' },
        { else: '[taps Reschedule]' },
        { m: ['p', 'wa'], t: 'Reschedule' },
        { m: ['wa', 'w'], t: 'button reply (webhook, queue)' },
        { self: 'w', t: 'start UC-03 with this booking', max: 150 },
        { end: true }
      ]
    });
  }

  function seqIngest(svg) {
    seq(svg, {
      margin: 44,
      parts: [
        { id: 'o', label: 'Owner', actor: true },
        { id: 'ui', label: 'Dashboard', sub: 'browser' },
        { id: 'api', label: 'Dashboard', sub: 'API' },
        { id: 'st', label: 'Storage', sub: 'S3' },
        { id: 'iw', label: 'Ingestion', sub: 'worker' },
        { id: 'em', label: 'Embeddings' },
        { id: 'db', label: 'Postgres' }
      ],
      steps: [
        { m: ['o', 'ui'], t: 'upload price-list.pdf' },
        { m: ['ui', 'api'], t: 'POST /knowledge/sources' },
        { m: ['api', 'st'], t: 'put file' },
        { m: ['api', 'db'], t: 'source: status = indexing' },
        { m: ['api', 'ui'], t: '202 Accepted', r: true },
        { m: ['api', 'iw'], t: 'job ingest(source_id) via queue' },
        { m: ['iw', 'st'], t: 'get file', r: false },
        { self: 'iw', t: 'extract text, split into chunks', max: 120, left: true },
        { frag: 'alt', cond: '[text extracted]', span: ['ui', 'db'] },
        { m: ['iw', 'em'], t: 'embed(chunks)' },
        { m: ['em', 'iw'], t: 'vectors', r: true },
        { m: ['iw', 'db'], t: 'read services and offers' },
        { self: 'iw', t: 'flag prices that differ from clinic data (BR-08)', max: 120, left: true },
        { m: ['iw', 'db'], t: 'INSERT chunks, price_conflicts, ready' },
        { else: '[scanned or broken file]' },
        { m: ['iw', 'db'], t: 'status = failed + reason' },
        { end: true },
        { m: ['iw', 'ui'], t: 'event knowledge.source_ready (Realtime)' }
      ]
    });
  }

  /* =====================================================================
     11. STATE MACHINES
     ===================================================================== */
  function stConversation(svg) {
    svg.setAttribute('viewBox', '0 0 640 330');
    const g = el('g', {}, svg);
    const i0 = startN(g, 24, 80);
    const ag = state(g, 160, 80, 140, 56, 'agent', 'the AI replies');
    const ws = state(g, 476, 80, 160, 56, 'waiting_staff', 'entry / alert staff; AI still answers non-urgent questions');
    const hu = state(g, 476, 262, 160, 56, 'human', 'AI sends nothing (BR-06)');
    const cl = state(g, 160, 262, 140, 56, 'closed', 'history kept');
    flow(g, [i0.r, [ag.x, 80]]);
    label(g, 52, 68, 'first message', { size: 7.8, it: true });
    tr(g, ag, ws, 'handoff · red flag · no answer', { ly: -10 });
    tr(g, ws, hu, 'staff takes over', { lx: 8, anchor: 'start' });
    tr(g, ag, hu, 'staff takes over', { off: -7, lx: 34, ly: -6 });
    tr(g, hu, ag, 'staff returns', { off: -7, lx: -34, ly: 6 });
    tr(g, ag, cl, 'idle 24 h · staff closes', { off: 8, lx: -10, anchor: 'end', max: 70 });
    tr(g, cl, ag, 'new message', { off: 8, lx: 10, anchor: 'start', max: 60 });
    tr(g, hu, cl, 'staff closes', { ly: 10 });
    note(g, 548, 132, 88, 'priority (normal or urgent) is a separate flag. Agent off: the away message is sent; the state does not change.', { size: 8 });
  }

  function stBooking(svg) {
    svg.setAttribute('viewBox', '0 0 640 376');
    const g = el('g', {}, svg);
    el('rect', { x: 96, y: 14, width: 470, height: 152, rx: 12, fill: C.pkg, stroke: C.line, 'stroke-width': 1.1 }, g);
    T(g, 108, 28, 'active', { size: 9.6, weight: 700, fill: C.navy, fam: M });
    const i0 = startN(g, 30, 100);
    const bk = state(g, 220, 100, 130, 44, 'booked');
    const cf = state(g, 450, 100, 130, 44, 'confirmed');
    flow(g, [i0.r, [bk.x, 100]]);
    label(g, 62, 84, 'proposal confirmed\nor staff creates', { size: 7.6, it: true, max: 70 });
    tr(g, bk, cf, 'patient taps Confirm', { off: -6, ly: -10 });
    tr(g, cf, bk, 'rescheduled', { off: -6, ly: 10 });
    L(g, [[bk.cx - 22, bk.y], [bk.cx - 22, 52], [bk.cx + 22, 52], [bk.cx + 22, bk.y]], { end: 'arr' });
    label(g, bk.cx, 44, 'rescheduled', { size: 7.8, it: true });
    const ca = state(g, 150, 250, 120, 40, 'cancelled');
    const ns = state(g, 330, 250, 120, 40, 'no_show');
    const co = state(g, 510, 250, 120, 40, 'completed');
    flow(g, [[150, 166], ca.t], 'patient or staff cancels', [156, 192], { anchor: 'start' });
    flow(g, [[330, 166], ns.t], 'staff marks not attended', [336, 192], { anchor: 'start', max: 90 });
    flow(g, [[510, 166], co.t], 'staff marks attended (FR-BK-08)', [516, 192], { anchor: 'start', max: 90 });
    [ca, ns, co].forEach(s => { const e = endN(g, s.cx, 322); flow(g, [[s.cx, s.y + s.h], e.t]); });
    T(g, 4, 352, 'Transitions that leave the “active” box apply to both booked and confirmed.', { size: 8.2, fill: C.soft, it: true });
    T(g, 4, 367, 'A booking still active after its day is shown as “outcome not recorded”; it never changes state by itself.', { size: 8.2, fill: C.soft, it: true });
  }

  /* ---------- registry ---------- */
  const REG = {
    context, ucPatient, ucDashboard, architecture, layers, rag, domain, erdClinic, erdResources, erdConversations, erdKnowledge,
    agentCore, providers, actIncoming, actBooking, actChange, seqBooking, seqEmergency, seqTakeover, seqReminder, seqIngest,
    stConversation, stBooking
  };
  function draw(name, svg) {
    defs();
    if (!REG[name]) { warn('unknown diagram ' + name); return; }
    svg.setAttribute('font-family', F);
    try { REG[name](svg); } catch (err) { warn('diagram ' + name + ' failed: ' + err.message); }
  }
  return { draw };
})();
