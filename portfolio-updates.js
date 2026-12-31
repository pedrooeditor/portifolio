(() => {
  'use strict';
  const quick = document.querySelector('[data-ba-quick]');
  const choices = Array.from(document.querySelectorAll('[data-quick-choice]'));
  if (!quick || !choices.length) return;
  const select = value => {
    quick.dataset.quickView = value;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.quickChoice === value)));
  };
  choices.forEach(button => button.addEventListener('click', () => select(button.dataset.quickChoice)));
  select('before');
})();

(() => {
  'use strict';
  const dialog = document.querySelector('[data-reel]');
  const opener = document.querySelector('[data-open-reel]');
  if (!dialog || !opener) return;
  const video = dialog.querySelector('[data-reel-video]');
  const status = dialog.querySelector('[data-reel-status]');
  const prev = dialog.querySelector('[data-reel-prev]');
  const next = dialog.querySelector('[data-reel-next]');
  const close = dialog.querySelector('[data-reel-close]');
  // Use trechos dos projetos existentes. Ajuste o início de cada trecho após revisar os vídeos.
  const segments = [
    { title: 'Bastidores com Renato Cariani', src: 'videos/bastidores.mp4', start: 0, seconds: 10 },
    { title: 'A luta por trás da luta', src: 'videos/edu-grimaldi.mp4', start: 0, seconds: 10 },
    { title: 'Clóvis de Barros Filho', src: 'videos/clovis-editado.mp4', start: 0, seconds: 10 }
  ];
  let index = 0;
  let finished = false;
  let pendingStart = null;
  let returnFocus = null;
  function describe() {
    status.textContent = finished
      ? 'Seleção concluída'
      : (index + 1) + ' de ' + segments.length + ' · ' + segments[index].title;
    prev.disabled = index === 0;
    next.textContent = index === segments.length - 1 ? 'Recomeçar' : 'Próximo';
  }
  function loadSegment(position, autoplay) {
    index = Math.max(0, Math.min(segments.length - 1, position));
    finished = false;
    const segment = segments[index];
    pendingStart = segment.start;
    video.src = segment.src;
    video.load();
    describe();
    if (autoplay) video.play().catch(() => {});
  }
  function advance() {
    if (finished || !dialog.open) return;
    if (index < segments.length - 1) loadSegment(index + 1, true);
    else {
      finished = true;
      video.pause();
      describe();
    }
  }
  video.addEventListener('loadedmetadata', () => {
    if (pendingStart !== null && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(pendingStart, Math.max(0, video.duration - .1));
      pendingStart = null;
    }
  });
  video.addEventListener('timeupdate', () => {
    if (!dialog.open || finished || pendingStart !== null) return;
    const segment = segments[index];
    if (video.currentTime >= segment.start + segment.seconds) advance();
  });
  video.addEventListener('ended', advance);
  video.addEventListener('error', () => {
    if (dialog.open) status.textContent = 'Não foi possível carregar este trecho. Tente o próximo.';
  });
  video.addEventListener('play', () => {
    if (finished) loadSegment(0, true);
  });
  opener.addEventListener('click', () => {
    returnFocus = document.activeElement;
    dialog.showModal();
    document.body.classList.add('reel-open');
    video.muted = true;
    loadSegment(0, true);
    close.focus();
    try { window.phTrack?.('reel_open'); } catch (_) {}
  });
  prev.addEventListener('click', () => loadSegment(index - 1, !video.paused));
  next.addEventListener('click', () => loadSegment(index === segments.length - 1 ? 0 : index + 1, true));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    pendingStart = null;
    finished = false;
    document.body.classList.remove('reel-open');
    returnFocus?.focus();
  });
})();
(() => {
  'use strict';
  const banner = document.querySelector('[data-privacy-banner]');
  const dialog = document.querySelector('[data-privacy-dialog]');
  if (!banner || !dialog) return;
  const key = 'ph_analytics_consent';
  let memoryChoice = null;
  let loaded = false;
  let lastFocus = null;
  function choice() {
    try { return localStorage.getItem(key) || memoryChoice; }
    catch (_) { return memoryChoice; }
  }
  function loadAnalytics() {
    if (loaded || choice() !== 'granted') return;
    loaded = true;
    const script = document.createElement('script');
    script.src = 'analytics.js?v=20261231';
    script.async = true;
    document.head.appendChild(script);
  }
  function choose(value) {
    memoryChoice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    banner.hidden = true;
    if (dialog.open) dialog.close();
    if (value === 'granted') loadAnalytics();
    else if (loaded) {
      try {
        localStorage.removeItem('ph_visitor_id');
        sessionStorage.removeItem('ph_session_id');
        sessionStorage.removeItem('ph_session_started');
      } catch (_) {}
      // Recarrega para remover os observadores de medição já ativos.
      location.reload();
    }
  }
  document.querySelectorAll('[data-consent]').forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.consent));
  });
  document.querySelectorAll('[data-privacy-settings]').forEach(button => {
    button.addEventListener('click', () => {
      lastFocus = document.activeElement;
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-privacy-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => lastFocus?.focus());
  if (choice() === 'granted') loadAnalytics();
  else if (choice() !== 'denied') banner.hidden = false;
})();


