const BASE = (() => {
  const p = location.pathname;
  if (p.includes('/research-daily')) {
    const i = p.indexOf('/research-daily');
    return p.slice(0, i + '/research-daily'.length).replace(/\/?$/, '/');
  }
  return './';
})();

const DOW = ['一', '二', '三', '四', '五', '六', '日'];
const SECTION_IDS = readingSettings.sectionIds;
// Only a known sample may replace the initial view. Never fetch a user-supplied path.
const PREVIEW = {
  date: '2026-12-25',
  path: 'previews/2026-12-25.md',
  subtitle: '找出最容易摔倒的动作',
};
const articleToc = document.getElementById('articleToc');

let digests = [];
let byDate = new Map();
let viewYear, viewMonth; // month 0-11
let currentDate = null;
let digestRequest = 0;
let activeLayout = null;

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
  activeLayout?.toc?.noteJump(target);
  if (behavior === 'smooth' && matchMedia('(prefers-reduced-motion: reduce)').matches) behavior = 'instant';
  target.scrollIntoView({ behavior, block: 'start' });
  readingProgress.schedule();
  return true;
}

function linkArticleAnchor(link, content, date, anchor, onJump) {
  link.setAttribute('href', digestHash(date, anchor));
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== '_self') return;
    if (!jumpToArticleAnchor(content, date, anchor)) return;
    event.preventDefault();
    updateArticleHash(date, anchor);
    onJump?.();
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

  const label = document.createElement('div');
  label.className = 'article-toc-label';
  label.innerHTML = uiIcon('list') + '<span>本期目录</span>';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'article-toc-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'articleTocBody');
  toggle.innerHTML = uiIcon('list') + '<span>目录</span>';
  const currentLabel = document.createElement('span');
  currentLabel.className = 'article-toc-current';
  toggle.appendChild(currentLabel);
  toggle.insertAdjacentHTML('beforeend', uiIcon('down', 'chevron'));

  const body = document.createElement('div');
  body.id = 'articleTocBody';
  body.className = 'article-toc-body';
  const ol = document.createElement('ol');
  let entries = [];
  let current = null;
  let preferredHeading = null;
  let wasAtEnd = false;

  function refresh() {
    setCurrent(null);
    entries = [];
    ol.replaceChildren();
    let parentItem = null;
    let sublist = null;
    for (const h of content.querySelectorAll('h2, h3')) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const isSection = h.tagName === 'H2';
      a.textContent = h.textContent;
      a.className = isSection ? 'toc-h2' : 'toc-h3';
      linkArticleAnchor(a, content, date, h.id, closeMenu);
      entries.push({ heading: h, link: a });
      li.appendChild(a);
      if (isSection) {
        parentItem = li;
        sublist = null;
        ol.appendChild(li);
      } else if (parentItem) {
        if (!sublist) {
          sublist = document.createElement('ol');
          sublist.className = 'toc-sublist';
          parentItem.appendChild(sublist);
        }
        sublist.appendChild(li);
      } else {
        ol.appendChild(li);
      }
    }
  }

  function revealCurrent() {
    if (!current || !body.clientHeight) return;
    const rect = current.link.getBoundingClientRect();
    const top = body.getBoundingClientRect().top + body.clientTop;
    const bottom = top + body.clientHeight;
    // Scroll the directory itself without moving the reading position.
    if (rect.top < top + 4) body.scrollTop += rect.top - top - 4;
    else if (rect.bottom > bottom - 4) body.scrollTop += rect.bottom - bottom + 4;
  }

  function setCurrent(entry) {
    if (entry === current) return;
    current?.link.removeAttribute('aria-current');
    current = entry;
    currentLabel.textContent = current ? current.link.textContent : '';
    current?.link.setAttribute('aria-current', 'location');
    revealCurrent();
  }

  function update() {
    if (!entries.length) return;
    const line = (parseFloat(getComputedStyle(entries[0].heading).scrollMarginTop) || 0) + 14;
    const atEnd = window.scrollY > 0
      && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    if (wasAtEnd && !atEnd) preferredHeading = null;
    wasAtEnd = atEnd;

    let first = null, last = null, passed = null, endTarget = null;
    let passedTop = -Infinity;
    for (const entry of entries) {
      const { top, height } = entry.heading.getBoundingClientRect();
      if (!height) continue; // A heading in a folded section is not being read.
      if (!first) first = entry;
      last = entry;
      const preferred = entry.heading === preferredHeading;
      if (atEnd && preferred && top >= line - 14 && top < window.innerHeight) endTarget = entry;
      if (top > line || top < passedTop - 1) continue;
      // Two paper cards can share a row. Keep their order unless the reader jumped to one.
      if (passed && top <= passedTop + 1 && !preferred) continue;
      passed = entry;
      passedTop = top;
    }
    setCurrent(atEnd ? (endTarget || last) : (passed || first));
  }

  function noteJump(target) {
    const parent = target.parentElement;
    const anchor = parent?.tagName === 'P' && !parent.textContent.trim() ? parent : target;
    const after = anchor.nextElementSibling;
    if (target.matches('h2, h3')) preferredHeading = target;
    else if (after?.matches('h2, h3')) preferredHeading = after;
    else preferredHeading = (target.closest('.paper-card')?.querySelector('h3')
      || target.closest('.digest-section')?.querySelector('h2'));
    wasAtEnd = false;
  }

  function closeMenu() {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (toggle.offsetWidth && body.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    toggle.setAttribute('aria-expanded', 'false');
  }

  body.appendChild(ol);
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else {
      toggle.setAttribute('aria-expanded', 'true');
      revealCurrent();
    }
  });
  body.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  toggle.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  refresh();
  articleToc.replaceChildren(label, toggle, body);
  articleToc.hidden = false;
  return { refresh, update, noteJump, closeMenu };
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
  readingProgress.schedule();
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

function appendHeadingAnchors(previous, heading, destination) {
  while (previous.nextSibling !== heading) {
    const anchor = previous.nextSibling;
    if (anchor.nodeType === Node.ELEMENT_NODE) anchor.classList.add('digest-section-anchor');
    destination.appendChild(anchor);
  }
}

function wrapPaperReview(card) {
  const title = Array.from(card.children).find(node => node.tagName === 'H4' && node.textContent.trim() === 'AI 简评');
  const points = title?.nextElementSibling;
  if (points?.tagName !== 'UL') return;
  const review = document.createElement('div');
  review.className = 'paper-review';
  title.before(review);
  review.append(title, points);
}

function wrapPaperCards(body) {
  const headings = Array.from(body.children).filter(node => node.tagName === 'H3');
  if (!headings.length) return;
  const starts = headings.map(sectionStart);
  const list = document.createElement('div');
  list.className = 'paper-list';
  body.classList.add('paper-section-body');
  body.insertBefore(list, starts[0]);

  headings.forEach((heading, i) => {
    const card = document.createElement('article');
    card.className = 'paper-card';
    card.setAttribute('aria-labelledby', heading.id);
    appendHeadingAnchors(list, heading, card);
    const end = starts[i + 1];
    while (list.nextSibling && list.nextSibling !== end) card.appendChild(list.nextSibling);
    wrapPaperReview(card);
    list.appendChild(card);
  });
}

function wrapDigestSections(content) {
  const headings = Array.from(content.children).filter(node => node.tagName === 'H2');
  const starts = headings.map(sectionStart);
  const wrapped = new Map(headings.map((heading, i) => {
    const section = document.createElement('section');
    section.className = 'digest-section';
    section.setAttribute('aria-labelledby', heading.id);
    content.insertBefore(section, starts[i]);

    appendHeadingAnchors(section, heading, section);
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
    if (heading.id === 'rd-papers') wrapPaperCards(body);

    if (body.children.length || body.textContent.trim()) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'chrome-button icon-button digest-section-toggle';
      toggle.setAttribute('aria-controls', body.id);
      toggle.innerHTML = uiIcon('triangle', 'section-triangle');
      toggle.addEventListener('click', () => setDigestSectionExpanded(section, body.hidden));
      row.appendChild(toggle);
      setDigestSectionExpanded(section, true);
    } else if (SECTION_IDS.includes(heading.id)) {
      section.remove();
    }
    return [heading, section];
  }));

  // Only sort an uninterrupted run of known, unique sections before the footer.
  const first = headings.findIndex(heading => SECTION_IDS.includes(heading.id));
  const footer = headings[headings.length - 1];
  if (first < 0 || footer.textContent.trim() !== '覆盖说明') return null;
  const sections = new Map();
  for (const heading of headings.slice(first, -1)) {
    if (!SECTION_IDS.includes(heading.id) || sections.has(heading.id)) return null;
    const section = wrapped.get(heading);
    if (section.parentNode) sections.set(heading.id, section);
  }
  return { sections, footer: wrapped.get(footer) };
}

function arrangeDigestSections(groups, order) {
  for (const id of order) {
    const section = groups.sections.get(id);
    if (section) groups.footer.before(section);
  }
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
  activeLayout = null;
  readingProgress.setVisible(false);
  articleToc.hidden = true;
  articleToc.replaceChildren();
  const note = document.createElement('p');
  note.className = 'content-message';
  note.setAttribute('role', 'status');
  note.textContent = message;
  document.getElementById('content').replaceChildren(note);
}

function initReadingProgress() {
  const article = document.getElementById('content');
  const button = document.getElementById('readingProgress');
  const value = document.getElementById('readingPercent');
  const arc = button.querySelector('.reading-arc');
  let frame = 0;
  let previous = -1;

  function update() {
    frame = 0;
    if (button.hidden) return;
    activeLayout?.toc?.update();
    const scroll = window.scrollY;
    // The last part of the article is readable before the bottom page padding.
    const end = scroll + article.getBoundingClientRect().bottom - window.innerHeight;
    const percent = end <= 0 ? 100 : Math.round(100 * Math.min(1, Math.max(0, scroll / end)));
    if (percent === previous) return;
    previous = percent;
    value.textContent = `${percent}%`;
    arc.setAttribute('stroke-dashoffset', String(100 - percent));
    button.setAttribute('aria-label', `阅读进度 ${percent}%，回到顶部`);
  }

  function schedule() {
    if (!frame && !button.hidden) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener(readingSettings.layoutEvent, schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(article);
  button.addEventListener('click', () => {
    if (currentDate) syncUrlForDigest(currentDate);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  });
  return {
    schedule,
    setVisible(visible) {
      button.hidden = !visible;
      if (visible) schedule();
    },
  };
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

function validCoverageDay(day) {
  if (typeof day !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

function validCoverageTimestamp(value) {
  return typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\+08:00$/.test(value)
    && validCoverageDay(value.slice(0, 10));
}

function coverageMention(paragraph) {
  const text = paragraph.textContent;
  const match = text.match(/(?:^|[，；。]\s*)(?:目标)?(?:内容)?覆盖(?:日|窗口|时段|时间)[：:\s]*(20\d{2}-\d{2}-\d{2})/);
  if (!match || !validCoverageDay(match[1])) return null;
  const end = match.index + match[0].length;
  const tail = text.slice(end);
  const hasTime = /^[\sT(（]*\d{1,2}:\d{2}/.test(tail);
  const zone = tail.match(/^\s*[（(]\s*(?:UTC\+8|HKT|香港时间)\s*[）)]/i);
  return { paragraph, day: match[1], hasTime, start: end - 10, end: end + (zone ? zone[0].length : 0) };
}

function coverageRange(interval) {
  const range = document.createElement('span');
  range.className = 'coverage-range';
  const from = document.createElement('time');
  const to = document.createElement('time');
  from.dateTime = interval.start;
  to.dateTime = interval.end;
  from.textContent = interval.start.slice(0, 19).replace('T', ' ');
  to.textContent = (interval.start.slice(0, 10) === interval.end.slice(0, 10) ? interval.end.slice(11, 19) : interval.end.slice(0, 19).replace('T', ' '));
  range.append(from, ' 至 ', to, '（UTC+8）');
  return range;
}

function upgradeCoverageMention(mention, interval) {
  if (mention.hasTime) return true;
  // Replace the archived date token, leaving the surrounding Markdown prose intact.
  const walker = document.createTreeWalker(mention.paragraph, NodeFilter.SHOW_TEXT);
  let offset = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent;
    if (mention.start >= offset && mention.end <= offset + text.length) {
      node.replaceWith(text.slice(0, mention.start - offset), coverageRange(interval), text.slice(mention.end - offset));
      return true;
    }
    offset += text.length;
  }
  return false;
}

function formatDigestCoverage(content, entry) {
  const elements = Array.from(content.children);
  const firstSection = elements.findIndex(el => el.tagName === 'H2');
  const footer = elements.findIndex(el => el.tagName === 'H2' && el.textContent.trim() === '覆盖说明');
  const nextSection = elements.findIndex((el, i) => i > footer && el.tagName === 'H2');
  const findMention = list => list.filter(el => el.tagName === 'P').map(coverageMention).find(Boolean);
  const opening = findMention(elements.slice(0, firstSection < 0 ? elements.length : firstSection));
  const closing = footer < 0 ? null : findMention(elements.slice(footer + 1, nextSection < 0 ? elements.length : nextSection));

  const day = validCoverageDay(entry.content_day) ? entry.content_day : (opening?.day || closing?.day);
  let interval;
  if (entry.content_start || entry.content_end) {
    if (!validCoverageTimestamp(entry.content_start) || !validCoverageTimestamp(entry.content_end) || entry.content_end < entry.content_start) return null;
    interval = { start: entry.content_start, end: entry.content_end };
  } else {
    // An archived explicit time takes precedence over a nominal whole-day interval.
    if (opening?.hasTime || closing?.hasTime || !day) return null;
    interval = { start: `${day}T00:00:00+08:00`, end: `${day}T23:59:59+08:00` };
  }
  const isMatching = mention => mention && (mention.day === day || interval.start.startsWith(mention.day));
  const newNote = () => {
    const note = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = '覆盖窗口';
    note.append(label, ' ', coverageRange(interval));
    return note;
  };
  if (footer >= 0 && (!isMatching(closing) || !upgradeCoverageMention(closing, interval))) elements[footer].after(newNote());
  const summary = isMatching(opening) && upgradeCoverageMention(opening, interval) ? opening.paragraph : newNote();
  summary.classList.add('digest-coverage');
  return summary;
}

function renderDigest(content, entry, md) {
  md = md.replace(/\]\((?:\.\/)?(20\d{2}-\d{2}-\d{2}\/figs\/[^)]+)\)/g, `](${BASE}digests/$1)`);
  content.innerHTML = marked.parse(md);
  const coverage = formatDigestCoverage(content, entry);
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
  if (groups) arrangeDigestSections(groups, readingSettings.getSectionOrder());
  let h1 = content.querySelector(':scope > h1');
  if (!h1) {
    h1 = document.createElement('h1');
    h1.textContent = entry.title || '科研日报';
    content.prepend(h1);
  }
  const meta = document.createElement('p');
  meta.className = 'eyebrow digest-meta';
  meta.textContent = entry.preview ? '选题对照样稿' : '日报归档';
  if (entry.preview) {
    const original = document.createElement('a');
    original.href = './#' + entry.date;
    original.textContent = '查看当期原稿';
    meta.append(' · ', original);
  }
  if (!h1.textContent.includes(entry.date)) {
    const date = document.createElement('time');
    date.dateTime = entry.date;
    date.textContent = entry.date;
    meta.append(' / ', date);
  }
  const cover = document.createElement('header');
  cover.className = 'digest-masthead';
  h1.before(cover);
  cover.append(meta, h1);
  if (entry.subtitle) {
    const subtitle = document.createElement('p');
    subtitle.className = 'digest-subtitle';
    subtitle.textContent = entry.subtitle;
    cover.appendChild(subtitle);
  }
  if (coverage) cover.appendChild(coverage);
  activeLayout = { groups, toc: buildArticleToc(content, entry.date) };
}

async function showDigest(entry) {
  const request = ++digestRequest;
  if (!entry.preview && new URLSearchParams(location.search).has('preview')) {
    const url = new URL(location.href);
    url.searchParams.delete('preview');
    history.replaceState(null, '', url);
  }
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
    readingProgress.setVisible(true);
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

const readingProgress = initReadingProgress();
initMobilePanel();
document.addEventListener('click', event => {
  if (!articleToc.contains(event.target)) activeLayout?.toc?.closeMenu();
});
document.addEventListener(readingSettings.orderEvent, ({ detail: order }) => {
  if (!activeLayout?.groups || !readingSettings.isSectionOrder(order)) return;
  arrangeDigestSections(activeLayout.groups, order);
  activeLayout.toc.refresh();
  readingProgress.schedule();
});

(async () => {
  try {
    const data = await loadIndex();
    digests = [...data.digests].sort((a, b) => b.date.localeCompare(a.date));
    byDate = new Map(digests.map(d => [d.date, d]));

    const hash = parseDigestHash(location.hash);
    const preview = new URLSearchParams(location.search).get('preview') === PREVIEW.date
      && (!hash.date || hash.date === PREVIEW.date) && byDate.has(PREVIEW.date);
    const initial = preview
      ? { ...byDate.get(PREVIEW.date), ...PREVIEW, preview: true }
      : byDate.get(hash.date) || digests[0];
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
