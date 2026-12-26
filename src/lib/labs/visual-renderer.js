/* Semantic diagrams use color plus text, stroke patterns, arrows, and a text trace. */

const colors = {
  idle: { fill: '#F9F4E8', stroke: '#738079', text: '#243B32' },
  active: { fill: '#F9C74F', stroke: '#4C3611', text: '#30230D' },
  queued: { fill: '#F7A278', stroke: '#743719', text: '#4D2412' },
  done: { fill: '#2D6A4F', stroke: '#A7E4BF', text: '#FFFFFF' },
  rejected: { fill: '#F4C4BC', stroke: '#B73332', text: '#6C171B' },
};
const legend =
  '<div class="visual-legend" aria-label="Visualization state legend"><span class="state-idle">○ Unvisited / input</span><span class="state-active">↓ Active / comparing</span><span class="state-queued">◇ Frontier / selected terminal</span><span class="state-done">✓ Finalized / accepted</span><span class="state-rejected">× Rejected / excluded</span></div>';
function render(event, esc) {
  const s = event.scene;
  const svg = (body, width, height) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="min-width:${width > 1000 ? width : Math.min(width, 480)}px" role="img" aria-label="${esc(event.label)}"><defs><marker id="visual-arrow" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" refX="32" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6E6DE"/></marker></defs>${body}</svg>`;
  if (s?.kind === 'table') {
    const rows = s.data,
      cols = Math.max(1, ...rows.map((r) => r.length)),
      w = Math.max(580, cols * 65 + 100),
      h = Math.max(150, (rows.length + 1) * 42 + 20);
    let body = '';
    rows.forEach((r, i) => {
      body += `<text x="8" y="${i * 42 + 77}" fill="#D6E6DE" font-size="12">${esc(s.labels?.length === rows.length ? s.labels[i] : i)}</text>`;
      r.forEach((v, j) => {
        body += `<rect x="${85 + j * 65}" y="${i * 42 + 50}" width="60" height="36" rx="4" fill="#F9F4E8"/><text x="${115 + j * 65}" y="${i * 42 + 74}" text-anchor="middle" fill="#243B32" font-size="13">${esc(v)}</text>`;
      });
    });
    for (let j = 0; j < cols; j++)
      body += `<text x="${115 + j * 65}" y="30" text-anchor="middle" fill="#F9C74F" font-size="12">${esc(s.labels?.length === cols && s.labels.length !== rows.length ? s.labels[j] : j)}</text>`;
    return svg(body, w, h);
  }
  if (s?.kind === 'geometry') {
    const xs = s.points.map((p) => p[0]),
      ys = s.points.map((p) => p[1]),
      minX = Math.min(...xs),
      minY = Math.min(...ys),
      rangeX = Math.max(...xs) - minX || 1,
      rangeY = Math.max(...ys) - minY || 1,
      scale = Math.min(500 / rangeX, 300 / rangeY),
      pos = (p) => [70 + (p[0] - minX) * scale, 360 - (p[1] - minY) * scale];
    let body = '<path d="M40,20 V390 H620" stroke="#738079" fill="none"/>';
    s.lines.forEach(([a, b]) => {
      const [x, y] = pos(a),
        [xx, yy] = pos(b);
      body += `<line x1="${x}" y1="${y}" x2="${xx}" y2="${yy}" stroke="#F9C74F" stroke-width="4"/>`;
    });
    s.points.forEach((p, i) => {
      const [x, y] = pos(p);
      body += `<circle cx="${x}" cy="${y}" r="8" fill="${s.active?.includes(i) ? '#F7A278' : '#A7E4BF'}"/><text x="${x + 10}" y="${y - 12}" fill="#FFFFFF" font-size="12">${esc(p.join(', '))}</text>`;
    });
    return svg(body, 660, 420);
  }
  if (s?.kind === 'graph') {
    const nodes = s.nodes.map((n) => ({ ...n })),
      edges = s.edges;
    let w = 660,
      h = 420;
    const isTree =
      nodes.length &&
      edges.length === nodes.length - 1 &&
      edges.every((e) => e.u !== e.v) &&
      nodes.every((n) => edges.filter((e) => e.v === n.id).length <= 1);
    if (isTree && nodes.some((n) => n.x === undefined)) {
      const root = nodes.find((n) => !edges.some((e) => e.v === n.id)),
        seen = new Set();
      let leaf = 0,
        maxDepth = 0;
      const layout = (id, depth) => {
        if (seen.has(id)) return 0;
        seen.add(id);
        maxDepth = Math.max(depth, maxDepth);
        const n = nodes.find((n) => n.id === id),
          children = edges.filter((e) => e.u === id).map((e) => e.v);
        const xs = children.map((v) => layout(v, depth + 1));
        n.x = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 50 + leaf++ * 90;
        n.y = 45 + depth * 80;
        return n.x;
      };
      if (root) layout(root.id, 0);
      w = Math.max(660, leaf * 90 + 60);
      h = Math.max(420, maxDepth * 80 + 100);
    }
    nodes.forEach((n, i) => {
      if (n.x === undefined) {
        const angle = (2 * Math.PI * i) / Math.max(1, nodes.length) - Math.PI / 2;
        n.x = 330 + 235 * Math.cos(angle);
        n.y = 210 + 155 * Math.sin(angle);
      }
      w = Math.max(w, n.x + 80);
      h = Math.max(h, n.y + 65);
    });
    const byId = new Map(nodes.map((n) => [n.id, n]));
    let body = '';
    edges.forEach((e) => {
      const from = byId.get(e.u),
        to = byId.get(e.v);
      if (!from || !to) return;
      const st = e.status || 'idle',
        stroke =
          { done: '#A7E4BF', active: '#F9C74F', rejected: '#F17C7C', idle: '#A0B5AA' }[st] ||
          '#F7A278',
        dash = st === 'rejected' ? ' stroke-dasharray="6 5"' : '';
      if (e.u === e.v) {
        body += `<path d="M${from.x - 14},${from.y - 16} C${from.x - 70},${from.y - 80} ${from.x + 70},${from.y - 80} ${from.x + 14},${from.y - 16}" stroke="${stroke}" stroke-width="3" fill="none"${s.directed ? ' marker-end="url(#visual-arrow)"' : ''}/>`;
      } else {
        const dx = to.x - from.x,
          dy = to.y - from.y,
          len = Math.hypot(dx, dy) || 1,
          offset = edges.some((x) => x !== e && x.u === e.v && x.v === e.u) ? 12 : 0,
          mx = (from.x + to.x) / 2 - (dy / len) * offset,
          my = (from.y + to.y) / 2 + (dx / len) * offset;
        body += `<path d="M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}" stroke="${stroke}" stroke-width="${st === 'idle' ? 2 : 4}" fill="none"${dash}${s.directed ? ' marker-end="url(#visual-arrow)"' : ''}/>`;
        const label = e.label ?? e.w;
        if (label !== undefined)
          body += `<text x="${mx}" y="${my - 8}" fill="#FFFFFF" font-size="13" text-anchor="middle" stroke="#16382C" stroke-width="4" paint-order="stroke">${esc(label)}</text>`;
      }
    });
    nodes.forEach((n) => {
      const c = colors[n.status] || colors.idle,
        label = String(n.label),
        r = label.length > 10 ? 36 : 24;
      body += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="3"${n.status === 'rejected' ? ' stroke-dasharray="4 3"' : ''}/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="${c.text}" font-size="${label.length > 10 ? 10 : 13}">${esc(label)}</text><text x="${n.x}" y="${n.y + r + 17}" text-anchor="middle" fill="#D6E6DE" font-size="10">${esc(n.status === 'active' ? '↓ active' : n.status === 'done' ? '✓ accepted' : n.status === 'queued' ? '◇ frontier' : n.status === 'rejected' ? '× excluded' : 'node ' + n.id)}</text>`;
    });
    return svg(body, w, h);
  }
  const cells = event.cells,
    w = Math.max(580, cells.length * 75 + 20);
  let body = cells
    .map((c, i) => {
      const active = event.active.includes(i),
        co = colors[active ? 'active' : 'idle'];
      return `<rect x="${10 + i * 75}" y="36" width="66" height="58" rx="8" fill="${co.fill}" stroke="${co.stroke}" stroke-width="3"/><text x="${43 + i * 75}" y="72" text-anchor="middle" fill="${co.text}" font-size="16">${esc(c.value)}</text><text x="${43 + i * 75}" y="116" text-anchor="middle" fill="#D6E6DE" font-size="11">${s?.kind === 'bits' ? 'bit ' + s.labels[i] : '[' + i + '] id:' + c.id}</text>${active ? `<text x="${43 + i * 75}" y="22" text-anchor="middle" fill="#F9C74F" font-size="12">↓ active</text>` : ''}`;
    })
    .join('');
  if (!cells.length) body = '<text x="24" y="65" fill="#F9F4E8">Empty structure</text>';
  return svg(body, w, 145);
}
export default { render, legend };
