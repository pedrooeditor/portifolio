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
  if (!dialog?.showModal) return;
  const video = dialog.querySelector('video');
  const cc = dialog.querySelector('[data-cc]');
  const status = dialog.querySelector('[data-reel-status]');
  const links = Array.from(document.querySelectorAll('[data-chapter]'));
  const chapters = Array.from(dialog.querySelectorAll('[data-chapter]'));
  const starts = chapters.map(link => Number(link.dataset.chapter));
  const caption = video.querySelector('track');
  const ccState = () => cc.setAttribute('aria-pressed',String(caption.track.mode === 'showing'));
  let origin, pending = null;
  const update = () => {
    const t = video.currentTime;
    const index = starts.reduce((last,start,k) => t >= start ? k : last,0);
    links.forEach(link => {
      const k = starts.indexOf(Number(link.dataset.chapter));
      const end = starts[k+1] ?? (video.duration || 119.7);
      const value = Math.min(1,Math.max(0,(t-starts[k])/(end-starts[k])));
      link.style.setProperty('--played',value*100+'%');
      if(k === index) link.setAttribute('aria-current','time'); else link.removeAttribute('aria-current');
    });
  };
  const seek = () => {
    if (pending === null || video.readyState < 1) return;
    video.currentTime = pending;
    pending = null;
    update();
  };
  links.forEach(link => link.addEventListener('click', e => {
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    pending = Number(link.dataset.chapter);
    if(!dialog.open) {
      origin = link;
      dialog.showModal();
      document.body.classList.add('reel-open');
      window.phTrack?.('reel_open',{video_name:video.dataset.videoTitle});
    }
    status.hidden = true;
    if(!video.getAttribute('src') || video.error) video.src = link.getAttribute('href').split('#')[0];
    seek();
    video.play().catch(error=>{
      if(!video.error && error.name !== 'AbortError' && dialog.open) {
        status.textContent = 'Toque em reproduzir para começar.';
        status.hidden = false;
      }
    });
  }));
  video.addEventListener('loadedmetadata',seek);
  video.addEventListener('timeupdate',update);
  video.addEventListener('playing',()=>status.hidden=true);
  video.addEventListener('error',()=>{
    if(!dialog.open || !video.getAttribute('src')) return;
    status.textContent = 'Não foi possível carregar o vídeo. Escolha um capítulo para tentar novamente.';
    status.hidden=false;
  });
  cc.addEventListener('click',()=>{
    caption.track.mode = caption.track.mode === 'showing' ? 'disabled' : 'showing';
    ccState();
  });
  video.textTracks.addEventListener('change',ccState);
  caption.addEventListener('error',()=>{ cc.disabled=true; cc.textContent='Legendas indisponíveis'; });
  dialog.querySelector('[data-reel-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',ev=>{ if(ev.target===dialog) dialog.close(); });
  dialog.addEventListener('close',()=>{
    video.pause();
    document.body.classList.remove('reel-open');
    origin?.focus({preventScroll:true});
  });
})();

(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  if(!nav) return;
  const items = Array.from(nav.querySelectorAll('a'));
  const move = link => {
    nav.classList.toggle('has-position',!!link);
    if(!link) return;
    nav.style.setProperty('--pos',link.offsetLeft+'px');
    nav.style.setProperty('--width',link.offsetWidth+'px');
  };
  const sync = () => move(nav.querySelector('a:focus-visible') || nav.querySelector('a:hover') || nav.querySelector('a.is-active'));
  items.forEach(link=>{
    link.addEventListener('pointerenter',()=>move(link));
    link.addEventListener('focus',()=>move(link));
    link.addEventListener('blur',()=>requestAnimationFrame(sync));
  });
  nav.addEventListener('pointerleave',sync);
  const observer = new MutationObserver(sync);
  items.forEach(link=>observer.observe(link,{attributes:true,attributeFilter:['class']}));
  window.addEventListener('resize',sync);
  document.fonts?.ready.then(sync);
  sync();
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
    script.src = 'analytics.js?v=20261231b';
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


