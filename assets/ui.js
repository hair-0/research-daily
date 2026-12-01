(() => {
  const THEME_KEY = 'research-daily.theme.v1';
  const SIDEBAR_WIDTH_KEY = 'research-daily.sidebar-width.v1';
  const TOC_WIDTH_KEY = 'research-daily.toc-width.v1';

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

  function initSidebars() {
    const shell = document.getElementById('shell');
    const archive = document.getElementById('leftRail');
    const archiveDivider = document.getElementById('railResize');
    const outline = document.getElementById('articleToc');
    const outlineDivider = document.getElementById('tocResize');
    const toggle = document.getElementById('sidebarToggle');
    const styles = getComputedStyle(shell);
    const cssPixels = name => parseFloat(styles.getPropertyValue(name));
    const stageMin = cssPixels('--stage-min');
    const controls = [
      {
        panel: archive, divider: archiveDivider, token: '--rail', key: SIDEBAR_WIDTH_KEY,
        available: () => shell.clientWidth - (outlineDivider?.offsetWidth ? outline.offsetWidth : 0),
      },
      {
        panel: outline, divider: outlineDivider, token: '--toc-rail', key: TOC_WIDTH_KEY,
        available: () => outline.parentElement.clientWidth,
      },
    ].filter(control => control.panel && control.divider);
    let drag = null;

    function maxWidth(control) {
      return Math.max(control.min, Math.min(control.max, control.available() - stageMin));
    }

    function syncDividers() {
      for (const control of controls) {
        const { panel, divider, min } = control;
        const width = panel.offsetWidth;
        if (!width || !divider.offsetWidth) continue;
        divider.setAttribute('aria-valuemin', String(min));
        divider.setAttribute('aria-valuemax', String(maxWidth(control)));
        divider.setAttribute('aria-valuenow', String(width));
        divider.setAttribute('aria-valuetext', `${width} 像素`);
      }
    }

    function setWidth(control, width, limit) {
      const fitted = Math.round(Math.min(limit, Math.max(control.min, width)));
      shell.style.setProperty(control.property, `${fitted}px`);
      syncDividers();
      return fitted;
    }

    function finishDrag(commit) {
      if (!drag) return;
      const active = drag;
      drag = null;
      const { divider, property, key } = active.control;
      if (commit && active.width !== active.startWidth) {
        savePreference(key, active.width);
      } else if (active.original) {
        shell.style.setProperty(property, active.original);
      } else {
        shell.style.removeProperty(property);
      }
      shell.classList.remove('is-resizing');
      divider.classList.remove('is-dragging');
      if (divider.hasPointerCapture(active.id)) divider.releasePointerCapture(active.id);
      syncDividers();
    }

    for (const control of controls) {
      const { panel, divider, token, key } = control;
      const property = control.property = token + '-w';
      const min = control.min = cssPixels(token + '-min');
      const max = control.max = cssPixels(token + '-max');
      const saved = Number(readPreference(key));
      // Keep the preferred widths when the viewport temporarily cannot fit them.
      if (Number.isInteger(saved) && saved >= min && saved <= max) shell.style.setProperty(property, `${saved}px`);
      divider.hidden = false;

      const ownsDrag = event => drag?.control === control && drag.id === event.pointerId;
      const moveDrag = event => {
        if (ownsDrag(event)) {
          drag.width = setWidth(control, drag.startWidth + event.clientX - drag.startX, drag.limit);
        }
      };

      divider.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || drag || !divider.setPointerCapture) return;
        const width = panel.offsetWidth;
        divider.setPointerCapture(event.pointerId);
        divider.focus({ preventScroll: true });
        drag = {
          control, id: event.pointerId, startX: event.clientX, startWidth: width, width,
          limit: maxWidth(control), original: shell.style.getPropertyValue(property),
        };
        shell.classList.add('is-resizing');
        divider.classList.add('is-dragging');
        event.preventDefault();
      });
      divider.addEventListener('pointermove', moveDrag);
      divider.addEventListener('pointerup', event => {
        if (!ownsDrag(event)) return;
        moveDrag(event);
        finishDrag(true);
      });
      for (const type of ['pointercancel', 'lostpointercapture']) {
        divider.addEventListener(type, event => { if (ownsDrag(event)) finishDrag(false); });
      }
      divider.addEventListener('focus', syncDividers);
      divider.addEventListener('keydown', event => {
        if (event.key === 'Escape' && drag?.control === control) {
          event.preventDefault();
          finishDrag(false);
          return;
        }
        if (drag) return;
        const width = panel.offsetWidth;
        const limit = maxWidth(control);
        const sizes = { ArrowLeft: width - 16, ArrowRight: width + 16, Home: min, End: limit };
        if (typeof sizes[event.key] !== 'number') return;
        event.preventDefault();
        const next = Math.min(limit, Math.max(min, sizes[event.key]));
        if (next !== width) savePreference(key, setWidth(control, next, limit));
      });
      divider.addEventListener('dblclick', () => {
        shell.style.removeProperty(property);
        savePreference(key, null);
        syncDividers();
      });
    }

    toggle.addEventListener('click', () => {
      const collapsed = !archive.hidden;
      finishDrag(false);
      shell.classList.toggle('left-collapsed', collapsed);
      archive.hidden = collapsed;
      archiveDivider.hidden = collapsed;
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.title = collapsed ? '展开日期侧栏' : '收起日期侧栏';
      toggle.setAttribute('aria-label', toggle.title);
      syncDividers();
    });
    window.addEventListener('resize', () => {
      if (drag) finishDrag(false);
      else syncDividers();
    });
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => {
        if (drag && !drag.control.divider.offsetWidth) finishDrag(false);
        else syncDividers();
      });
      controls.forEach(({ panel }) => observer.observe(panel));
    }
    syncDividers();
  }

  initTheme();
  initSidebars();
})();
