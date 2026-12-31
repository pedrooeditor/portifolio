/* Pedro Simões — interações do portfólio */
(() => {
  'use strict';

  /* ==========================================================================
     CONFIGURAÇÃO
     Para adicionar um trabalho novo: coloque o vídeo em /videos, copie um bloco
     dentro de PROJETOS e troque id, textos, url e poster. Inclua também o cartão em index.html e a página do projeto.
     ========================================================================== */

  const WHATSAPP = '5511933596263';
  const MSG_PADRAO = 'Olá, Pedro! Vi seu portfólio e quero conversar sobre um projeto.';

  const APRESENTACAO = {
    id: 'presentation',
    categoria: 'Pedro Simões',
    titulo: 'Vídeo de Apresentação',
    formato: 'horizontal',
    url: 'videos/apresentacao.mp4',
    preview: 'videos/apresentacao-preview.mp4',
    poster: 'videos/apresentacao.webp',
    resumo: 'Quem eu sou, como eu penso cada corte e o que posso fazer pelo seu vídeo.'
  };

  const RESUMO = {
    direct: 'Criativo de resposta direta: gancho nos primeiros segundos, oferta clara e CTA no ponto certo — com legendas, B-roll e sound design acompanhando cada argumento.',
    vsl: 'Narrativa, atmosfera, color grading e desenho de som trabalhando juntos, sem perder a clareza da oferta.',
    viral: 'Conteúdo vertical feito para segurar no feed: cortes rápidos, legendas dinâmicas e ritmo do primeiro ao último segundo.'
  };

  // Vídeos ficam na pasta /videos do próprio site (comprimidos para web).
  const PROJETOS = [
    {
      id: 'bastidores',
      categoria: 'Bastidores · Renato Cariani',
      titulo: 'Bastidores com Renato Cariani',
      formato: 'vertical',
      url: 'videos/bastidores.mp4',
      preview: 'videos/bastidores-preview.mp4',
      poster: 'videos/bastidores.webp',
      resumo: 'Bastidores gravados no dia a dia e transformados em história: ritmo, trilha e cortes que fazem o público se sentir lá dentro.'
    },
    {
      id: 'edu',
      categoria: 'Edu Grimaldi',
      titulo: 'A luta por trás da luta',
      formato: 'vertical',
      url: 'videos/edu-grimaldi.mp4',
      preview: 'videos/edu-grimaldi-preview.mp4',
      poster: 'videos/edu-grimaldi.webp',
      resumo: 'Storytelling para um grande nome: do tatame aos negócios, com legendas dinâmicas, B-roll e tensão do começo ao fim.'
    },
    {
      id: 'clovis',
      categoria: 'Corte de podcast · Market Makers',
      titulo: 'Clóvis de Barros Filho',
      formato: 'vertical',
      url: 'videos/clovis-editado.mp4',
      preview: 'videos/clovis-editado-preview.mp4',
      poster: 'videos/clovis-editado.webp',
      resumo: 'Um trecho de podcast horizontal virou um corte vertical pronto para o feed: enquadramento, legenda e ritmo pensados para reter.'
    }
  ];

  // Outros vídeos do mesmo cliente. Com um item aqui, o botão "Ver mais" aparece sozinho no cartão dele.
  // Exemplo: { id: 'edu-2', titulo: 'Nome do vídeo', formato: 'vertical', tempo: '0:45',
  //            url: 'videos/edu-2.mp4', preview: 'videos/edu-2-preview.mp4', poster: 'videos/edu-2.jpg', resumo: '' }
  const MAIS_DO_CLIENTE = {
    edu: { nome: 'Edu Grimaldi', videos: [] }
  };

  // Material bruto usado na comparação "antes e depois" (fora da grade).
  const EXTRAS = [
    {
      id: 'clovis-bruto',
      categoria: 'Antes · Material bruto',
      titulo: 'Podcast original, sem edição',
      formato: 'horizontal',
      url: 'videos/clovis-bruto.mp4',
      preview: 'videos/clovis-bruto-preview.mp4',
      poster: 'videos/clovis-bruto.webp',
      resumo: 'Assim o material chegou. Compare com o corte final logo ao lado.'
    },
    // Fundo do início: começo do vídeo de apresentação, sem som (no celular em pé, recorte vertical mais leve).
    {
      id: 'hero-fundo',
      categoria: '',
      titulo: '',
      formato: 'horizontal',
      preview: window.matchMedia('(max-width: 900px) and (orientation: portrait)').matches ? 'videos/apresentacao-fundo-vertical.mp4' : 'videos/apresentacao-fundo.mp4',
      poster: 'videos/apresentacao-fundo.jpg'
    },
    // Seção "antes e depois": bruto cortado, edição e faixa sem legenda num único vídeo (ver BA_LAYOUT).
    { id: 'ba-processo', categoria: '', titulo: '', formato: 'horizontal', preview: 'videos/ba-processo.mp4', leve: 'videos/ba-processo-leve.mp4', poster: 'videos/ba-processo.webp' }
  ];

  /* ==========================================================================
     Utilidades
     ========================================================================== */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const media = q => window.matchMedia(q);
  const reduceMotion = media('(prefers-reduced-motion: reduce)').matches;
  const finePointer = media('(hover: hover) and (pointer: fine)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const canAutoplay = !reduceMotion && !saveData;
  const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);
  const animate = hasGSAP && !reduceMotion;

  // Aparelho fraco (pouca memória) ou internet lenta: versões mais leves desde o começo.
  const rede = navigator.connection || {};
  const fraco = navigator.deviceMemory ? navigator.deviceMemory <= 4 : navigator.hardwareConcurrency <= 2;
  const redeLenta = /2g|3g/.test(rede.effectiveType || '') || (rede.downlink > 0 && rede.downlink < 2);
  let leve = false;
  const ligaLeve = () => {
    if (leve) return;
    leve = true;
    document.documentElement.classList.add('leve');
    window.dispatchEvent(new Event('ph:leve'));
  };
  if (fraco) ligaLeve();

  const pad = n => String(Math.max(0, Math.floor(n))).padStart(2, '0');
  const clamp01 = n => Math.min(1, Math.max(0, n));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const waLink = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const track = (name, extra) => { try { if (window.phTrack) window.phTrack(name, extra); } catch (_) {} };
  const safePlay = v => { try { const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };

  const VIDEOS = { [APRESENTACAO.id]: APRESENTACAO };
  PROJETOS.concat(EXTRAS).forEach(p => { VIDEOS[p.id] = p; });
  Object.values(MAIS_DO_CLIENTE).forEach(c => c.videos.forEach(v => { VIDEOS[v.id] = { categoria: c.nome, resumo: '', ...v }; }));

  // Seções fixadas (pin) ficam estáveis quando a página sempre recarrega do topo.
  if ('scrollRestoration' in history && !location.hash) {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (!animate) root.classList.add('no-scrub');

  let refreshTimer;
  const refreshLayout = (delay = 650) => {
    if (!hasGSAP) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), delay);
  };

  // Se a rolagem engasgar de verdade, o modo leve liga sozinho.
  if (!leve) {
    let ultimo = 0;
    let soma = 0;
    let n = 0;
    let rodadas = 0;
    let ate = 0;
    let rodando = false;
    const mede = agora => {
      const d = agora - ultimo;
      ultimo = agora;
      if (d < 250) { soma += d; n++; }
      if (n >= 50) {
        if (soma / n > 25) ligaLeve();
        soma = 0; n = 0; rodadas++;
      }
      if (leve || rodadas > 8) { window.removeEventListener('scroll', acorda); rodando = false; return; }
      if (agora < ate) requestAnimationFrame(mede); else rodando = false;
    };
    const acorda = () => {
      ate = performance.now() + 200;
      if (rodando) return;
      rodando = true;
      requestAnimationFrame(agora => { ultimo = agora; requestAnimationFrame(mede); });
    };
    window.addEventListener('scroll', acorda, { passive: true });
  }

  $$('[data-wa]').forEach(a => { a.href = waLink(MSG_PADRAO); });
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  /* ==========================================================================
     Prévias dos cartões de projetos
     ========================================================================== */

  // "Ver mais": abre os outros vídeos do cliente logo abaixo da grade.
  const maisPainel = $('[data-mais-painel]');
  $$('[data-mais]').forEach(botao => {
    const cliente = MAIS_DO_CLIENTE[botao.dataset.mais];
    if (!maisPainel || !cliente || !cliente.videos.length) return;
    const rotulo = `Ver mais ${cliente.videos.length} de ${cliente.nome}`;
    botao.hidden = false;
    botao.textContent = rotulo;
    botao.addEventListener('click', () => {
      const abrir = botao.getAttribute('aria-expanded') !== 'true';
      botao.setAttribute('aria-expanded', String(abrir));
      botao.textContent = abrir ? 'Mostrar menos' : rotulo;
      if (abrir) {
        $$('[data-mais][aria-expanded="true"]').forEach(o => { if (o !== botao) o.click(); });
        maisPainel.innerHTML = `<div><h3>Mais vídeos de ${esc(cliente.nome)}</h3><div class="mais-lista">${cliente.videos.map(v => `
          <a class="obra obra--${v.formato === 'horizontal' ? 'h' : 'v'}" href="${esc(v.url)}" data-open-video="${esc(v.id)}" data-video-title="${esc(v.titulo)}">
            <span class="case-poster" data-case-preview="${esc(v.id)}"><img src="${esc(v.poster)}" alt="" loading="lazy" decoding="async"><span class="obra-tempo">${esc(v.tempo || '')}</span><span class="case-play" aria-hidden="true"><svg class="i"><use href="#i-play"/></svg></span></span>
            <strong>${esc(v.titulo)}</strong></a>`).join('')}</div></div>`;
        maisPainel.hidden = false;
      }
      requestAnimationFrame(() => requestAnimationFrame(() => maisPainel.classList.toggle('aberto', abrir)));
      setTimeout(() => {
        if (!abrir) maisPainel.hidden = true;
        else if (maisPainel.getBoundingClientRect().top > innerHeight * 0.45) {
          const y = window.scrollY + maisPainel.getBoundingClientRect().top - innerHeight * 0.3;
          if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
        refreshLayout(0);
      }, 520);
    });
  });

  // Os cartões estão no HTML para funcionarem também sem JavaScript.
  if (finePointer && canAutoplay) {
    $$('[data-case-preview]').forEach(link => {
      let preview;
      link.addEventListener('pointerenter', () => {
        const project = VIDEOS[link.dataset.casePreview];
        if (!project || !project.preview) return;
        if (!preview) {
          preview = document.createElement('video');
          preview.muted = true; preview.loop = true; preview.playsInline = true;
          preview.setAttribute('aria-hidden', 'true');
          preview.src = project.preview;
          preview.addEventListener('playing', () => { if (link.matches(':hover')) link.classList.add('is-playing'); });
          link.prepend(preview);
        }
        safePlay(preview);
      });
      link.addEventListener('pointerleave', () => { link.classList.remove('is-playing'); if (preview) preview.pause(); });
    });
  }

  /* ==========================================================================
     Prévias de vídeo (mudas, carregam sob demanda e tocam só quando visíveis)
     ========================================================================== */

  const previews = $$('video[data-preview]');
  let previewsSuspended = false;
  let playerOpen = false;

  const loadPreview = v => {
    if (v.dataset.loaded) return;
    const data = VIDEOS[v.dataset.preview];
    if (!data) return;
    v.dataset.loaded = '1';
    if (data.poster && !v.poster) v.poster = data.poster;
    // Só a capa: não baixa vídeo nenhum.
    if (v.hasAttribute('data-poster-only') && data.poster) return;
    // Prévias mudas usam um trecho curto e leve; o vídeo inteiro só abre no player.
    v.preload = 'metadata';
    const arquivo = (leve || redeLenta) && data.leve ? data.leve : data.preview || data.url;
    v.src = `${arquivo}#t=${v.hasAttribute('data-poster-only') ? 3 : 0.1}`;
  };

  const shouldAutoplay = v => canAutoplay && !v.hasAttribute('data-poster-only');

  const suspendPreviews = on => {
    previewsSuspended = on;
    previews.forEach(v => {
      if (on || (v.dataset.preview === 'ba-processo' && root.classList.contains('ba-static'))) v.pause();
      else if (v._visible && shouldAutoplay(v)) safePlay(v);
    });
  };

  previews.forEach(v => {
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    if (v.hasAttribute('data-eager')) loadPreview(v);
  });

  if ('IntersectionObserver' in window) {
    const previewIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const v = e.target;
        v._visible = e.isIntersecting;
        if (v.dataset.preview === 'ba-processo' && root.classList.contains('ba-static')) return;
        if (e.isIntersecting) {
          loadPreview(v);
          if (shouldAutoplay(v) && !previewsSuspended) safePlay(v);
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '150px 0px', threshold: 0.2 });
    previews.forEach(v => previewIO.observe(v));

    const workSection = $('#trabalhos');
    if (workSection) {
      const warm = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        $$('video[data-lazy-group="work"]').forEach(loadPreview);
        warm.disconnect();
      }, { rootMargin: '900px 0px' });
      warm.observe(workSection);
    }
  } else {
    previews.forEach(v => { if(v.dataset.preview === 'ba-processo') return; loadPreview(v); if (shouldAutoplay(v)) safePlay(v); });
  }

  document.addEventListener('visibilitychange', () => suspendPreviews(document.hidden || playerOpen));

  /* ==========================================================================
     Rolagem suave (Lenis) + abertura
     ========================================================================== */

  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  document.querySelector('[data-reel]')?.addEventListener('toggle', event => {
    if(event.target.open) { lenis?.stop(); suspendPreviews(true); }
    else { if (!menuOpen && !playerOpen) lenis?.start(); suspendPreviews(document.hidden || playerOpen); }
  });

  let ready = false;
  const onReady = () => {
    if (ready) return;
    ready = true;
    root.classList.add('is-ready');
    if (lenis) lenis.start();
    refreshLayout(80);
  };

  // A abertura (script no início do index.html) avisa quando a página começa a aparecer.
  if ($('[data-abertura]') && !root.classList.contains('entrou')) {
    if (lenis) lenis.stop();
    window.addEventListener('ph:aberta', onReady, { once: true });
  } else {
    requestAnimationFrame(() => requestAnimationFrame(onReady));
  }

  /* ==========================================================================
     Menu (celular)
     ========================================================================== */

  const header = $('[data-header]');
  const menuBtn = $('[data-menu-btn]');
  const menu = $('[data-menu]');
  let menuOpen = false;
  let menuTimer;

  const openMenu = () => {
    if (!menu || menuOpen) return;
    menuOpen = true;
    clearTimeout(menuTimer);
    const rb = menuBtn.getBoundingClientRect();
    menu.style.setProperty('--ox', `${(rb.left + rb.width / 2).toFixed(0)}px`);
    menu.style.setProperty('--oy', `${(rb.top + rb.height / 2).toFixed(0)}px`);
    menu.hidden = false; menu.inert = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    root.classList.add('menu-open');
    document.querySelectorAll('main, .footer, .dock').forEach(el => { el.inert = true; });
    requestAnimationFrame(() => { if (menuOpen) $('a', menu)?.focus(); });
    menuBtn.setAttribute('aria-expanded', 'true');
    $('.menu-btn-label', menuBtn).textContent = 'Fechar';
    if (header) header.classList.remove('is-hidden');
    if (lenis) lenis.stop(); else document.body.style.overflow = 'hidden';
    updateDock();
  };

  const closeMenu = (restoreFocus = true) => {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    menu.inert = true;
    menu.classList.remove('is-open');
    root.classList.remove('menu-open');
    document.querySelectorAll('main, .footer, .dock').forEach(el => { el.inert = false; });
    if (restoreFocus) menuBtn.focus();
    menuBtn.setAttribute('aria-expanded', 'false');
    $('.menu-btn-label', menuBtn).textContent = 'Menu';
    if (lenis) lenis.start(); else document.body.style.overflow = '';
    menuTimer = setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 850);
    updateDock();
  };

  if (menuBtn) menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  document.addEventListener('keydown', e => {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key !== 'Tab') return;
    const items = [menuBtn, ...menu.querySelectorAll('a[href], button:not([disabled])')];
    const index = items.indexOf(document.activeElement);
    if (e.shiftKey && index <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && (index < 0 || index === items.length - 1)) { e.preventDefault(); items[0].focus(); }
  });
  media('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  /* ---------- Links internos com rolagem suave ---------- */

  let saltando = false;
  ['wheel', 'touchstart'].forEach(tipo => window.addEventListener(tipo, () => { saltando = false; }, { passive: true }));

  const scrollToHash = hash => {
    const target = hash === '#top' ? 0 : document.getElementById(hash.slice(1));
    if (target === null) return false;
    saltando = true;
    setTimeout(() => { saltando = false; }, 1700);
    if (lenis) lenis.scrollTo(target, { duration: 1.5 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    return true;
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2) return;
    if (menuOpen) {
      closeMenu(false);
      const target = document.getElementById(hash.slice(1));
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
    }
    if (!scrollToHash(hash)) return;
    e.preventDefault();
    history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
  });

  /* ==========================================================================
     Header e CTA fixo
     ========================================================================== */

  const dock = $('[data-dock]');
  let lastY = window.scrollY;
  let dockBlocked = false;
  let ticking = false;

  function updateDock() {
    if (!dock) return;
    const show = window.scrollY > window.innerHeight * 0.9 && !dockBlocked && !menuOpen;
    dock.classList.toggle('is-on', show);
  }

  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const dy = y - lastY;
      if (Math.abs(dy) > 6) {
        header.classList.toggle('is-hidden', dy > 0 && y > 520 && !menuOpen);
        lastY = y;
      }
      if (y < 520) header.classList.remove('is-hidden');
    }
    updateDock();
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const dockIO = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      dockBlocked = visible.size > 0;
      updateDock();
    });
    $$('#contato, .footer, .ba-pin').forEach(b => dockIO.observe(b));

    const navLinks = $$('[data-nav-link]');
    const sections = $$('main section[id]');
    let activeSection;
    const syncNav = () => {
      let current = '';
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= innerHeight * .38) current = s.id;
      }
      if(current === 'antes-depois') current='trabalhos';
      if(current === activeSection) return;
      activeSection = current;
      for (const link of navLinks) {
        const active = link.hash === '#' + current;
        link.classList.toggle('is-active',active);
        if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
      }
    };
    window.addEventListener('scroll',syncNav,{passive:true});
    window.addEventListener('resize',syncNav);
    syncNav();
  }

  /* ==========================================================================
     Rodapé: assinatura letra por letra
     ========================================================================== */

  const wordmark = $('[data-wordmark]');
  let wordmarkInner = null;
  if (wordmark) {
    const text = wordmark.textContent.trim();
    wordmark.innerHTML = `<span class="wordmark-mask"><span class="wordmark-inner">${Array.from(text)
      .map((ch, i) => `<span class="wl" style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`)
      .join('')}</span></span>`;
    wordmarkInner = $('.wordmark-inner', wordmark);
    wordmarkInner.style.display = 'inline-block';
  }

  const fitWordmark = () => {
    if (!wordmark || !wordmarkInner) return;
    wordmark.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(wordmark).fontSize);
    const ratio = wordmark.clientWidth / Math.max(1, wordmarkInner.offsetWidth);
    wordmark.style.fontSize = `${(fs * ratio * 0.995).toFixed(2)}px`;
  };

  /* ==========================================================================
     Revelações ao rolar
     ========================================================================== */

  const revealEls = $$('[data-reveal], [data-reveal-lines]');
  revealEls.forEach(el => {
    if (!el.hasAttribute('data-reveal') || !el.parentElement) return;
    const siblings = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-reveal'));
    const idx = siblings.indexOf(el);
    const step = el.classList.contains('card') ? (idx % 3) * 0.12 : Math.min(idx, 6) * 0.08;
    if (step > 0) el.style.setProperty('--rd', `${step}s`);
  });

  if ('IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        revealIO.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => revealIO.observe(el));
    if (wordmark) revealIO.observe(wordmark);
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
    if (wordmark) wordmark.classList.add('is-in');
  }

  /* ==========================================================================
     Faixa: velocidade e direção acompanham a rolagem
     ========================================================================== */

  const ticker = $('.ticker');
  const marqueeAnims = $$('[data-marquee]')
    .map(el => (el.getAnimations ? el.getAnimations()[0] : null))
    .filter(Boolean);

  if (ticker && marqueeAnims.length && !reduceMotion && 'IntersectionObserver' in window) {
    let prevY = window.scrollY;
    let rate = 1;
    let dir = 1;
    let running = false;
    const loop = () => {
      if (!running) return;
      const y = window.scrollY;
      const v = y - prevY;
      prevY = y;
      if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;
      const target = dir * (1 + Math.min(Math.abs(v) * 0.12, 5));
      const next = rate + (target - rate) * 0.07;
      if (Math.abs(next - rate) > 0.002) {
        rate = next;
        marqueeAnims.forEach(a => { a.playbackRate = rate; });
      }
      requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        prevY = window.scrollY;
        requestAnimationFrame(loop);
      } else if (!e.isIntersecting) {
        running = false;
      }
    }).observe(ticker);
  }

  /* ==========================================================================
     Hero: vídeo em tela cheia no fundo, devagar; sobe com a página ao rolar
     ========================================================================== */

  const HERO_VELOCIDADE = 0.8;
  const heroMedia = $('[data-hero-media]');
  if (heroMedia) {
    const video = $('video', heroMedia);
    const slow = () => { video.playbackRate = HERO_VELOCIDADE; };
    video.addEventListener('loadedmetadata', slow);
    video.addEventListener('play', slow);

    if (animate && finePointer) {
      gsap.set(video, { scale: 1.06 });
      const qx = gsap.quickTo(video, 'x', { duration: 1.2, ease: 'power3' });
      const qy = gsap.quickTo(video, 'y', { duration: 1.2, ease: 'power3' });
      window.addEventListener('pointermove', e => {
        if (window.scrollY > window.innerHeight) return;
        qx((e.clientX / window.innerWidth - 0.5) * -24);
        qy((e.clientY / window.innerHeight - 0.5) * -16);
      }, { passive: true });
    }
  }

  /* ==========================================================================
     Antes e depois: a rolagem aplica a edição sobre o material bruto
     Um único vídeo traz as camadas, então elas nunca dessincronizam:
       bruto (já cortado) em cima; edição e faixa sem legenda embaixo.
       Áudio: canal esquerdo = voz do bruto; canal direito = voz + trilha da edição.
     ========================================================================== */

  const BA_LAYOUT = {
    raw: { w: 1280, h: 720 },
    edit: { x: 3, y: 728, w: 634, h: 641 },                       // quadrado da edição dentro do vídeo
    clean: { x: 640, y: 720, w: 508, h: 88, ox: 63, oy: 526 },    // faixa sem legenda e onde ela encaixa no quadrado
    box: { x: 45 / 720, y: 320 / 1280, w: 634 / 720, h: 641 / 1280 }, // quadrado dentro do quadro 9:16
    crops: [{ until: 3.2667, sx: 107, sy: 31 }, { until: Infinity, sx: 651, sy: 41 }], // corte da edição em cada plano
    cropW: 472,
    cropH: 477.2
  };
  // Energia da trilha, 15 valores por segundo (0–z), medida na própria edição.
  const BA_TRILHA = '7gqzyzvzzuurrpnrrnrljggedbbbaehiddbehfceea9656435afkqpoolkiijiijtzqrrsvlboiibdokjklkggkjjintqkgfccaa9aca87656876554gmljcclpj9hh75gqrxxyrrupmmljkjhgilhcitqjfeyhfgedfgfddhoqmgkntnlllnkggegmnmgfiqryvklhekomchgjjgtytvzxwvtqoppqqsspnkkjikjgghhhggginrwyyorsrmhillmjhhihjlkkkljifkjzmjhfipkifhhkgimhllkkiglohgggeefejotzvtrilqzzznjllmmjnhlnrrig';

  const baPin = $('[data-ba-pin]');
  // Sem animação (ou com economia de dados), fica a comparação lado a lado.
  const editaNaRolagem = Boolean(baPin) && animate && canAutoplay;
  root.classList.toggle('ba-static', !editaNaRolagem);
  if (editaNaRolagem) {
    const L = BA_LAYOUT;
    const video = $('video', baPin);
    const stage = $('[data-ba-stage]', baPin);
    const cv = $('[data-ba-canvas]', baPin);
    const g = cv.getContext('2d');
    const frameEl = $('[data-ba-frame]', baPin);
    const tag = $('[data-ba-tag]', baPin);
    const hint = $('[data-ba-hint]', baPin);
    const soundBtn = $('[data-ba-sound]', baPin);
    const stepsEl = $('[data-ba-steps]', baPin);
    const stepEls = $$('.ba-step', baPin);
    const edit = document.createElement('canvas');
    edit.width = L.edit.w;
    edit.height = L.edit.h;
    const eg = edit.getContext('2d');
    const poster = new Image();
    poster.src = VIDEOS['ba-processo'].poster;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = t => t * t * (3 - 2 * t);
    const TRANSICOES = 5;                                        // vertical, quadrado, cor, legenda, trilha
    const inicio = i => 0.05 + i * 0.185;
    const fases = new Array(TRANSICOES).fill(0);

    let u = 0;
    let t = 0;
    let dpr = 1;
    let SW = 0;
    let SH = 0;
    let raf = 0;
    let ac = null;
    let gVoz = null;
    let gMix = null;
    let atual = 0;
    let ultimoQuadro = '';
    let ultimasFases = '';
    let ultimoP = '';

    const fit = (ar, reserva) => {
      const maxW = SW;
      const maxH = SH - reserva;
      const w = Math.min(maxW, maxH * ar);
      return { w, h: w / ar };
    };

    const rounded = (x, y, w, h, r) => {
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, w, h, r);
      else g.rect(x, y, w, h);
    };

    // Modo leve: guarda uma cópia do quadro. Converter o vídeo é a parte cara,
    // então durante a rolagem a cópia se renova poucas vezes por segundo.
    let copia = null;
    let copiaEm = 0;
    let rolouEm = 0;
    const intervalo = () => (performance.now() - rolouEm < 160 ? 180 : 60);
    const quadroAtual = pronto => {
      if (!leve || !pronto) return video;
      if (!copia || copia.width !== video.videoWidth) {
        copia = document.createElement('canvas');
        copia.width = video.videoWidth;
        copia.height = video.videoHeight;
        copiaEm = 0;
      }
      if (performance.now() - copiaEm > intervalo()) {
        copia.getContext('2d', { alpha: false }).drawImage(video, 0, 0);
        copiaEm = performance.now();
      }
      return copia;
    };
    window.addEventListener('scroll', () => { rolouEm = performance.now(); }, { passive: true });

    const draw = () => {
      if (!SW || !SH) return;
      const [vVertical, vQuadro, vCor, vLegenda, vTrilha] = fases;
      const pronto = video.readyState >= 2;
      const kv = (video.videoWidth || L.raw.w) / L.raw.w;            // a versão leve do vídeo é menor
      const fonte = quadroAtual(pronto);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, SW, SH);

      const A = fit(16 / 9, 96);
      const B = fit(9 / 16, 0);
      const fw = lerp(A.w, B.w, vVertical);
      const fh = lerp(A.h, B.h, vVertical);
      const fx = (SW - fw) / 2;
      const fy = (SH - fh) / 2;
      const ix = fx + fw * L.box.x;
      const iy = fy + fh * L.box.y;
      const iw = fw * L.box.w;
      const ih = fh * L.box.h;
      const wx = lerp(fx, ix, vQuadro);
      const wy = lerp(fy, iy, vQuadro);
      const ww = lerp(fw, iw, vQuadro);
      const wh = lerp(fh, ih, vQuadro);

      const crop = L.crops.find(c => t < c.until);
      const cropCx = crop.sx + L.cropW / 2;
      const cropCy = crop.sy + L.cropH / 2;
      const s0 = L.raw.w / A.w;
      const s1 = L.raw.h / B.h;
      const s2 = L.cropW / (B.w * L.box.w);
      const escala = Math.min(vQuadro > 0 ? lerp(s1, s2, vQuadro) : lerp(s0, s1, vVertical), L.raw.w / ww, L.raw.h / wh);
      const cx = lerp(L.raw.w / 2, cropCx, vVertical);
      const cy = lerp(L.raw.h / 2, cropCy, vQuadro);
      const sw = ww * escala;
      const sh = wh * escala;
      const sx = clamp(cx - sw / 2, 0, L.raw.w - sw);
      const sy = clamp(cy - sh / 2, 0, L.raw.h - sh);

      // Quadro preto (como na entrega) e a imagem dentro da janela.
      const rFrame = 14;
      const rJanela = lerp(rFrame, ww * 0.045, vQuadro);
      rounded(fx, fy, fw, fh, rFrame);
      g.fillStyle = '#000';
      g.fill();
      g.save();
      rounded(wx, wy, ww, wh, rJanela);
      g.clip();
      if (pronto) {
        // Com a cor aplicada por inteiro, o bruto fica todo coberto: não precisa ser desenhado.
        if (vCor < 1) g.drawImage(fonte, sx * kv, sy * kv, sw * kv, sh * kv, wx, wy, ww, wh);
      } else if (poster.complete && poster.naturalWidth) {
        const k = poster.naturalWidth / L.raw.w;
        g.drawImage(poster, sx * k, sy * k, sw * k, sh * k, wx, wy, ww, wh);
      }
      if (pronto && vCor > 0) {
        g.globalAlpha = vCor;
        if (vLegenda < 1) {
          eg.globalAlpha = 1;
          eg.drawImage(fonte, L.edit.x * kv, L.edit.y * kv, L.edit.w * kv, L.edit.h * kv, 0, 0, L.edit.w, L.edit.h);
          eg.globalAlpha = 1 - vLegenda;
          eg.drawImage(fonte, L.clean.x * kv, L.clean.y * kv, L.clean.w * kv, L.clean.h * kv, L.clean.ox, L.clean.oy, L.clean.w, L.clean.h);
          g.drawImage(edit, wx, wy, ww, wh);
        } else {
          g.drawImage(fonte, L.edit.x * kv, L.edit.y * kv, L.edit.w * kv, L.edit.h * kv, wx, wy, ww, wh);
        }
        g.globalAlpha = 1;
      }
      g.restore();

      // Trilha: barras com a energia real da música, na faixa preta abaixo do quadrado.
      if (vTrilha > 0) {
        const faixaY = iy + ih;
        const faixaH = fy + fh - faixaY;
        const n = 31;
        const larg = iw * 0.72;
        const passo = larg / n;
        const meio = faixaY + faixaH * 0.42;
        g.fillStyle = `rgba(224,44,24,${0.95 * vTrilha})`;
        for (let i = 0; i < n; i++) {
          const pos = Math.floor(t * 15) + i - (n >> 1);
          const ch = BA_TRILHA[((pos % BA_TRILHA.length) + BA_TRILHA.length) % BA_TRILHA.length];
          const val = parseInt(ch, 36) / 35;
          const janela = 1 - Math.abs(i - n / 2) / (n / 2) * 0.55;
          const alt = Math.max(2, val * janela * faixaH * 0.5 * vTrilha);
          rounded(ix + (iw - larg) / 2 + i * passo, meio - alt / 2, Math.max(1.5, passo * 0.5), alt, 2);
          g.fill();
        }
      }

      // Peças de interface que acompanham o quadro.
      const quadro = `${fw.toFixed(1)}|${fh.toFixed(1)}|${vVertical}|${u < 0.04 ? u.toFixed(3) : 1}`;
      if (quadro === ultimoQuadro) return;
      ultimoQuadro = quadro;
      frameEl.style.width = `${fw}px`;
      frameEl.style.height = `${fh}px`;
      frameEl.style.transform = `translate(${fx}px, ${fy}px)`;
      frameEl.style.opacity = String(vVertical);
      tag.style.transform = `translate(${fx + 12}px, ${fy + 12}px)`;
      hint.style.opacity = String(1 - clamp(u / 0.04, 0, 1));
    };

    const ativaEtapa = () => {
      const n = fases.reduce((s, v) => s + (v >= 0.5 ? 1 : 0), 0);
      const p = clamp(u / (inicio(TRANSICOES - 1) + 0.12), 0, 1).toFixed(2);
      if (p !== ultimoP) { ultimoP = p; stepsEl.style.setProperty('--p', p); }
      if (gVoz) {
        const now = ac.currentTime;
        gVoz.gain.setTargetAtTime(1 - fases[4], now, 0.08);
        gMix.gain.setTargetAtTime(fases[4], now, 0.08);
      }
      soundBtn.classList.toggle('is-nudge', fases[4] > 0.3 && video.muted);
      if (n === atual) return;
      atual = n;
      stepEls.forEach((el, i) => {
        el.classList.toggle('is-on', i <= n);
        el.classList.toggle('is-cur', i === n);
      });
      tag.textContent = n === 0 ? 'Antes' : n === TRANSICOES ? 'Depois' : 'Editando';
      tag.classList.toggle('ba-tag--on', n === TRANSICOES);
    };

    const paint = () => {
      raf = 0;
      for (let i = 0; i < TRANSICOES; i++) fases[i] = smooth(clamp((u - inicio(i)) / 0.12, 0, 1));
      // Só redesenha quando há quadro novo do vídeo ou quando a etapa mudou.
      const chave = `${fases.join()}|${u < 0.04 ? u : 1}`;
      if (sujo || chave !== ultimasFases) draw();
      sujo = false;
      ultimasFases = chave;
      ativaEtapa();
    };
    let sujo = true;
    const agenda = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const queue = () => { sujo = true; agenda(); };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, leve ? 1 : 2);
      const r = stage.getBoundingClientRect();
      SW = r.width;
      SH = r.height;
      cv.width = Math.round(SW * dpr);
      cv.height = Math.round(SH * dpr);
      queue();
    };
    new ResizeObserver(resize).observe(stage);
    window.addEventListener('ph:leve', resize);

    // Cada quadro novo do vídeo redesenha; sem suporte a isso, um laço simples enquanto toca.
    if ('requestVideoFrameCallback' in video) {
      const onFrame = (_, meta) => {
        t = meta.mediaTime;
        if (!leve || performance.now() - copiaEm > intervalo()) queue();
        video.requestVideoFrameCallback(onFrame);
      };
      video.requestVideoFrameCallback(onFrame);
    } else {
      const loop = () => {
        if (!video.paused) { t = video.currentTime; queue(); }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    video.addEventListener('loadeddata', queue);
    poster.addEventListener('load', queue);

    // Começa a baixar uma tela antes de a seção aparecer.
    if ('IntersectionObserver' in window) {
      const warm = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        loadPreview(video);
        video.preload = 'auto';
        warm.disconnect();
      }, { rootMargin: '100% 0px' });
      warm.observe(baPin);
    }

    // A edição só anda para frente e acontece uma vez por visita: recarregar a página começa de novo.
    const trilho = baPin.parentElement;
    const baScroll = ScrollTrigger.create({
      trigger: trilho,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => {
        if (saltando || self.progress <= u) return;
        u = self.progress;
        agenda();
      }
    });

    // Depois de vista, a seção encolhe para uma tela normal, com o vídeo já editado.
    let parado;
    const encerra = () => {
      const caixa = trilho.getBoundingClientRect();
      if (u < 0.93 || (caixa.bottom > window.innerHeight + 2 && caixa.top < 0)) return;
      window.removeEventListener('scroll', aoRolar);
      baScroll.kill();
      u = 1;
      queue();
      const antes = baPin.getBoundingClientRect().top;
      root.classList.add('ba-feito');
      const y = window.scrollY + baPin.getBoundingClientRect().top - antes;
      if (lenis) {
        // Mantém o embalo da roda do mouse ao trocar a altura da página.
        const embalo = lenis.targetScroll - lenis.animatedScroll;
        lenis.resize();
        lenis.scrollTo(y, { immediate: true, force: true });
        if (Math.abs(embalo) > 2) lenis.scrollTo(y + embalo, { lerp: 0.09 });
      } else window.scrollTo({ top: y, behavior: 'instant' });
      lastY = y;
      refreshLayout(400);
    };
    // No toque, só com a rolagem parada, para não cortar o impulso do dedo.
    const aoRolar = () => {
      clearTimeout(parado);
      if (finePointer && trilho.getBoundingClientRect().bottom < window.innerHeight * 0.4) encerra();
      else parado = setTimeout(encerra, 160);
    };
    window.addEventListener('scroll', aoRolar, { passive: true });

    // O navegador só libera áudio depois de um clique, por isso o botão.
    const syncSound = () => {
      const on = !video.muted;
      soundBtn.classList.toggle('is-on', on);
      soundBtn.setAttribute('aria-pressed', String(on));
      $('use', soundBtn).setAttribute('href', on ? '#i-vol' : '#i-mute');
      $('span', soundBtn).textContent = on ? 'Som ligado' : 'Ativar som';
      ativaEtapa();
    };
    soundBtn.addEventListener('click', () => {
      if (video.muted) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!ac && AC) {
          ac = new AC();
          const src = ac.createMediaElementSource(video);
          const split = ac.createChannelSplitter(2);
          gVoz = ac.createGain();
          gMix = ac.createGain();
          src.connect(split);
          split.connect(gVoz, 0);
          split.connect(gMix, 1);
          gVoz.connect(ac.destination);
          gMix.connect(ac.destination);
          gVoz.gain.value = 1 - fases[4];
          gMix.gain.value = fases[4];
        }
        if (ac) ac.resume();
        video.muted = false;
        safePlay(video);
      } else {
        video.muted = true;
      }
      syncSound();
    });
  }

  /* ==========================================================================
     Sobre: a palavra sobe por trás do Pedro durante a rolagem
     ========================================================================== */

  const retrato = $('[data-retrato]');
  if (retrato && animate) {
    const st = { trigger: retrato, start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo($('.cena-palavra', retrato), { yPercent: 26 }, { yPercent: -6, ease: 'none', scrollTrigger: st });
  }

  /* ==========================================================================
     Manifesto: acende palavra por palavra
     ========================================================================== */

  const statement = $('[data-words]');
  if (statement) {
    const highlight = new Set(['cortar', 'segundo', 'mensagem']);
    const words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words
      .map(w => `<span class="w${highlight.has(w.replace(/[^\p{L}]/gu, '')) ? ' hl' : ''}">${esc(w)}</span>`)
      .join(' ');
    const spans = $$('.w', statement);
    if (animate) {
      ScrollTrigger.create({
        trigger: statement,
        start: 'top 80%',
        end: 'bottom 45%',
        scrub: true,
        onUpdate: self => {
          const n = Math.round(self.progress * spans.length);
          spans.forEach((s, i) => s.classList.toggle('on', i < n));
        }
      });
    } else {
      spans.forEach(s => s.classList.add('on'));
    }
  }

  /* ==========================================================================
     Serviços: prévia em vídeo que segue o mouse
     ========================================================================== */

  const svcItems = $$('.svc');
  const svcFloat = $('[data-svc-float]');
  const svcList = $('[data-svc-list]');
  if (svcFloat && svcList && finePointer && canAutoplay) {
    const fv = $('video', svcFloat);
    fv.muted = true;
    let tx = 0;
    let ty = 0;
    let fx = 0;
    let fy = 0;
    let on = false;
    let raf = 0;
    const loop = () => {
      fx += (tx - fx) * 0.14;
      fy += (ty - fy) * 0.14;
      svcFloat.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
      raf = on || Math.abs(tx - fx) + Math.abs(ty - fy) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    svcList.addEventListener('pointermove', e => {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    // Ao rolar com o mouse parado, a linha sai de baixo do cursor: esconde a prévia.
    window.addEventListener('scroll', () => {
      if (!on) return;
      const under = document.elementFromPoint(tx, ty);
      if (!under || !under.closest('.svc[data-svc-preview]')) {
        on = false;
        svcFloat.classList.remove('is-on');
        fv.pause();
      }
    }, { passive: true });
    svcItems.forEach(li => {
      const id = li.dataset.svcPreview;
      li.addEventListener('pointerenter', e => {
        const v = id && VIDEOS[id];
        if (!v) return;
        if (!on) { fx = tx = e.clientX; fy = ty = e.clientY; }
        if (fv.dataset.id !== id) { fv.dataset.id = id; fv.src = v.preview || v.url; }
        svcFloat.classList.toggle('is-h', v.formato === 'horizontal');
        svcFloat.classList.add('is-on');
        on = true;
        safePlay(fv);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      li.addEventListener('pointerleave', () => {
        on = false;
        svcFloat.classList.remove('is-on');
        fv.pause();
      });
    });
  }

  /* ==========================================================================
     Processo: linha dourada acompanha a rolagem
     ========================================================================== */

  const stepsEl = $('[data-steps]');
  const stepsFill = $('[data-steps-fill]');
  const steps = $$('.step');
  if (stepsEl && stepsFill) {
    if (animate) {
      ScrollTrigger.create({
        trigger: stepsEl,
        start: 'top 75%',
        end: 'bottom 55%',
        scrub: 0.4,
        onUpdate: self => {
          const p = self.progress;
          stepsFill.style.setProperty('--p', p.toFixed(4));
          steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / steps.length + 0.02));
        }
      });
    } else {
      stepsFill.style.setProperty('--p', '1');
      steps.forEach(s => s.classList.add('is-on'));
    }
  }

  /* ==========================================================================
     FAQ
     ========================================================================== */

  $$('.qa').forEach(qa => {
    const btn = $('.qa-q', qa);
    btn.addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      $$('.qa.is-open').forEach(o => {
        if (o === qa) return;
        o.classList.remove('is-open');
        $('.qa-q', o).setAttribute('aria-expanded', 'false');
        $('.qa-a', o).hidden = true;
      });
      qa.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      $('.qa-a', qa).hidden = !open;
      refreshLayout();
    });
  });

  /* ==========================================================================
     Briefing rápido → mensagem pronta no WhatsApp
     ========================================================================== */

  const brief = $('[data-brief]');
  const briefSend = $('[data-brief-send]');
  if (brief && briefSend) {
    const read = () => {
      const fd = new FormData(brief);
      return {
        tipo: fd.get('tipo') || '',
        volume: fd.get('volume') || '',
        prazo: fd.get('prazo') || '',
        nota: String(fd.get('nota') || '').trim()
      };
    };
    const build = () => {
      const b = read();
      const lines = ['Olá, Pedro! Vi seu portfólio e quero um orçamento.'];
      if (b.tipo || b.volume || b.prazo || b.nota) lines.push('');
      if (b.tipo) lines.push(`• Tipo: ${b.tipo}`);
      if (b.volume) lines.push(`• Quantidade: ${b.volume}`);
      if (b.prazo) lines.push(`• Prazo: ${b.prazo}`);
      if (b.nota) lines.push(`• Detalhes: ${b.nota}`);
      briefSend.href = waLink(lines.join('\n'));
      // O botão enche conforme a pessoa responde, e cada número vira um check.
      const feitos = [b.tipo, b.volume, b.prazo].map(Boolean);
      $$('fieldset', brief).forEach((f, i) => f.classList.toggle('is-ok', feitos[i]));
      briefSend.style.setProperty('--p', feitos.filter(Boolean).length / 3);
    };
    brief.addEventListener('change', build);
    brief.addEventListener('input', build);
    brief.addEventListener('submit', e => e.preventDefault());
    const briefTexto = $('[data-brief-texto]', briefSend);
    const textoPadrao = briefTexto.textContent;
    let voltaTexto;
    briefSend.addEventListener('click', () => {
      const b = read();
      clearTimeout(voltaTexto);
      briefTexto.textContent = 'Abrindo o WhatsApp…';
      voltaTexto = setTimeout(() => { briefTexto.textContent = textoPadrao; }, 2600);
      track('brief_send', { metadata: { tipo: b.tipo, volume: b.volume, prazo: b.prazo } });
    });
    // "Pedir orçamento" em um serviço já deixa o tipo marcado no briefing.
    $$('[data-pedir]').forEach(a => a.addEventListener('click', () => {
      const op = $$('input[name="tipo"]', brief).find(i => i.value === a.dataset.pedir);
      if (op) { op.checked = true; build(); }
    }));
    build();
  }

  /* ---------- Copiar e-mail ---------- */

  const toastEl = $('[data-toast]');
  let toastTimer;
  const toast = msg => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  };

  $$('[data-copy]').forEach(btn => {
    let resetCopy;
    const check = document.createElementNS('http://www.w3.org/2000/svg','svg');
    check.setAttribute('class','i copy-check');
    check.setAttribute('viewBox','0 0 20 20');
    check.setAttribute('aria-hidden','true');
    check.innerHTML='<path d="M2 10l5 5L18 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    btn.prepend(check);
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (__) {}
        ta.remove();
      }
      toast(ok ? 'E-mail copiado ✓' : text);
      const label = $('span', btn);
      if (ok && label) {
        clearTimeout(resetCopy);
        btn.classList.add('copied');
        label.textContent = 'Copiado';
        resetCopy = setTimeout(() => { btn.classList.remove('copied'); label.textContent = 'Copiar'; }, 2000);
      }
      if (ok) track('email_copy');
    });
  });

  /* ==========================================================================
     Botões magnéticos (só mouse)
     ========================================================================== */

  if (finePointer && !reduceMotion) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ==========================================================================
     Brilho vermelho sob o cursor em botões e caixas clicáveis (só mouse)
     ========================================================================== */

  if (finePointer && !reduceMotion) {
    const GLOW = '.btn, .hero-watch, .ba-sound, .card-media, .card-cta, .ba-media, .portrait, .svc, .qa-q, .direct-line, .copy-btn, .chips label, .dock, .to-top';
    let alvo = null;
    let px = 0;
    let py = 0;
    let glowRaf = 0;
    const pinta = () => {
      glowRaf = 0;
      if (!alvo) return;
      const r = alvo.getBoundingClientRect();
      alvo.style.setProperty('--mx', `${(px - r.left).toFixed(0)}px`);
      alvo.style.setProperty('--my', `${(py - r.top).toFixed(0)}px`);
    };
    const define = el => {
      if (el === alvo) return;
      if (alvo) alvo.classList.remove('glow-on');
      alvo = el;
      if (!el) return;
      if (!el.querySelector(':scope > .glow')) {
        const i = document.createElement('i');
        i.className = 'glow';
        i.setAttribute('aria-hidden', 'true');
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
        el.appendChild(i);
      }
      el.classList.add('glow-on');
    };
    document.addEventListener('pointermove', e => {
      define(e.target.closest ? e.target.closest(GLOW) : null);
      px = e.clientX;
      py = e.clientY;
      if (alvo && !glowRaf) glowRaf = requestAnimationFrame(pinta);
    }, { passive: true });
    window.addEventListener('scroll', () => {
      if (!alvo) return;
      const sob = document.elementFromPoint(px, py);
      define(sob && sob.closest ? sob.closest(GLOW) : null);
      if (alvo && !glowRaf) glowRaf = requestAnimationFrame(pinta);
    }, { passive: true });
    root.addEventListener('pointerleave', () => define(null));
    window.addEventListener('blur', () => define(null));
  }

  /* ==========================================================================
     Player
     ========================================================================== */

  const dlg = $('[data-player]');
  if (dlg) {
    const pv = $('[data-pl-video]', dlg);
    const stage = $('[data-pl-stage]', dlg);
    const kicker = $('[data-pl-kicker]', dlg);
    const titleEl = $('[data-pl-title]', dlg);
    const countEl = $('[data-pl-count]', dlg);
    const descEl = $('[data-pl-desc]', dlg);
    const ctaEl = $('[data-pl-cta]', dlg);
    const big = $('[data-pl-big]', dlg);
    const loading = $('[data-pl-loading]', dlg);
    const errEl = $('[data-pl-error]', dlg);
    const controls = $('[data-pl-controls]', dlg);
    const prog = $('[data-pl-progress]', dlg);
    const timeEl = $('[data-pl-time]', dlg);
    const playBtn = $('[data-pl-play]', dlg);
    const muteBtn = $('[data-pl-mute]', dlg);
    const fullBtn = $('[data-pl-full]', dlg);
    const prevBtn = $('[data-pl-prev]', dlg);
    const nextBtn = $('[data-pl-next]', dlg);
    const closeBtn = $('[data-pl-close]', dlg);
    const ids = PROJETOS.map(p => p.id);
    let currentId = null;
    let idleTimer;

    const fmt = s => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${pad(s % 60)}` : '0:00');
    const setIcon = (btn, icon, label) => {
      $('use', btn).setAttribute('href', `#${icon}`);
      btn.setAttribute('aria-label', label);
    };

    const wake = () => {
      controls.classList.remove('is-idle');
      clearTimeout(idleTimer);
      if (!pv.paused) idleTimer = setTimeout(() => controls.classList.add('is-idle'), 2400);
    };
    const syncPlay = () => {
      setIcon(playBtn, pv.paused ? 'i-play' : 'i-pause', pv.paused ? 'Reproduzir' : 'Pausar');
      big.hidden = !pv.paused || !errEl.hidden;
      wake();
    };
    const syncMute = () => setIcon(muteBtn, pv.muted ? 'i-mute' : 'i-vol', pv.muted ? 'Ativar som' : 'Silenciar');
    const syncTime = () => {
      const d = pv.duration || 0;
      const c = pv.currentTime || 0;
      timeEl.textContent = `${fmt(c)} / ${fmt(d)}`;
      const r = d ? c / d : 0;
      prog.value = String(Math.round(r * 1000));
      prog.style.setProperty('--p', `${(r * 100).toFixed(2)}%`);
    };

    const load = id => {
      const v = VIDEOS[id];
      if (!v) return;
      currentId = id;
      const idx = ids.indexOf(id);
      dlg.classList.toggle('is-h', v.formato === 'horizontal');
      kicker.textContent = v.categoria;
      titleEl.textContent = v.titulo;
      countEl.textContent = idx >= 0 ? `${pad(idx + 1)} / ${pad(ids.length)}` : '';
      prevBtn.hidden = idx < 0;
      nextBtn.hidden = idx < 0;
      descEl.textContent = v.resumo || '';
      ctaEl.href = waLink(
        id === APRESENTACAO.id
          ? 'Olá, Pedro! Assisti sua apresentação e quero conversar sobre um projeto.'
          : `Olá, Pedro! Vi o projeto "${v.titulo}" (${v.categoria}) no seu portfólio e quero um vídeo nesse estilo.`
      );
      errEl.hidden = true;
      big.hidden = true;
      loading.classList.add('is-on');
      if (v.poster) pv.poster = v.poster; else pv.removeAttribute('poster');
      pv.src = v.url;
      pv.muted = false;
      syncMute();
      syncTime();
      const attempt = pv.play();
      if (attempt && attempt.catch) attempt.catch(() => { loading.classList.remove('is-on'); big.hidden = false; });
    };

    const open = id => {
      if (!VIDEOS[id]) return;
      if (!dlg.open) {
        try { dlg.showModal(); } catch (_) { dlg.setAttribute('open', ''); }
        playerOpen = true;
        document.body.classList.add('player-open');
        if (lenis) lenis.stop();
        suspendPreviews(true);
      }
      load(id);
    };

    const close = () => {
      pv.pause();
      pv.removeAttribute('src');
      pv.load();
      loading.classList.remove('is-on');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (dlg.open) dlg.close();
    };

    dlg.addEventListener('close', () => {
      playerOpen = false;
      currentId = null;
      document.body.classList.remove('player-open');
      if (lenis && !menuOpen) lenis.start();
      suspendPreviews(document.hidden);
    });

    const step = dir => {
      const idx = ids.indexOf(currentId);
      if (idx < 0) return;
      const nextId = ids[(idx + dir + ids.length) % ids.length];
      load(nextId);
      track('project_open', { project_name: VIDEOS[nextId].titulo });
    };
    const toggle = () => { if (pv.paused) safePlay(pv); else pv.pause(); };
    const toggleMute = () => { pv.muted = !pv.muted; syncMute(); };
    const toggleFull = () => {
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      if (stage.requestFullscreen) {
        stage.requestFullscreen()
          .then(() => {
            try { screen.orientation.lock(dlg.classList.contains('is-h') ? 'landscape' : 'portrait').catch(() => {}); } catch (_) {}
          })
          .catch(() => { if (pv.webkitEnterFullscreen) pv.webkitEnterFullscreen(); });
      } else if (pv.webkitEnterFullscreen) {
        pv.webkitEnterFullscreen();
      }
    };

    document.addEventListener('click', e => {
      const t = e.target.closest('[data-open-video]');
      if (!t) return;
      e.preventDefault();
      open(t.dataset.openVideo);
    });

    closeBtn.addEventListener('click', close);
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('pl-body')) close(); });
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    playBtn.addEventListener('click', toggle);
    big.addEventListener('click', toggle);
    pv.addEventListener('click', toggle);
    muteBtn.addEventListener('click', toggleMute);
    fullBtn.addEventListener('click', toggleFull);
    prog.addEventListener('input', () => {
      if (pv.duration) pv.currentTime = (Number(prog.value) / 1000) * pv.duration;
      syncTime();
    });

    // Balão do tempo: segue o dedo ou o mouse na barra e inclina com a velocidade.
    const balao = $('[data-pl-balao]', dlg);
    let bx = 0;
    let bSolta;
    const moveBalao = e => {
      const r = prog.getBoundingClientRect();
      if (!pv.duration || !r.width) return;
      const x = Math.min(r.width, Math.max(0, e.clientX - r.left));
      const giro = Math.max(-16, Math.min(16, (x - bx) * 0.9));
      bx = x;
      balao.textContent = fmt(x / r.width * pv.duration);
      balao.style.translate = `${(x + prog.offsetLeft).toFixed(1)}px 0`;
      balao.style.rotate = `${giro.toFixed(1)}deg`;
      balao.classList.add('is-on');
      clearTimeout(bSolta);
      bSolta = setTimeout(() => { balao.style.rotate = '0deg'; }, 70);
    };
    prog.addEventListener('pointerenter', e => { bx = e.clientX - prog.getBoundingClientRect().left; });
    prog.addEventListener('pointermove', moveBalao);
    prog.addEventListener('pointerdown', moveBalao);
    ['pointerleave', 'pointercancel'].forEach(t => prog.addEventListener(t, () => balao.classList.remove('is-on')));

    pv.addEventListener('play', syncPlay);
    pv.addEventListener('pause', syncPlay);
    pv.addEventListener('ended', syncPlay);
    pv.addEventListener('timeupdate', syncTime);
    pv.addEventListener('loadedmetadata', syncTime);
    pv.addEventListener('durationchange', syncTime);
    pv.addEventListener('waiting', () => loading.classList.add('is-on'));
    pv.addEventListener('playing', () => loading.classList.remove('is-on'));
    pv.addEventListener('canplay', () => loading.classList.remove('is-on'));
    pv.addEventListener('error', () => {
      if (!pv.getAttribute('src')) return;
      loading.classList.remove('is-on');
      errEl.hidden = false;
      big.hidden = true;
    });

    stage.addEventListener('pointermove', wake);
    stage.addEventListener('pointerdown', wake);

    dlg.addEventListener('keydown', e => {
      const onRange = e.target.closest && e.target.closest('input[type="range"]');
      if (e.key === ' ' || e.key === 'k') {
        if (e.target.closest && e.target.closest('button, a')) return;
        e.preventDefault();
        toggle();
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !onRange) {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      } else if (e.key === 'm') {
        toggleMute();
      } else if (e.key === 'f') {
        toggleFull();
      }
    });

    // Deslizar para trocar de vídeo; deslizar para baixo fecha.
    let sx = 0;
    let sy = 0;
    let st = 0;
    let swipeOk = false;
    stage.addEventListener('touchstart', e => {
      const t = e.touches[0];
      swipeOk = !(e.target.closest && e.target.closest('.pl-controls'));
      sx = t.clientX;
      sy = t.clientY;
      st = Date.now();
    }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (!swipeOk || Date.now() - st > 700) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
      else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.4) close();
    }, { passive: true });
  }

  /* ==========================================================================
     Capas: brilho enquanto a imagem carrega, depois ela aparece
     ========================================================================== */

  $$('.case-poster').forEach(capa => {
    const img = $('img', capa);
    if (!img || img.complete) return;
    capa.classList.add('carregando');
    const pronta = () => capa.classList.remove('carregando');
    img.addEventListener('load', pronta, { once: true });
    img.addEventListener('error', pronta, { once: true });
  });

  /* ==========================================================================
     Ajustes finais
     ========================================================================== */

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitWordmark, 150);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { fitWordmark(); refreshLayout(50); });
  }

  fitWordmark();
  onScroll();
  window.__psBooted = true;
})();

