const readingSettings = (() => {
  const sections = new Map([
    ['rd-papers', 'CS 论文速递'],
    ['rd-ai-tools', 'AI 产品动态'],
    ['rd-me-math', '机械工程与数学'],
    ['rd-open-source', '开源项目'],
    ['rd-tinkering', '搞机发烧友动态'],
  ]);
  const sectionIds = Object.freeze(Array.from(sections.keys()));
  const ORDER_KEY = 'research-daily.section-order.v1';
  const ORDER_EVENT = 'research-daily:section-order-change';
  const LAYOUT_KEY = 'research-daily.reader-layout.v1';
  const LAYOUT_EVENT = 'research-daily:reader-layout-change';
  const READER_WIDTH_KEY = 'research-daily.reader-width.v1';
  const LEGACY_ACCENT_KEY = 'research-daily.accent.v1';
  const APPEARANCE_KEY = 'research-daily.appearance.v1';
  const DEFAULT_ACCENT = '#166653';
  const DEFAULT_DARK_BACKGROUND = '#1b1b1b';
  // Paper tones from physnya/blog, with the previous palettes still available.
  const PAPER_LIGHT = {
    label: '方格纸', mode: 'light', background: '#f3efe4', surface: '#fffdf6', rail: '#f3efe4',
    soft: '#eee8da', line: '#cfc7b6', accent: '#375f60', ink: '#302e29', ribbon: '#a34f39', grid: 'rgb(103 113 104 / .12)',
  };
  const PRESETS = new Map([
    ['light-modern', { label: 'Light Modern', mode: 'light', background: '#ffffff', rail: '#f8f8f8', accent: '#005fb8', ink: '#3b3b3b' }],
    ['solarized-light', { label: 'Solarized Light', mode: 'light', background: '#fdf6e3', rail: '#eee8d5', accent: '#268bd2', ink: '#657b83' }],
    ['pure-black', { label: '纯黑', mode: 'dark', background: '#000000', rail: '#000000', ink: '#f2f2f2' }],
    ['paper-dark', {
      label: '深色方格纸', mode: 'dark', background: '#20211d', surface: '#292923', rail: '#20211d',
      soft: '#323229', line: '#514e43', accent: '#a3c5bd', ink: '#e8e2d3', ribbon: '#dda286', grid: 'rgb(190 185 160 / .09)',
    }],
    ['dark-modern', { label: 'Dark Modern', mode: 'dark', background: '#1f1f1f', rail: '#181818', accent: '#0078d4', ink: '#cccccc' }],
    ['monokai', { label: 'Monokai', mode: 'dark', background: '#272822', rail: '#1e1f1c', accent: '#a6e22e', ink: '#f8f8f2' }],
    ['solarized-dark', { label: 'Solarized Dark', mode: 'dark', background: '#002b36', rail: '#00212b', accent: '#2aa198', ink: '#93a1a1' }],
  ]);

  function readPreference(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function savePreference(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* Preferences still apply in the open tab. */ }
  }

  function initReaderLayout() {
    const choices = Array.from(document.querySelectorAll('#readerLayoutOptions input'));
    const saved = readPreference(LAYOUT_KEY);
    const initial = choices.find(choice => choice.value === saved) || choices.find(choice => choice.defaultChecked);
    if (!initial) return;

    const apply = choice => { document.documentElement.dataset.readerLayout = choice.value; };
    initial.checked = true;
    apply(initial);
    for (const choice of choices) {
      choice.addEventListener('change', () => {
        if (!choice.checked) return;
        apply(choice);
        savePreference(LAYOUT_KEY, choice.value);
        document.dispatchEvent(new Event(LAYOUT_EVENT));
      });
    }
  }

  function initReaderWidth() {
    const input = document.getElementById('readerWidth');
    if (!input) return;
    const control = document.getElementById('readerWidthControl');
    const output = document.getElementById('readerWidthValue');
    const reset = document.getElementById('resetReaderWidth');
    const root = document.documentElement;
    const saved = Number(readPreference(READER_WIDTH_KEY));
    if (Number.isInteger(saved) && saved >= Number(input.min) && saved <= Number(input.max)) input.value = String(saved);

    function renderWidth() {
      root.style.setProperty('--bounded-reader-width', input.value + 'px');
      output.value = input.value + ' px';
      input.setAttribute('aria-valuetext', input.value + ' 像素');
    }

    function syncVisibility() {
      control.hidden = root.dataset.readerLayout !== 'bounded';
    }

    input.addEventListener('input', () => {
      renderWidth();
      document.dispatchEvent(new Event(LAYOUT_EVENT));
    });
    input.addEventListener('change', () => savePreference(READER_WIDTH_KEY, input.value));
    reset.addEventListener('click', () => {
      input.value = input.defaultValue;
      savePreference(READER_WIDTH_KEY, null);
      renderWidth();
      document.dispatchEvent(new Event(LAYOUT_EVENT));
    });
    document.addEventListener(LAYOUT_EVENT, syncVisibility);
    syncVisibility();
    renderWidth();
  }

  function isSectionOrder(order) {
    return Array.isArray(order) && order.length === sectionIds.length && sectionIds.every(id => order.includes(id));
  }

  function savedOrder() {
    try {
      const order = JSON.parse(readPreference(ORDER_KEY));
      if (isSectionOrder(order)) return order;
    } catch { /* Use the editorial order when the stored preference is invalid. */ }
    return sectionIds.slice();
  }

  let order = savedOrder();

  function initOrderControls() {
    const list = document.getElementById('sectionOrderList');
    const status = document.getElementById('sectionOrderStatus');
    const reset = document.getElementById('resetSectionOrder');
    const rows = new Map();
    let drag = null;

    function renderRows() {
      const focus = list.contains(document.activeElement) ? document.activeElement : null;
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
      savePreference(ORDER_KEY, resetPreference ? null : JSON.stringify(order));
      renderRows();
      document.dispatchEvent(new CustomEvent(ORDER_EVENT, { detail: order.slice() }));
      status.textContent = message;
    }

    function move(id, to) {
      const from = order.indexOf(id);
      if (from < 0 || to < 0 || to >= order.length || from === to) return;
      const next = order.slice();
      next.splice(from, 1);
      next.splice(to, 0, id);
      applyOrder(next, `已将${sections.get(id)}移到第 ${to + 1} 位`);
    }

    for (const [id, name] of sections) {
      const row = document.createElement('li');
      row.dataset.section = id;
      const handle = document.createElement('span');
      handle.className = 'section-order-handle';
      handle.textContent = '⠿';
      handle.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = name;
      const step = (icon, direction, delta) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'chrome-button icon-button';
        button.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#icon-${icon}" /></svg>`;
        button.setAttribute('aria-label', `${name}${direction}`);
        button.addEventListener('click', () => move(id, order.indexOf(id) + delta));
        return button;
      };
      const up = step('up', '上移', -1);
      const down = step('down', '下移', 1);
      row.append(handle, label, up, down);
      rows.set(id, { row, up, down });
    }

    // Capture only from the grab handle so the rest of the settings panel can scroll.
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
    reset.addEventListener('click', () => applyOrder(sectionIds.slice(), '已恢复默认顺序', true));
    renderRows();
  }

  function normalizeHex(value) {
    const match = typeof value === 'string' && value.trim().match(/^#?([\da-f]{6})$/i);
    return match ? `#${match[1].toLowerCase()}` : null;
  }

  const BLACK = [0, 0, 0];
  const WHITE = [255, 255, 255];
  const fromHex = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
  const toHex = rgb => `#${rgb.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
  const mix = (from, to, amount) => from.map((channel, i) => Math.round(channel + (to[i] - channel) * amount));

  function luminance(rgb) {
    const [r, g, b] = rgb.map(channel => {
      const value = channel / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }

  function contrast(a, b) {
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  }

  function fitTone(color, endpoint, backgrounds, minimum) {
    const backdrop = backgrounds.map(luminance);
    const towardLight = endpoint === WHITE;
    const legible = rgb => {
      const value = luminance(rgb);
      return backdrop.every(bg => (towardLight ? value >= bg : value <= bg) && contrast(bg, value) >= minimum);
    };
    if (legible(color)) return color;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2;
      if (legible(mix(color, endpoint, mid))) high = mid;
      else low = mid;
    }
    return mix(color, endpoint, high);
  }

  function applyPalette(mode, customBackground, preset, background, accentSeed) {
    const canvas = fromHex(background);
    const seed = fromHex(accentSeed);
    const lum = luminance(canvas);
    const dark = contrast(lum, 1) > contrast(lum, 0);
    const endpoint = dark ? WHITE : BLACK;
    const neutral = dark ? BLACK : WHITE;
    // Keep the selected canvas exact. Adjust nearby surfaces and foregrounds
    // rather than rejecting colors that are unusually light or dark for a mode.
    const legibleSurface = rgb => fitTone(rgb, neutral, [endpoint], 4.5);
    const surface = customBackground ? canvas
      : (preset?.surface ? legibleSurface(fromHex(preset.surface)) : (!preset && mode === 'light' ? WHITE : canvas));
    const rail = legibleSurface(customBackground ? mix(canvas, neutral, .08)
      : (preset?.rail ? fromHex(preset.rail) : (mode === 'dark' ? canvas : mix(seed, WHITE, .94))));
    const soft = legibleSurface(preset?.soft && !customBackground ? fromHex(preset.soft) : mix(surface, endpoint, dark ? .075 : .045));
    const hover = legibleSurface(mix(surface, endpoint, dark ? .115 : .085));
    const accentSoft = legibleSurface(mix(surface, seed, .13));
    const wash = dark ? canvas : legibleSurface(mix(canvas, seed, .045));
    const backgrounds = [canvas, surface, rail, soft, hover, accentSoft, wash];
    const desiredContrast = Math.min(4.75, ...backgrounds.map(rgb => contrast(dark ? 1 : 0, luminance(rgb))));
    const legibleText = rgb => fitTone(rgb, endpoint, backgrounds, desiredContrast);
    const preferredInk = preset?.ink && !customBackground ? fromHex(preset.ink) : fromHex(dark ? '#f2f2f2' : '#192530');
    const accent = legibleText(seed);
    const roles = {
      bg: canvas,
      surface,
      'rail-bg': rail,
      ink: legibleText(preferredInk),
      text: legibleText(mix(preferredInk, canvas, .08)),
      muted: legibleText(mix(preferredInk, canvas, .28)),
      disabled: legibleText(mix(preferredInk, canvas, .4)),
      line: preset?.line && !customBackground ? fromHex(preset.line) : mix(surface, endpoint, dark ? .21 : .14),
      soft,
      hover,
      accent,
      'accent-hover': mix(accent, endpoint, .14),
      'accent-soft': accentSoft,
      'accent-border': mix(accentSoft, accent, dark ? .43 : .28),
      'on-accent': neutral,
      focus: accent,
      'reading-arc': fitTone(fromHex(dark ? '#75b7ff' : '#1464c7'), endpoint, [surface, soft], 3.5),
      'hero-tint': wash,
      'paper-ribbon': preset?.ribbon && accentSeed === preset.accent && !customBackground ? fromHex(preset.ribbon) : accent,
    };
    const style = document.documentElement.style;
    Object.entries(roles).forEach(([role, rgb]) => style.setProperty(`--${role}`, toHex(rgb)));
    style.setProperty('--paper-grid', preset?.grid && !customBackground ? preset.grid : `rgb(${roles.ink.join(' ')} / ${dark ? .09 : .11})`);
    style.setProperty('--paper-shadow-color', dark ? 'rgb(0 0 0 / .2)' : 'rgb(65 48 26 / .08)');
    style.colorScheme = dark ? 'dark' : 'light';
    style.setProperty('--shadow', dark ? '0 12px 28px rgb(0 0 0 / .55)' : '0 12px 28px rgb(22 43 55 / .12)');
  }

  function browserAccent() {
    const probe = document.createElement('span');
    probe.style.color = 'AccentColor';
    if (!probe.style.color) return null;
    probe.hidden = true;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    const hex = normalizeHex(color);
    if (hex) return hex;
    const rgb = color.match(/^rgba?\(([^)]+)\)$/i);
    if (!rgb) return null;
    const channels = rgb[1].trim().split(/[,\s/]+/, 3).map(value => {
      const n = parseFloat(value) * (value.endsWith('%') ? 2.55 : 1);
      return Math.round(Math.max(0, Math.min(255, n)));
    });
    return channels.length === 3 && channels.every(Number.isFinite) ? toHex(channels) : null;
  }

  const defaultColors = () => ({ preset: 'default', accent: null, background: null });

  function readAppearance() {
    let saved;
    try { saved = JSON.parse(readPreference(APPEARANCE_KEY)); } catch { /* Ignore an invalid preference. */ }
    const legacyAccent = normalizeHex(readPreference(LEGACY_ACCENT_KEY));
    return Object.fromEntries(['light', 'dark'].map(mode => {
      const config = saved?.[mode];
      return [mode, config ? {
        preset: config.preset === 'system' || PRESETS.get(config.preset)?.mode === mode ? config.preset : 'default',
        accent: normalizeHex(config.accent),
        background: normalizeHex(config.background),
      } : { ...defaultColors(), accent: legacyAccent }];
    }));
  }

  function initPalette() {
    const select = document.getElementById('colorPreset');
    const resetBackground = document.getElementById('resetBackground');
    const reset = document.getElementById('resetAppearance');
    const status = document.getElementById('paletteStatus');
    const appearance = readAppearance();
    const mode = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const save = () => savePreference(APPEARANCE_KEY, JSON.stringify(appearance));
    let applied;

    for (const [id, preset] of PRESETS) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = preset.label;
      document.getElementById(`${preset.mode}Presets`).appendChild(option);
    }

    function attachColorField(field) {
      const form = document.getElementById(`${field}Form`);
      const swatch = document.getElementById(`${field}Color`);
      const hex = document.getElementById(`${field}Hex`);
      function choose(value, persist) {
        appearance[mode()][field] = value;
        if (persist) save();
        render();
      }
      swatch.addEventListener('input', () => choose(normalizeHex(swatch.value), false));
      swatch.addEventListener('change', () => choose(normalizeHex(swatch.value), true));
      form.addEventListener('submit', event => {
        event.preventDefault();
        const value = normalizeHex(hex.value);
        if (!value) {
          hex.setAttribute('aria-invalid', 'true');
          status.textContent = '请输入六位 HEX 色值，例如 #166653。';
          hex.focus();
          return;
        }
        choose(value, true);
      });
      return {
        hex,
        show(value) {
          if (swatch.value !== value) swatch.value = value;
          hex.value = value.toUpperCase();
          hex.removeAttribute('aria-invalid');
        },
      };
    }

    const accent = attachColorField('accent');
    const background = attachColorField('background');

    function render() {
      const currentMode = mode();
      const config = appearance[currentMode];
      const preset = PRESETS.get(config.preset) || (config.preset === 'default' && currentMode === 'light' ? PAPER_LIGHT : null);
      const system = !config.accent && !preset?.accent ? browserAccent() : null;
      const seed = config.accent || preset?.accent || system || DEFAULT_ACCENT;
      const backdrop = config.background || preset?.background
        || (currentMode === 'dark' ? DEFAULT_DARK_BACKGROUND : toHex(mix(fromHex(seed), WHITE, .97)));
      const customized = Boolean(config.accent || config.background);
      select.value = config.preset;
      accent.show(seed);
      background.show(backdrop);
      const scheme = preset?.label || (customized ? '默认配色' : (system ? '跟随浏览器强调色' : '默认青绿'));
      const label = `${currentMode === 'dark' ? '深色' : '浅色'}模式 · ${scheme}${customized ? ' · 已自定义' : ''}`;
      if (status.textContent !== label) status.textContent = label;
      resetBackground.disabled = !config.background;
      reset.disabled = config.preset === 'default' && !customized;
      const key = [currentMode, config.preset, config.background, backdrop, seed].join('/');
      if (key !== applied) {
        applyPalette(currentMode, config.background, preset, backdrop, seed);
        applied = key;
      }
    }

    select.addEventListener('change', () => {
      const preset = PRESETS.get(select.value);
      const targetMode = preset?.mode || mode();
      appearance[targetMode] = { ...defaultColors(), preset: preset || select.value === 'system' ? select.value : 'default' };
      save();
      if (targetMode === mode()) render();
      else document.dispatchEvent(new CustomEvent('research-daily:mode-request', { detail: targetMode }));
    });
    resetBackground.addEventListener('click', () => {
      appearance[mode()].background = null;
      save();
      render();
      background.hex.focus({ preventScroll: true });
    });
    reset.addEventListener('click', () => {
      appearance[mode()] = defaultColors();
      save();
      render();
      select.focus({ preventScroll: true });
    });
    document.addEventListener('research-daily:mode-change', render);
    window.addEventListener('focus', () => {
      if (document.activeElement !== accent.hex && document.activeElement !== background.hex) render();
    });
    render();
  }

  function initSettingsMenu() {
    const menu = document.getElementById('siteSettings');
    const summary = menu.querySelector('summary');
    function close(restoreFocus) {
      menu.open = false;
      if (restoreFocus) summary.focus({ preventScroll: true });
    }
    document.getElementById('closeSettings').addEventListener('click', () => close(true));
    document.addEventListener('click', event => {
      if (menu.open && !menu.contains(event.target)) close(false);
    });
    document.addEventListener('keydown', event => {
      if (menu.open && event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    });
  }

  initSettingsMenu();
  initReaderLayout();
  initReaderWidth();
  initPalette();
  initOrderControls();
  return { sectionIds, isSectionOrder, orderEvent: ORDER_EVENT, layoutEvent: LAYOUT_EVENT, getSectionOrder: () => order.slice() };
})();
