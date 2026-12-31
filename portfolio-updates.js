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

/* Barra de vidro: a lente segue o mouse, marca a seção atual e pode ser arrastada */
(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  if(!nav) return;
  const items = Array.from(nav.querySelectorAll('a'));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let drag = null, dragged = false;
  const move = link => {
    nav.classList.toggle('has-position',!!link);
    if(!link) return;
    nav.style.setProperty('--pos',link.offsetLeft+'px');
    nav.style.setProperty('--width',link.offsetWidth+'px');
  };
  const sync = () => { if(!drag) move(nav.querySelector('a:focus-visible') || (fine && nav.querySelector('a:hover')) || nav.querySelector('a.is-active')); };
  items.forEach(link=>{
    link.draggable = false;
    link.addEventListener('pointerenter',()=>{ if(fine && !drag) move(link); });
    link.addEventListener('focus',()=>{ if(!drag && link.matches(':focus-visible')) move(link); });
    link.addEventListener('blur',()=>requestAnimationFrame(sync));
  });
  nav.addEventListener('pointerleave',sync);

  const nearest = x => items.reduce((a,b)=>Math.abs(a.offsetLeft+a.offsetWidth/2-x) <= Math.abs(b.offsetLeft+b.offsetWidth/2-x) ? a : b);
  nav.addEventListener('pointerdown',e=>{
    if(e.button) return;
    dragged = false;
    drag = {id:e.pointerId,x:e.clientX,link:null,on:false};
  });
  nav.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId !== drag.id) return;
    if(!drag.on) {
      if(Math.abs(e.clientX-drag.x) < 6) return;
      drag.on = true;
      nav.setPointerCapture(e.pointerId);
      nav.classList.add('arrastando');
    }
    const x = e.clientX-nav.getBoundingClientRect().left;
    drag.link = nearest(x);
    const w = drag.link.offsetWidth+10;
    nav.classList.add('has-position');
    nav.style.setProperty('--width',w+'px');
    nav.style.setProperty('--pos',Math.max(2,Math.min(nav.clientWidth-w-2,x-w/2))+'px');
    items.forEach(link=>link.classList.toggle('sob-lente',link===drag.link));
  });
  const release = e => {
    if(!drag || e.pointerId !== drag.id) return;
    const {on,link} = drag;
    drag = null;
    nav.classList.remove('arrastando');
    items.forEach(item=>item.classList.remove('sob-lente'));
    if(!on) return;
    if(e.type === 'pointerup' && link) { move(link); link.click(); dragged = true; setTimeout(()=>{ dragged = false; },0); }
    else sync();
  };
  ['pointerup','pointercancel'].forEach(type=>nav.addEventListener(type,release));
  // O clique que o navegador gera ao soltar o arraste não deve contar de novo.
  nav.addEventListener('click',e=>{ if(dragged) { e.preventDefault(); e.stopPropagation(); } },true);

  const observer = new MutationObserver(sync);
  items.forEach(link=>observer.observe(link,{attributes:true,attributeFilter:['aria-current']}));

  // Refração nas bordas do vidro. Só o Chromium aplica filtro SVG no fundo; os outros ficam com o desfoque.
  const refract = () => {
    if(!navigator.userAgentData?.brands?.some(b=>b.brand === 'Chromium')) return;
    const w = nav.offsetWidth, h = nav.offsetHeight;
    if(!w || nav.dataset.vidro === w+'x'+h) return;
    nav.dataset.vidro = w+'x'+h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w,h), r = h/2, borda = h*.42;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const cx = Math.max(r,Math.min(w-r,x+.5)), dx = x+.5-cx, dy = y+.5-r, d = Math.hypot(dx,dy) || 1;
      const k = Math.pow(Math.max(0,Math.min(1,(d-(r-borda))/borda)),2.2), i = (y*w+x)*4;
      img.data[i] = 128-dx/d*k*127; img.data[i+1] = 128-dy/d*k*127; img.data[i+2] = 128; img.data[i+3] = 255;
    }
    g.putImageData(img,0,0);
    document.getElementById('vidro-svg')?.remove();
    document.body.insertAdjacentHTML('beforeend',`<svg id="vidro-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="vidro" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="b" in2="m" scale="${Math.round(h*.9)}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    nav.classList.add('refrata');
  };
  const layout = () => { sync(); refract(); };
  new ResizeObserver(layout).observe(nav);
  document.fonts?.ready.then(layout);
  layout();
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


