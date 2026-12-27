// Network first. Never store authenticated HTML, personal notes or video responses.
const root = '/app/subjects/dsa/learn/';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

function savedLessons() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('gradient_dsa_offline_v1');
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction('lessons').objectStore('lessons').getAll();
      read.onsuccess = () => resolve(read.result);
      read.onerror = () => reject(read.error);
      db.close();
    };
  });
}

const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const list = items => (items || []).map(item => '<li>' + escapeText(item) + '</li>').join('');
async function offlinePage(slug) {
  const records = await savedLessons().catch(() => []);
  const record = records.find(r => r.slug === slug);
  const lesson = record?.lesson;
  const title = escapeText(lesson?.title || 'Offline library');
  const parts = ['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>'+title+'</title><style>html{color-scheme:light dark}body{font:17px/1.65 system-ui;max-width:46rem;margin:auto;padding:24px;overflow-wrap:anywhere}img{width:100%}pre,table{display:block;overflow:auto;padding:12px;border:1px solid #8886}td,th{padding:5px}h1,h2{line-height:1.25}a{color:inherit}</style>',
    '<main><a href="'+root.slice(0,-1)+'">Gradient · Offline library</a><h1>'+title+'</h1><p>Reading offline. Reconnect for videos, labs and progress updates.</p>'];
  if (lesson) {
    parts.push('<p>'+escapeText(lesson.subtitle)+'</p>');
    for (const s of lesson.sections) {
      parts.push('<section id="'+escapeText(s.id)+'"><h2>'+escapeText(s.heading)+'</h2>');
      for (const p of s.paragraphs) parts.push('<p>'+escapeText(p)+'</p>');
      parts.push('<ul>'+list(s.bullets)+'</ul>');
      for (const c of s.callouts || []) parts.push('<strong>'+escapeText(c.title)+'</strong> '+escapeText(c.body));
      if (s.table) parts.push('<table>'+[s.table.headers,...s.table.rows].map(row=>'<tr>'+row.map(cell=>'<td>'+escapeText(cell)+'</td>').join('')+'</tr>').join('')+'</table>');
      if (s.workedTrace) parts.push('<h3>'+escapeText(s.workedTrace.title)+'</h3>'+escapeText(s.workedTrace.input)+'<ol>'+list(s.workedTrace.steps.map(step=>step.state+' — '+step.note))+'</ol>');
      for (const [language,block] of Object.entries(s.codeBlocks || {})) parts.push('<details><summary>'+escapeText(language)+'</summary><pre>'+escapeText(block.code)+'</pre></details>');
      parts.push('</section>');
    }
    for (const path of record.cachedDiagramPaths) if (/^\/dsa-learn\/diagrams\/[\w-]+\.svg$/.test(path)) parts.push('<img src="'+path+'" alt="'+escapeText(path.split('/').pop())+'">');
    for (const q of lesson.recallQuestions) parts.push('<details><summary>'+escapeText(q.question)+'</summary>'+escapeText(q.answer+' '+q.explanation)+'</details>');
    for (const group of lesson.exerciseGroups) parts.push('<h3>'+escapeText(group.title)+'</h3><ul>'+list(group.exercises.map(e=>e.title))+'</ul>');
    parts.push('<h2>Revision</h2><ul>'+list(lesson.revisionPoints)+'</ul>');
  } else if (slug) parts.push('<p>This lesson has not been downloaded.</p>');
  parts.push('<h2>Saved lessons</h2>');
  for (const r of records) parts.push('<p><a href="'+root+encodeURIComponent(r.slug)+'">'+escapeText(r.title)+'</a></p>');
  parts.push('</main></html>');
  return new Response(parts.join(''), {headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'"}});
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate' && (url.pathname === root.slice(0,-1) || url.pathname.startsWith(root))) {
    const slug = url.pathname.startsWith(root) ? url.pathname.slice(root.length).replace(/\/+$/, '') : '';
    event.respondWith(
      fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin' }).catch(() => offlinePage(slug))
    );
  } else if (url.pathname.startsWith('/dsa-learn/diagrams/')) {
    event.respondWith(
      fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin' }).catch(async () => {
        const cache = await caches.open('gradient-dsa-offline-lessons-v1');
        return (await cache.match(url.pathname)) || (await caches.match(event.request)) || Response.error();
      })
    );
  }
});
