(() => {
  const THEME_KEY = 'research-daily.theme.v1';
  const SIDEBAR_WIDTH_KEY = 'research-daily.sidebar-width.v1';
  const ACCENT_KEY = 'research-daily.accent.v1';
  const DEFAULT_ACCENT = '#166653';

  function readPreference(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function savePreference(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* The current session still works without storage. */ }
  }

  function initTheme() {
    const button = document.getElementById('themeToggle');
    const system = matchMedia('(prefers-color-scheme: dark)');
    let choice = readPreference(THEME_KEY);

    function render() {
      const theme = (choice === 'light' || choice === 'dark') ? choice : (system.matches ? 'dark' : 'light');
      const dark = theme === 'dark';
      document.documentElement.dataset.theme = theme;
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? '切换到浅色模式' : '切换到深色模式';
    }

    button.addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      savePreference(THEME_KEY, choice);
      render();
    });
    if (system.addEventListener) system.addEventListener('change', render);
    else system.addListener(render);
    render();
  }

  const validHex = value => /^#[\da-f]{6}$/i.test(value || '');
  const toHex = rgb => `#${rgb.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
  const mix = (from, to, amount) => from.map((channel, i) => Math.round(channel + (to[i] - channel) * amount));

  function luminance(rgb) {
    const [r, g, b] = rgb.map(channel => {
      const value = channel / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }

  function legibleAccent(color, endpoint, backgrounds) {
    const backdrop = backgrounds.map(luminance);
    const legible = rgb => {
      const value = luminance(rgb);
      return backdrop.every(bg => (Math.max(bg, value) + .05) / (Math.min(bg, value) + .05) >= 4.75);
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

  function applyAccent(hex) {
    const seed = hex.slice(1).match(/../g).map(value => parseInt(value, 16));
    const white = [255, 255, 255];
    const black = [0, 0, 0];
    const style = document.documentElement.style;
    for (const dark of [false, true]) {
      const surface = dark ? black : white;
      const endpoint = dark ? white : black;
      const hoverSurface = dark ? [25, 25, 25] : [231, 238, 242];
      const soft = mix(seed, surface, dark ? .87 : .9);
      const accent = legibleAccent(mix(seed, endpoint, dark ? .36 : 0), endpoint, [surface, soft, hoverSurface]);
      const roles = {
        accent,
        hover: mix(accent, endpoint, .15),
        soft,
        border: mix(soft, accent, dark ? .45 : .25),
      };
      if (!dark) roles.wash = mix(seed, surface, .95);
      for (const [role, rgb] of Object.entries(roles)) {
        style.setProperty(`--palette-${dark ? 'dark' : 'light'}-${role}`, toHex(rgb));
      }
    }
  }

  function browserAccent() {
    const probe = document.createElement('span');
    probe.style.color = 'AccentColor';
    if (!probe.style.color) return null;
    probe.hidden = true;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    if (validHex(color)) return color.toLowerCase();
    const rgb = color && color.match(/^rgba?\(([^)]+)\)$/i);
    if (!rgb) return null;
    const channels = rgb[1].trim().split(/[,\s/]+/, 3).map(value => {
      const n = parseFloat(value) * (value.endsWith('%') ? 2.55 : 1);
      return Math.round(Math.max(0, Math.min(255, n)));
    });
    return channels.length === 3 && channels.every(Number.isFinite) ? toHex(channels) : null;
  }

  function initPalette() {
    const panel = document.getElementById('palettePicker');
    const summary = panel.querySelector('summary');
    const input = document.getElementById('accentColor');
    const reset = document.getElementById('resetAccent');
    const status = document.getElementById('paletteStatus');
    const saved = readPreference(ACCENT_KEY);
    let choice = validHex(saved) ? saved.toLowerCase() : null;
    let applied = null;

    function render() {
      const system = choice ? null : browserAccent();
      const seed = choice || system || DEFAULT_ACCENT;
      if (input.value !== seed) input.value = seed;
      const label = choice ? `自定义强调色 ${seed.toUpperCase()}` : (system ? '跟随浏览器强调色' : '使用默认青绿色');
      if (status.textContent !== label) status.textContent = label;
      reset.disabled = !choice;
      if (seed !== applied) {
        applyAccent(seed);
        applied = seed;
      }
    }

    function preview() {
      if (!validHex(input.value)) return;
      choice = input.value.toLowerCase();
      render();
    }
    input.addEventListener('input', preview);
    input.addEventListener('change', () => {
      preview();
      savePreference(ACCENT_KEY, choice);
    });
    reset.addEventListener('click', () => {
      choice = null;
      savePreference(ACCENT_KEY, null);
      render();
      input.focus({ preventScroll: true });
    });
    document.addEventListener('click', event => {
      if (panel.open && !panel.contains(event.target)) panel.open = false;
    });
    document.addEventListener('keydown', event => {
      if (panel.open && event.key === 'Escape') {
        event.preventDefault();
        panel.open = false;
        summary.focus();
      }
    });
    window.addEventListener('focus', () => { if (!choice) render(); });
    render();
  }

  function initSidebar() {
    const shell = document.getElementById('shell');
    const rail = document.getElementById('leftRail');
    const divider = document.getElementById('railResize');
    const toggle = document.getElementById('sidebarToggle');
    const styles = getComputedStyle(shell);
    const min = parseFloat(styles.getPropertyValue('--rail-min'));
    const max = parseFloat(styles.getPropertyValue('--rail-max'));
    const stageMin = parseFloat(styles.getPropertyValue('--stage-min'));
    const widthProperty = '--rail-w';
    let drag = null;

    function maxWidth() {
      return Math.max(min, Math.min(max, shell.clientWidth - stageMin));
    }

    function syncDivider(width = rail.offsetWidth, limit = maxWidth()) {
      if (!width || divider.hidden) return;
      divider.setAttribute('aria-valuemin', String(min));
      divider.setAttribute('aria-valuemax', String(limit));
      divider.setAttribute('aria-valuenow', String(width));
      divider.setAttribute('aria-valuetext', `${width} 像素`);
    }

    function setWidth(width, limit = maxWidth()) {
      const fitted = Math.round(Math.min(limit, Math.max(min, width)));
      shell.style.setProperty(widthProperty, `${fitted}px`);
      syncDivider(fitted, limit);
      return fitted;
    }

    const saved = Number(readPreference(SIDEBAR_WIDTH_KEY));
    // Keep the preferred width even if this viewport has to display a narrower rail.
    if (Number.isInteger(saved) && saved >= min && saved <= max) shell.style.setProperty(widthProperty, `${saved}px`);
    divider.hidden = false;
    syncDivider();

    toggle.addEventListener('click', () => {
      const collapsed = !rail.hidden;
      finishDrag(false);
      shell.classList.toggle('left-collapsed', collapsed);
      rail.hidden = collapsed;
      divider.hidden = collapsed;
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.title = collapsed ? '展开侧栏' : '收起侧栏';
      toggle.setAttribute('aria-label', toggle.title);
      syncDivider();
    });

    divider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || drag || !divider.setPointerCapture) return;
      const width = rail.offsetWidth;
      divider.setPointerCapture(event.pointerId);
      divider.focus({ preventScroll: true });
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startWidth: width,
        width,
        limit: maxWidth(),
        original: shell.style.getPropertyValue(widthProperty),
      };
      shell.classList.add('is-resizing');
      event.preventDefault();
    });

    function moveDrag(event) {
      if (!drag || event.pointerId !== drag.id) return;
      drag.width = setWidth(drag.startWidth + event.clientX - drag.startX, drag.limit);
    }

    function finishDrag(commit) {
      if (!drag) return;
      const active = drag;
      drag = null;
      if (commit && active.width !== active.startWidth) {
        savePreference(SIDEBAR_WIDTH_KEY, active.width);
      } else if (active.original) {
        shell.style.setProperty(widthProperty, active.original);
      } else {
        shell.style.removeProperty(widthProperty);
      }
      shell.classList.remove('is-resizing');
      if (divider.hasPointerCapture(active.id)) divider.releasePointerCapture(active.id);
      syncDivider();
    }

    divider.addEventListener('pointermove', moveDrag);
    divider.addEventListener('pointerup', event => {
      if (!drag || event.pointerId !== drag.id) return;
      moveDrag(event);
      finishDrag(true);
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      divider.addEventListener(type, event => {
        if (drag && event.pointerId === drag.id) finishDrag(false);
      });
    }

    divider.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) {
        event.preventDefault();
        finishDrag(false);
        return;
      }
      if (drag) return;
      const width = rail.offsetWidth;
      const limit = maxWidth();
      const sizes = { ArrowLeft: width - 16, ArrowRight: width + 16, Home: min, End: limit };
      if (typeof sizes[event.key] !== 'number') return;
      event.preventDefault();
      const next = Math.min(limit, Math.max(min, sizes[event.key]));
      if (next !== width) savePreference(SIDEBAR_WIDTH_KEY, setWidth(next, limit));
    });

    divider.addEventListener('dblclick', () => {
      shell.style.removeProperty(widthProperty);
      savePreference(SIDEBAR_WIDTH_KEY, null);
      syncDivider();
    });
    window.addEventListener('resize', () => {
      if (drag) finishDrag(false);
      else syncDivider();
    });
  }

  initTheme();
  initSidebar();
  initPalette();
})();
