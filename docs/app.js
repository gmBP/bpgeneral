const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };
const icon = (d) => {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); path.setAttribute('d', d); svg.append(path); return svg;
};

// รูปกระดาษมุมพับ พร้อมตัวอักษรบอกชนิดไฟล์
const fileIcon = (label) => {
  const svg = icon('M6 2h9l5 5v15H6zM15 2v5h5');
  const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  text.setAttribute('x', '13'); text.setAttribute('y', '17'); text.textContent = label;
  svg.append(text); return svg;
};
const FORMATS = [['word', 'Word', 'W'], ['pdf', 'PDF', 'PDF'], ['staff', 'บุคลากร', 'PDF'], ['outside', 'บุคคลภายนอก', 'PDF']];

SYSTEMS.forEach((s) => {
  const card = el(s.url ? 'a' : 'div', 'system' + (s.url ? '' : ' soon'));
  if (s.url) card.href = s.url;
  const text = el('span');
  text.append(el('b', '', s.name), el('small', '', s.url ? s.desc : 'เร็ว ๆ นี้'));
  card.append(icon(s.icon), text);
  $('systems').append(card);
});

function show() {
  const q = $('q').value.trim().toLowerCase();
  const has = (t) => t.toLowerCase().includes(q);
  const files = FILES.filter((f) => has([f.type, f.name, ...FORMATS.filter(([key]) => f[key]).map(([, name]) => name)].join(' ')));
  $('fileList').replaceChildren(...files.map((f) => {
    const card = el('div', 'file'), row = el('div', 'formats');
    FORMATS.filter(([key]) => f[key]).forEach(([key, name, label]) => {
      const a = el('a', key); a.href = f[key]; a.target = '_blank'; a.rel = 'noopener';
      a.title = 'เปิด ' + name; a.setAttribute('aria-label', `${f.name} ${name}`);
      a.append(fileIcon(label), el('span', '', name));
      row.append(a);
    });
    card.append(el('small', '', f.type), el('b', '', f.name), row);
    return card;
  }));
  const jobs = JOBS.filter((j) => has(j.name + ' ' + j.items.join(' ')));
  $('jobList').replaceChildren(...jobs.map((j) => {
    const d = el('details'), list = el('ul');
    d.append(el('summary', '', j.name), list);
    j.items.forEach((t) => list.append(t.startsWith('## ') ? el('li', 'sub', t.slice(3)) : el('li', '', t)));
    return d;
  }));
  $('files').hidden = !files.length;
  $('jobs').hidden = !jobs.length;
  $('none').hidden = !!(files.length || jobs.length);
}
$('q').addEventListener('input', show);
show();
