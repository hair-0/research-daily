(() => {
  const THEME_KEY = 'research-daily.theme.v1';
  const SIDEBAR_WIDTH_KEY = 'research-daily.sidebar-width.v1';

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
      const changed = document.documentElement.dataset.theme !== theme;
      document.documentElement.dataset.theme = theme;
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? '切换到浅色模式' : '切换到深色模式';
      if (changed) document.dispatchEvent(new CustomEvent('research-daily:mode-change', { detail: theme }));
    }

    function selectMode(mode) {
      choice = mode;
      savePreference(THEME_KEY, choice);
      render();
    }
    button.addEventListener('click', () => selectMode(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
    document.addEventListener('research-daily:mode-request', ({ detail }) => {
      if (detail === 'light' || detail === 'dark') selectMode(detail);
    });
    if (system.addEventListener) system.addEventListener('change', render);
    else system.addListener(render);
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
      const tocWidth = parseFloat(getComputedStyle(shell).getPropertyValue('--toc-rail-size')) || 0;
      return Math.max(min, Math.min(max, shell.clientWidth - stageMin - tocWidth));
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
      toggle.title = collapsed ? '展开日期侧栏' : '收起日期侧栏';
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
})();
