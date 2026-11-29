const BASE = (() => {
  const p = location.pathname;
  if (p.includes('/research-daily')) {
    const i = p.indexOf('/research-daily');
    return p.slice(0, i + '/research-daily'.length).replace(/\/?$/, '/');
  }
  return './';
})();

const DOW = ['一', '二', '三', '四', '五', '六', '日'];
const SECTION_IDS = ['rd-papers', 'rd-ai-tools', 'rd-me-math', 'rd-open-source', 'rd-tinkering'];
const SECTION_ORDER_KEY = 'research-daily.section-order.v1';

let digests = [];
let byDate = new Map();
let viewYear, viewMonth; // month 0-11
let currentDate = null;
let digestRequest = 0;

async function loadIndex() {
  const res = await fetch(BASE + 'digests/index.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('无法加载 digests/index.json');
  return res.json();
}

function parseYmd(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function setMonthLabels() {
  const text = `${viewYear} 年 ${String(viewMonth + 1).padStart(2, '0')} 月`;
  const a = document.getElementById('monthLabel');
  const b = document.getElementById('mobileMonthLabel');
  if (a) a.textContent = text;
  if (b) b.textContent = text;
}

function fillCalendar(el) {
  if (!el) return;
  el.innerHTML = '';
  DOW.forEach(d => {
    const s = document.createElement('div');
    s.className = 'cal-dow';
    s.textContent = d;
    el.appendChild(s);
  });

  const first = new Date(viewYear, viewMonth, 1);
  const startPad = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevDays = new Date(viewYear, viewMonth, 0).getDate();

  for (let i = 0; i < startPad; i++) {
    const day = prevDays - startPad + i + 1;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-cell outside-month';
    btn.textContent = String(day);
    btn.disabled = true;
    el.appendChild(btn);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-cell';
    btn.textContent = String(day);
    const entry = byDate.get(dateStr);
    if (entry) {
      btn.classList.add('has');
      btn.title = entry.title || dateStr;
      btn.setAttribute('aria-label', `${dateStr} ${entry.title || '科研日报'}`);
      btn.onclick = () => {
        closeMobilePanel();
        showDigest(entry);
      };
    } else {
      btn.disabled = true;
    }
    if (dateStr === currentDate) {
      btn.classList.add('active');
      btn.setAttribute('aria-current', 'date');
    }
    el.appendChild(btn);
  }

  const total = startPad + daysInMonth;
  const rem = (7 - (total % 7)) % 7;
  for (let i = 1; i <= rem; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-cell outside-month';
    btn.textContent = String(i);
    btn.disabled = true;
    el.appendChild(btn);
  }
}

function fillTimeline(list) {
  if (!list) return;
  list.innerHTML = '';
  if (!digests.length) {
    const empty = document.createElement('li');
    empty.className = 'timeline-empty';
    empty.textContent = '暂无归档记录';
    list.appendChild(empty);
    return;
  }
  digests.forEach(d => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.date = d.date;
    const date = document.createElement('time');
    date.className = 'timeline-date';
    date.dateTime = d.date;
    date.textContent = d.date;
    const subtitle = document.createElement('span');
    subtitle.className = 'timeline-subtitle';
    subtitle.textContent = d.subtitle || d.title || '';
    btn.append(date, subtitle);
    btn.title = d.title || d.subtitle || d.date;
    if (d.date === currentDate) {
      btn.classList.add('active');
      btn.setAttribute('aria-current', 'date');
    }
    btn.onclick = () => {
      closeMobilePanel();
      showDigest(d);
    };
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function syncChrome() {
  setMonthLabels();
  fillCalendar(document.getElementById('calendar'));
  fillCalendar(document.getElementById('mobileCalendar'));
  fillTimeline(document.getElementById('timeline'));
  fillTimeline(document.getElementById('mobileTimeline'));
  document.querySelectorAll('[data-archive-count]').forEach(el => { el.textContent = `${digests.length} 篇`; });
  updateNavButtons();
  const label = document.getElementById('mobileDateLabel');
  if (label) label.textContent = currentDate || '选择日期';
}

function currentIndex() {
  return digests.findIndex(d => d.date === currentDate);
}

function updateNavButtons() {
  const i = currentIndex();
  // digests sorted newest-first: "prev" = older = higher index, "next" = newer = lower index
  const hasOlder = i >= 0 && i < digests.length - 1;
  const hasNewer = i > 0;
  const pairs = [
    ['prevDigest', hasOlder],
    ['nextDigest', hasNewer],
    ['mobilePrev', hasOlder],
    ['mobileNext', hasNewer],
  ];
  pairs.forEach(([id, ok]) => {
    const el = document.getElementById(id);
    if (el) el.disabled = !ok;
  });
}

function goOlder() {
  const i = currentIndex();
  if (i >= 0 && i < digests.length - 1) showDigest(digests[i + 1]);
}

function goNewer() {
  const i = currentIndex();
  if (i > 0) showDigest(digests[i - 1]);
}

function closeMobilePanel() {
  const panel = document.getElementById('mobileDatePanel');
  const toggle = document.getElementById('mobileDateToggle');
  if (panel.hidden) return;
  const restoreFocus = panel.contains(document.activeElement);
  panel.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) toggle.focus({ preventScroll: true });
}

function initMobilePanel() {
  const toggle = document.getElementById('mobileDateToggle');
  const panel = document.getElementById('mobileDatePanel');
  toggle.addEventListener('click', () => {
    if (panel.hidden) {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    } else closeMobilePanel();
  });
  document.addEventListener('click', event => {
    if (!panel.hidden && !toggle.contains(event.target) && !panel.contains(event.target)) closeMobilePanel();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      closeMobilePanel();
      toggle.focus({ preventScroll: true });
    }
  });
  window.addEventListener('resize', () => {
    if (!toggle.offsetWidth) closeMobilePanel();
  });
}

function slugify(text, used) {
  let base = String(text)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u4e00-\u9fff-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n++}`;
  }
  used.add(id);
  return id;
}

function parseDigestHash(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  const match = raw.match(/^(20\d{2}-\d{2}-\d{2})(?:--(.+))?$/);
  let anchor = (match ? match[2] : raw) || null;
  if (anchor) {
    try { anchor = decodeURIComponent(anchor); } catch { /* Keep literal legacy fragments. */ }
  }
  return { date: match ? match[1] : null, anchor };
}

function anchorSlug(date, id) {
  const prefix = `${date}--`;
  return id.startsWith(prefix) ? id.slice(prefix.length) : id;
}

function digestHash(date, anchor) {
  return `#${date}--${encodeURIComponent(anchorSlug(date, anchor))}`;
}

function updateArticleHash(date, anchor) {
  const hash = digestHash(date, anchor);
  const path = location.pathname + location.search;
  if (location.hash !== hash) history.replaceState(null, '', `${path}${hash}`);
}

function articleAnchor(content, date, anchor) {
  const slug = anchorSlug(date, anchor);
  for (const id of [`${date}--${slug}`, slug]) {
    const target = document.getElementById(id);
    if (target && content.contains(target)) return target;
  }
  return null;
}

function jumpToArticleAnchor(content, date, anchor, behavior = 'smooth') {
  const target = articleAnchor(content, date, anchor);
  if (!target) return false;
  const section = target.closest('.digest-section');
  if (section) setDigestSectionExpanded(section, true);
  if (behavior === 'smooth' && matchMedia('(prefers-reduced-motion: reduce)').matches) behavior = 'instant';
  target.scrollIntoView({ behavior, block: 'start' });
  return true;
}

function linkArticleAnchor(link, content, date, anchor) {
  link.setAttribute('href', digestHash(date, anchor));
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== '_self') return;
    if (!jumpToArticleAnchor(content, date, anchor)) return;
    event.preventDefault();
    updateArticleHash(date, anchor);
  });
}

function qualifyDigestLinks(content, date) {
  content.querySelectorAll('a[href^="#"]').forEach(a => {
    const { date: targetDate, anchor } = parseDigestHash(a.getAttribute('href'));
    if (!anchor || (targetDate && targetDate !== date)) return;
    if (articleAnchor(content, date, anchor)) linkArticleAnchor(a, content, date, anchor);
  });
}

function assignHeadingIds(content, date) {
  const used = new Set();
  content.querySelectorAll('[id]').forEach(el => {
    used.add(el.id);
    used.add(anchorSlug(date, el.id));
  });
  content.querySelectorAll('h2, h3').forEach(heading => {
    if (!heading.id) heading.id = slugify(heading.textContent, used);
  });
}

function uiIcon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="#icon-${name}" /></svg>`;
}

function buildArticleToc(content, date) {
  if (!content.querySelector('h2, h3')) return null;
  const wrap = document.createElement('div');
  wrap.className = 'article-toc';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'article-toc-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = `${uiIcon('list')}<span>目录</span>${uiIcon('down', 'chevron')}`;

  const body = document.createElement('div');
  body.className = 'article-toc-body';
  body.hidden = true;
  const ol = document.createElement('ol');

  function refresh() {
    ol.textContent = '';
    content.querySelectorAll('h2, h3').forEach(h => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = h.textContent;
      a.className = h.tagName === 'H3' ? 'toc-h3' : 'toc-h2';
      linkArticleAnchor(a, content, date, h.id);
      li.appendChild(a);
      ol.appendChild(li);
    });
  }

  body.appendChild(ol);
  wrap.appendChild(toggle);
  wrap.appendChild(body);

  toggle.addEventListener('click', () => {
    body.hidden = !body.hidden;
    toggle.setAttribute('aria-expanded', String(!body.hidden));
  });

  refresh();
  return { element: wrap, refresh };
}

function isSectionOrder(order) {
  return Array.isArray(order) && order.length === SECTION_IDS.length
    && SECTION_IDS.every(id => order.includes(id));
}

function loadSectionOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem(SECTION_ORDER_KEY));
    if (isSectionOrder(saved)) return saved;
  } catch { /* Unavailable storage or an invalid preference. */ }
  return SECTION_IDS.slice();
}

function setDigestSectionExpanded(section, expanded) {
  const toggle = section.querySelector('.digest-section-toggle');
  if (!toggle) return;
  const body = section.querySelector('.digest-section-body');
  const title = section.querySelector('h2').textContent.trim();
  if (!expanded && body.contains(document.activeElement)) toggle.focus({ preventScroll: true });
  body.hidden = !expanded;
  toggle.setAttribute('aria-expanded', String(expanded));
  const label = `${expanded ? '折叠' : '展开'}「${title}」`;
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
}

function sectionStart(heading) {
  // An empty anchor immediately before a title belongs to that title, too.
  let start = heading;
  const emptyAnchor = 'a[id]:not([href]):empty';
  for (let node = heading.previousSibling; node; node = node.previousSibling) {
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) continue;
    if (node.nodeType !== Node.ELEMENT_NODE) break;
    // Marked can place a standalone inline anchor inside an otherwise empty P.
    const anchorParagraph = node.tagName === 'P' && !node.textContent.trim()
      && node.children.length && Array.from(node.children).every(child => child.matches(emptyAnchor));
    if (!node.matches(emptyAnchor) && !anchorParagraph) break;
    start = node;
  }
  return start;
}

function wrapDigestSections(content) {
  const headings = Array.from(content.children).filter(node => node.tagName === 'H2');
  const starts = headings.map(sectionStart);
  const wrapped = new Map(headings.map((heading, i) => {
    const section = document.createElement('section');
    section.className = 'digest-section';
    section.setAttribute('aria-labelledby', heading.id);
    content.insertBefore(section, starts[i]);

    while (section.nextSibling !== heading) {
      const anchor = section.nextSibling;
      if (anchor.nodeType === Node.ELEMENT_NODE) anchor.classList.add('digest-section-anchor');
      section.appendChild(anchor);
    }
    const row = document.createElement('div');
    row.className = 'digest-section-heading';
    row.appendChild(heading);
    section.appendChild(row);

    const body = document.createElement('div');
    body.className = 'digest-section-body';
    body.id = `rd-section-body-${i + 1}`;
    while (document.getElementById(body.id)) body.id += '-panel';
    const end = starts[i + 1];
    while (section.nextSibling && section.nextSibling !== end) body.appendChild(section.nextSibling);
    section.appendChild(body);

    if (body.children.length || body.textContent.trim()) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'chrome-button icon-button digest-section-toggle';
      toggle.setAttribute('aria-controls', body.id);
      toggle.innerHTML = uiIcon('triangle', 'section-triangle');
      toggle.addEventListener('click', () => setDigestSectionExpanded(section, body.hidden));
      row.appendChild(toggle);
      setDigestSectionExpanded(section, true);
    }
    return [heading, section];
  }));

  // The five-section sorter remains gated to the current publishing format.
  const first = headings.findIndex(heading => SECTION_IDS.includes(heading.id));
  const group = headings.slice(first, first + SECTION_IDS.length);
  const footer = headings[first + SECTION_IDS.length];
  if (first < 0 || !isSectionOrder(group.map(heading => heading.id))
    || !footer || footer.textContent.trim() !== '覆盖说明'
    || headings.filter(heading => SECTION_IDS.includes(heading.id)).length !== SECTION_IDS.length) return null;
  return { sections: new Map(group.map(h => [h.id, wrapped.get(h)])), footer: wrapped.get(footer) };
}

function arrangeDigestSections(groups, order) {
  order.forEach(id => groups.footer.before(groups.sections.get(id)));
}

function buildSectionOrderPanel(groups, order, onChange) {
  const panel = document.createElement('details');
  panel.className = 'section-order';
  const summary = document.createElement('summary');
  summary.innerHTML = `${uiIcon('sort')}<span>调整分区顺序</span>${uiIcon('down', 'chevron')}`;
  const instructions = document.createElement('p');
  instructions.className = 'section-order-note';
  instructions.textContent = '拖动把手，或用上下按钮调整。顺序仅保存在当前浏览器。';
  const list = document.createElement('ol');
  list.className = 'section-order-list';
  const status = document.createElement('span');
  status.className = 'section-order-status';
  status.setAttribute('role', 'status');
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'chrome-button section-order-reset';
  reset.textContent = '恢复默认顺序';
  panel.append(summary, instructions, list, reset, status);

  const rows = new Map();
  let drag = null;

  function renderRows() {
    const focus = panel.contains(document.activeElement) ? document.activeElement : null;
    order.forEach((id, i) => {
      const { row, up, down } = rows.get(id);
      up.setAttribute('aria-disabled', String(i === 0));
      down.setAttribute('aria-disabled', String(i === order.length - 1));
      list.appendChild(row);
    });
    if (focus && document.activeElement !== focus) focus.focus({ preventScroll: true });
  }

  function applyOrder(next, message, resetPreference = false) {
    order = next;
    try {
      if (resetPreference) localStorage.removeItem(SECTION_ORDER_KEY);
      else localStorage.setItem(SECTION_ORDER_KEY, JSON.stringify(order));
    } catch { /* Reordering the open digest still works without storage. */ }
    arrangeDigestSections(groups, order);
    renderRows();
    onChange();
    status.textContent = message;
  }

  function move(id, to) {
    const from = order.indexOf(id);
    if (from < 0 || to < 0 || to >= order.length || from === to) return;
    const next = order.slice();
    next.splice(from, 1);
    next.splice(to, 0, id);
    applyOrder(next, `已将${rows.get(id).name}移到第 ${to + 1} 位`);
  }

  for (const [id, section] of groups.sections) {
    const name = section.querySelector('h2').textContent.trim();
    const row = document.createElement('li');
    row.dataset.section = id;
    const handle = document.createElement('span');
    handle.className = 'section-order-handle';
    handle.textContent = '⠿';
    handle.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = name;
    const stepButton = (icon, direction, delta) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chrome-button icon-button';
      button.innerHTML = uiIcon(icon);
      button.setAttribute('aria-label', `${name}${direction}`);
      button.addEventListener('click', () => move(id, order.indexOf(id) + delta));
      return button;
    };
    const up = stepButton('up', '上移', -1);
    const down = stepButton('down', '下移', 1);
    row.append(handle, label, up, down);
    rows.set(id, { row, name, up, down });
  }

  // Use a stable capture target and leave rows in place until drop. The same
  // pointer path handles mouse, pen and touch without blocking page scrolling.
  function dropPosition(y) {
    const others = Array.from(list.children).filter(row => row !== drag.row);
    const before = others.find(row => {
      const rect = row.getBoundingClientRect();
      return y < rect.top + rect.height / 2;
    });
    return { before, index: before ? others.indexOf(before) : others.length };
  }

  list.addEventListener('pointerdown', event => {
    const handle = event.target.closest('.section-order-handle');
    if (!handle || !event.isPrimary || event.button !== 0 || drag || !list.setPointerCapture) return;
    list.setPointerCapture(event.pointerId);
    const row = handle.closest('li');
    drag = { row, pointerId: event.pointerId, startY: event.clientY, moved: false };
    row.classList.add('is-dragging');
    event.preventDefault();
  });

  list.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.moved && Math.abs(event.clientY - drag.startY) < 4) return;
    drag.moved = true;
    const { before } = dropPosition(event.clientY);
    for (const row of list.children) row.classList.toggle('drop-before', row === before);
    list.classList.toggle('drop-at-end', !before);
  });

  function finishDrag(event, commit) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const index = commit && drag.moved ? dropPosition(event.clientY).index : -1;
    const id = drag.row.dataset.section;
    drag.row.classList.remove('is-dragging');
    for (const row of list.children) row.classList.remove('drop-before');
    list.classList.remove('drop-at-end');
    drag = null;
    if (index >= 0) move(id, index);
  }

  list.addEventListener('pointerup', event => finishDrag(event, true));
  list.addEventListener('pointercancel', event => finishDrag(event, false));
  list.addEventListener('lostpointercapture', event => finishDrag(event, false));
  reset.addEventListener('click', () => applyOrder(SECTION_IDS.slice(), '已恢复默认顺序', true));
  renderRows();
  return panel;
}

// Parse math before Marked handles Markdown escapes (including \\(, \\[ and
// LaTeX commands such as \\,). KaTeX's DOM auto-render runs too late for those.
window.marked?.use({
  extensions: [
    {
      name: 'mathBlock',
      level: 'block',
      start: src => src.search(/\$\$|\\\[/),
      tokenizer(src) {
        const match = /^(?:\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\])(?=[ \t]*(?:\n|$))/.exec(src);
        if (match) return { type: 'mathBlock', raw: match[0], latex: match[1] ?? match[2] };
      },
      renderer: token => katex.renderToString(token.latex.trim(), { displayMode: true, throwOnError: false }) + '\n',
    },
    {
      name: 'mathInline',
      level: 'inline',
      start: src => src.search(/\\\(|\$/),
      tokenizer(src) {
        const match = /^(?:\\\(([^\n]*?)\\\)|\$(?!\$)([^\n$]+?)\$(?!\$))/.exec(src);
        if (match) return { type: 'mathInline', raw: match[0], latex: match[1] ?? match[2] };
      },
      renderer: token => katex.renderToString(token.latex, { throwOnError: false }),
    },
  ],
});

function showContentMessage(message) {
  const note = document.createElement('p');
  note.className = 'content-message';
  note.setAttribute('role', 'status');
  note.textContent = message;
  document.getElementById('content').replaceChildren(note);
}

function syncUrlForDigest(date, anchor = null) {
  // Bare /research-daily/ means "latest". Only put #YYYY-MM-DD in the URL
  // when the open digest is not the newest (shareable deep link). Article
  // anchors always include the digest date so opening them in a new tab does
  // not fall back to the latest digest.
  const latest = digests[0] && digests[0].date;
  const path = location.pathname + location.search;
  const hash = anchor
    ? digestHash(date, anchor)
    : (date && latest && date !== latest ? `#${date}` : '');
  if (location.hash !== hash) history.replaceState(null, '', `${path}${hash}`);
}

function formatDigestFigures(content) {
  const onlyChild = (parent, child) => parent && parent.children.length === 1
    && parent.firstElementChild === child && !parent.textContent.trim();

  content.querySelectorAll('img[src]').forEach(img => {
    let src = img.getAttribute('src');
    // Reference-style Markdown and raw HTML images also use issue-relative paths.
    const relative = src.match(/^(?:\.\/)?(20\d{2}-\d{2}-\d{2}\/figs\/.+)$/);
    if (relative) {
      src = `${BASE}digests/${relative[1]}`;
      img.setAttribute('src', src);
    }
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');

    let figure = img.closest('figure');
    if (!figure) {
      const parent = img.parentElement;
      const media = parent?.tagName === 'A' && onlyChild(parent, img) ? parent : img;
      const paragraph = media.parentElement;
      if (paragraph?.tagName !== 'P' || !onlyChild(paragraph, media)) return;
      figure = document.createElement('figure');
      if (paragraph.id) figure.id = paragraph.id;
      paragraph.replaceWith(figure);
      figure.appendChild(media);
    }
    figure.classList.add('digest-figure');
    if (/\.svg$/i.test(src.split(/[?#]/, 1)[0])) img.classList.add('digest-diagram');
    const title = img.getAttribute('title')?.trim();
    if (title && !figure.querySelector('figcaption')) {
      const caption = document.createElement('figcaption');
      caption.textContent = title;
      figure.appendChild(caption);
      img.removeAttribute('title');
    }
  });
}

function renderDigest(content, entry, md) {
  md = md.replace(/\]\((?:\.\/)?(20\d{2}-\d{2}-\d{2}\/figs\/[^)]+)\)/g, `](${BASE}digests/$1)`);
  content.innerHTML = marked.parse(md);
  assignHeadingIds(content, entry.date);
  const groups = wrapDigestSections(content);
  qualifyDigestLinks(content, entry.date);
  formatDigestFigures(content);

  content.querySelectorAll('a').forEach(a => {
    if (a.hostname && a.hostname !== location.hostname) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
  content.querySelectorAll('table').forEach(table => {
    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    table.before(scroll);
    scroll.appendChild(table);
  });

  // Assign anchor IDs in source order so personal ordering never changes them.
  const order = groups ? loadSectionOrder() : null;
  if (groups) arrangeDigestSections(groups, order);
  const toc = buildArticleToc(content, entry.date);
  const chrome = document.createDocumentFragment();
  let h1 = content.querySelector(':scope > h1');
  if (!h1) {
    h1 = document.createElement('h1');
    h1.textContent = entry.title || '科研日报';
    content.prepend(h1);
  }
  const meta = document.createElement('p');
  meta.className = 'eyebrow digest-meta';
  meta.textContent = '日报归档';
  if (!h1.textContent.includes(entry.date)) {
    const date = document.createElement('time');
    date.dateTime = entry.date;
    date.textContent = entry.date;
    meta.append(' / ', date);
  }
  h1.before(meta);
  if (entry.subtitle) {
    const subtitle = document.createElement('p');
    subtitle.className = 'digest-subtitle';
    subtitle.textContent = entry.subtitle;
    chrome.appendChild(subtitle);
  }
  if (toc) {
    const controls = document.createElement('div');
    controls.className = 'article-controls';
    controls.appendChild(toc.element);
    if (groups) controls.appendChild(buildSectionOrderPanel(groups, order, () => toc.refresh()));
    chrome.appendChild(controls);
  }
  h1.after(chrome);
}

async function showDigest(entry) {
  const request = ++digestRequest;
  const requested = parseDigestHash(location.hash);
  const requestedAnchor = !requested.date || requested.date === entry.date ? requested.anchor : null;
  const content = document.getElementById('content');
  showContentMessage('正在加载日报…');
  currentDate = entry.date;
  const dt = parseYmd(entry.date);
  viewYear = dt.getFullYear();
  viewMonth = dt.getMonth();
  syncChrome();
  syncUrlForDigest(entry.date, requestedAnchor);

  try {
    const res = await fetch(BASE + entry.path, { cache: 'no-store' });
    if (!res.ok) throw new Error(`找不到 ${entry.path}`);
    const md = await res.text();
    if (request !== digestRequest) return;
    if (!window.marked) throw new Error('Markdown 渲染器未加载，请刷新后重试。');
    renderDigest(content, entry, md);
  } catch (error) {
    if (request === digestRequest) showContentMessage(`无法加载这期日报。${error.message}`);
    return;
  }

  requestAnimationFrame(() => {
    if (request !== digestRequest) return;
    if (!requestedAnchor || !jumpToArticleAnchor(content, entry.date, requestedAnchor, 'instant')) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });
}

function shiftMonth(delta) {
  viewMonth += delta;
  if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
  if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
  setMonthLabels();
  fillCalendar(document.getElementById('calendar'));
  fillCalendar(document.getElementById('mobileCalendar'));
}

initMobilePanel();

(async () => {
  try {
    const data = await loadIndex();
    digests = [...data.digests].sort((a, b) => b.date.localeCompare(a.date));
    byDate = new Map(digests.map(d => [d.date, d]));

    const hash = parseDigestHash(location.hash);
    const initial = digests.find(d => d.date === hash.date) || digests[0];
    const seed = initial ? parseYmd(initial.date) : new Date();
    viewYear = seed.getFullYear();
    viewMonth = seed.getMonth();

    document.getElementById('prevMonth').onclick = () => shiftMonth(-1);
    document.getElementById('nextMonth').onclick = () => shiftMonth(1);
    document.getElementById('mobilePrevMonth').onclick = () => shiftMonth(-1);
    document.getElementById('mobileNextMonth').onclick = () => shiftMonth(1);

    document.getElementById('prevDigest').onclick = goOlder;
    document.getElementById('nextDigest').onclick = goNewer;
    document.getElementById('mobilePrev').onclick = goOlder;
    document.getElementById('mobileNext').onclick = goNewer;

    window.addEventListener('hashchange', () => {
      const { date, anchor } = parseDigestHash(location.hash);
      if (!date || !byDate.has(date)) return;
      if (date !== currentDate) {
        closeMobilePanel();
        showDigest(byDate.get(date));
      } else if (anchor) {
        jumpToArticleAnchor(document.getElementById('content'), date, anchor);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });

    if (initial) await showDigest(initial);
    else {
      syncChrome();
      const empty = document.getElementById('emptyArchive');
      document.getElementById('content').replaceChildren(empty.content.cloneNode(true));
    }
  } catch (e) {
    showContentMessage(`无法加载日报索引。${e.message}`);
  }
})();
