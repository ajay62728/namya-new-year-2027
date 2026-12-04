(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Subtle star field behind the page
  const canvas = $('#starfield');
  const ctx = canvas?.getContext('2d');
  let stars = [], w = 0, h = 0, ratio = 1, raf = 0;
  function resizeStars() {
    if (!canvas || !ctx) return;
    w = window.innerWidth; h = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const amount = Math.min(110, Math.max(30, Math.floor(w * h / 10000)));
    stars = Array.from({ length: amount }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.15 + .2, a: Math.random() * .32 + .08,
      p: Math.random() * Math.PI * 2, s: Math.random() * .007 + .001
    }));
  }
  function drawStars() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    stars.forEach(star => {
      if (!reducedMotion) star.p += star.s;
      const alpha = star.a * (reducedMotion ? 1 : .7 + .3 * Math.sin(star.p));
      ctx.fillStyle = 'rgba(224, 193, 157, ' + alpha + ')';
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();
    });
    if (!reducedMotion) raf = requestAnimationFrame(drawStars);
  }
  resizeStars(); drawStars();
  window.addEventListener('resize', resizeStars, { passive: true });
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));

  // Navigation
  const menuToggle = $('#menuToggle');
  const mobileNav = $('#mobileNav');
  function closeMenu() {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
    mobileNav?.classList.remove('is-open');
  }
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav?.classList.toggle('is-open', open);
  });
  $$('#mobileNav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  // Countdown to midnight at the beginning of 2027
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  function updateCountdown() {
    const left = Math.max(0, target - Date.now());
    const values = [
      Math.floor(left / 86400000),
      Math.floor(left % 86400000 / 3600000),
      Math.floor(left % 3600000 / 60000),
      Math.floor(left % 60000 / 1000)
    ];
    ['days', 'hours', 'minutes', 'seconds'].forEach((id, index) => {
      const el = $('#' + id);
      if (el) el.textContent = String(values[index]).padStart(2, '0');
    });
    if (left === 0) {
      const label = $('.countdown-wrap>.micro');
      if (label) label.textContent = 'HELLO, 2027';
    }
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Botanical bouquet: the blossom heads fan out, while all five stems meet inside the vase.
  const flowerPalette = {
    rose: { light: '#e1a8b8', mid: '#b86d87', deep: '#75445a', centre: '#dfbd86' },
    lily: { light: '#f0dfd4', mid: '#c4a9a5', deep: '#8b7375', centre: '#d8b47b' },
    tulip: { light: '#e6aabd', mid: '#b86f88', deep: '#754356', centre: '#e4c18a' }
  };
  const selected = [];

  function flowerHead(name, x, suffix) {
    const p = flowerPalette[name];
    const g = 'petal-' + suffix;
    if (name === 'rose') {
      return `
        <defs>
          <radialGradient id="${g}" cx="34%" cy="24%" r="78%">
            <stop offset="0" stop-color="#efc4cf"/><stop offset=".48" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
          </radialGradient>
          <radialGradient id="rose-core-${suffix}"><stop stop-color="#f2d6a7"/><stop offset=".72" stop-color="#d9ad80"/><stop offset="1" stop-color="#a97563"/></radialGradient>
        </defs>
        <g transform="translate(${x} 58)" filter="drop-shadow(0 4px 5px rgba(31,18,22,.34))">
          <g fill="url(#${g})" stroke="#e8b8c5" stroke-width="1.7">
            <ellipse cx="0" cy="-30" rx="17" ry="31"/>
            <ellipse cx="0" cy="-30" rx="17" ry="31" transform="rotate(60)"/>
            <ellipse cx="0" cy="-30" rx="17" ry="31" transform="rotate(120)"/>
            <ellipse cx="0" cy="-30" rx="17" ry="31" transform="rotate(180)"/>
            <ellipse cx="0" cy="-30" rx="17" ry="31" transform="rotate(240)"/>
            <ellipse cx="0" cy="-30" rx="17" ry="31" transform="rotate(300)"/>
          </g>
          <g fill="#bd7890" stroke="#e6b2c1" stroke-width="1.1">
            <ellipse cx="0" cy="-13" rx="11" ry="20" transform="rotate(30)"/>
            <ellipse cx="0" cy="-13" rx="11" ry="20" transform="rotate(150)"/>
            <ellipse cx="0" cy="-13" rx="11" ry="20" transform="rotate(270)"/>
          </g>
          <circle r="13" fill="url(#rose-core-${suffix})"/>
          <path d="M-5 2c-8-8 0-15 6-9 7-7 14 4 4 9 8 5 0 13-7 8" fill="none" stroke="#a96d7c" stroke-width="2.3" stroke-linecap="round"/>
        </g>`;
    }
    if (name === 'lily') {
      return `
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2=".85" y2="1">
            <stop offset="0" stop-color="#fff0e5"/><stop offset=".48" stop-color="#d7b9b3"/><stop offset="1" stop-color="#92767b"/>
          </linearGradient>
        </defs>
        <g transform="translate(${x} 58)" filter="drop-shadow(0 4px 5px rgba(30,22,21,.32))">
          <g fill="url(#${g})" stroke="#f0d8ce" stroke-width="1.55" stroke-linejoin="round">
            <path d="M0 13C-14-4-17-37 0-58 17-37 14-4 0 13Z"/>
            <path d="M0 13C-22 5-43-17-36-39-14-36 0-12 0 13Z" transform="rotate(60)"/>
            <path d="M0 13C-22 5-43-17-36-39-14-36 0-12 0 13Z" transform="rotate(120)"/>
            <path d="M0 13C-14-4-17-37 0-58 17-37 14-4 0 13Z" transform="rotate(180)"/>
            <path d="M0 13C-22 5-43-17-36-39-14-36 0-12 0 13Z" transform="rotate(240)"/>
            <path d="M0 13C-22 5-43-17-36-39-14-36 0 13Z" transform="rotate(300)"/>
          </g>
          <g stroke="#c69d68" stroke-width="1.6" stroke-linecap="round">
            <path d="M0 4 0-17M0 4 13-11M0 4-13-11M0 4 17 0M0 4-17 0"/>
            <circle cy="5" r="4.7" fill="#e5c28a" stroke="none"/>
          </g>
        </g>`;
    }
    return `
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f0c8d2"/><stop offset=".55" stop-color="#bc7891"/><stop offset="1" stop-color="#7d4c63"/>
      </linearGradient></defs>
      <g transform="translate(${x} 61)" filter="drop-shadow(0 4px 5px rgba(30,18,24,.34))">
        <path d="M0 27C-30 5-31-29-18-53-8-39-3-32 0-30 4-32 10-42 19-53 33-27 31 5 0 27Z" fill="url(#${g})" stroke="#efc6cf" stroke-width="2"/>
        <path d="M0 24C-12 2-9-24 0-39 10-22 11 2 0 24Z" fill="#d998ac" opacity=".72"/>
        <path d="M0 26V-30" stroke="#f6dce0" stroke-width="1.8"/>
        <path d="M-18-53C-7-37-4-31 0-30 4-31 10-42 19-53" fill="none" stroke="#f5d9df" stroke-width="1.2"/>
      </g>`;
  }
  function svgForFlower(name, index, count) {
    const positions = {
      1: [180], 2: [118, 242], 3: [78, 180, 282],
      4: [52, 136, 224, 308], 5: [38, 110, 180, 250, 322]
    };
    const x = (positions[count] || positions[5])[index];
    const curve = x - 180;
    const p = flowerPalette[name];
    const leafX = 180 + curve * .34;
    const path = `M180 276 C${180 + curve * .12} 221 ${180 + curve * .72} 151 ${x} 83`;
    return `<svg viewBox="0 0 360 285" role="img" aria-label="${name}">
      <defs><linearGradient id="stem-${index}" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#536c59"/><stop offset=".5" stop-color="#a2ad87"/><stop offset="1" stop-color="#506852"/></linearGradient></defs>
      <path d="${path}" fill="none" stroke="url(#stem-${index})" stroke-width="3.1" stroke-linecap="round"/>
      <path d="M${leafX} 204 C${leafX-29} 184 ${leafX-42} 164 ${leafX-27} 151 C${leafX-8} 153 ${leafX+2} 174 ${leafX} 204Z" fill="#778d76" stroke="#a3ad8d" stroke-width="1"/>
      <path d="M${leafX+3} 185 C${leafX+5} 161 ${leafX+22} 143 ${leafX+39} 148 C${leafX+43} 169 ${leafX+25} 184 ${leafX+3} 185Z" fill="#82977e" stroke="#a3ad8d" stroke-width="1"/>
      ${flowerHead(name, x, index)}
    </svg>`;
  }

  function renderBouquet() {
    const stems = $('#bouquetStems');
    if (!stems) return;
    stems.innerHTML = '';
    selected.forEach((name, index) => {
      const stem = document.createElement('div');
      stem.className = 'bouquet-stem';
      stem.style.setProperty('--stem-index', index);
      stem.innerHTML = svgForFlower(name, index, selected.length);
      stems.appendChild(stem);
    });
    $('#canvasEmpty')?.classList.toggle('is-hidden', selected.length > 0);
    const count = $('#flowerCount');
    if (count) count.textContent = String(selected.length).padStart(2, '0') + ' / 05 BLOOMS';
    $$('.flower-option').forEach(button => {
      const amount = selected.filter(name => name === button.dataset.flower).length;
      button.classList.toggle('is-selected', amount > 0);
      button.setAttribute('aria-pressed', String(amount > 0));
      button.disabled = selected.length >= 5;
      const action = $('.option-action', button);
      if (action) action.textContent = selected.length >= 5 ? 'VASE IS FULL' : amount ? 'ADD ANOTHER · ' + amount : 'ADD +';
    });
    const foot = $('#pickerFoot');
    if (foot) {
      const remaining = 5 - selected.length;
      foot.textContent = remaining === 0 ? 'Your bouquet is complete.' : remaining + ' more stem' + (remaining === 1 ? '' : 's') + ' to arrange';
    }
  }
  $$('.flower-option').forEach(button => button.addEventListener('click', () => {
    if (selected.length >= 5) return;
    selected.push(button.dataset.flower);
    renderBouquet();
  }));
  $('#clearBouquet')?.addEventListener('click', () => { selected.length = 0; renderBouquet(); });
  renderBouquet();

  // One wish card at a time, like a tiny reveal deck
  const wishes = [
    'May you always find reasons to smile, even on ordinary days.',
    'May the people around you bring peace, not confusion, and care that feels easy.',
    'May you trust your own pace and never feel behind in your own story.',
    'May unexpected little things turn into some of your favourite memories.',
    'And may this year give you more reasons to feel proud of the person you are becoming.'
  ];
  let wishIndex = 0;
  let wishOpen = false;
  const wishCard = $('.wish-stage');
  const wishMessage = $('#wishMessage');
  const wishPrompt = $('#wishPrompt');
  const wishCounter = $('#wishCounter');
  const unfoldButton = $('#unfoldWish');
  function renderWish() {
    if (wishCounter) wishCounter.textContent = 'WISH ' + String(wishIndex + 1).padStart(2, '0') + ' / 05';
    if (wishMessage) wishMessage.textContent = wishes[wishIndex];
    if (wishPrompt) wishPrompt.textContent = wishOpen ? 'A LITTLE WISH FOR YOU' : 'A WISH IS WAITING';
    wishCard?.classList.toggle('is-open', wishOpen);
    const labels = wishOpen ? (wishIndex === wishes.length - 1 ? 'READ AGAIN' : 'NEXT WISH') : 'UNFOLD THIS WISH';
    if (unfoldButton) {
      $('span', unfoldButton).textContent = labels;
      $('b', unfoldButton).textContent = wishOpen ? '›' : '›';
    }
    $$('#wishProgress i').forEach((item, index) => item.classList.toggle('active', index <= wishIndex && wishOpen));
  }
  unfoldButton?.addEventListener('click', () => {
    if (!wishOpen) wishOpen = true;
    else if (wishIndex < wishes.length - 1) wishIndex += 1;
    else { wishIndex = 0; wishOpen = false; }
    renderWish();
  });
  renderWish();

  // Letter in the envelope, revealed with a typewriter
  const envelopeWrap = $('#letterExperience');
  const openLetter = $('#openLetter');
  const letterText = $('#letterText');
  const letterPlaceholder = $('#letterPlaceholder');
  const caret = $('#typingCaret');
  const signature = $('#letterSignature');
  const readAll = $('#readAll');
  const fullLetter = [
    "I know we haven't known each other for very long, so I won't pretend I know your whole story. I just wanted to leave you with one small thought as a new year begins.",
    "It's okay to be careful with people. Trust isn't something anyone should demand from you; it grows slowly, through time and through actions. You never have to ignore your instincts just to make someone else comfortable.",
    "At the same time, I hope life gives you enough good experiences to remind you that not everyone comes with bad intentions. Some people genuinely wish well, without keeping score or expecting something back.",
    "This page is simply a New Year wish. No pressure to reply, no expectation, no hidden condition. I hope the next chapter brings you peace, good people, and moments that feel like yours.",
    "Take care of yourself. I mean that."
  ].join('\n\n');
  let letterIndex = 0;
  let typingTimeout = null;
  let letterHasOpened = false;
  function finishTyping() {
    if (typingTimeout) clearTimeout(typingTimeout);
    typingTimeout = null;
    if (letterText) letterText.textContent = fullLetter;
    if (letterPlaceholder) letterPlaceholder.hidden = true;
    caret?.classList.add('is-hidden');
    signature?.classList.add('is-visible');
    if (readAll) readAll.hidden = true;
  }
  function typeCharacter() {
    if (!letterText || letterIndex >= fullLetter.length) { finishTyping(); return; }
    letterText.textContent += fullLetter.charAt(letterIndex);
    const char = fullLetter.charAt(letterIndex++);
    const delay = char === '.' ? 115 : char === ',' ? 60 : char === '\n' ? 90 : 19;
    typingTimeout = window.setTimeout(typeCharacter, reducedMotion ? 0 : delay);
  }
  openLetter?.addEventListener('click', () => {
    if (letterHasOpened) return;
    letterHasOpened = true;
    envelopeWrap?.classList.add('is-open');
    $('#letterPaper')?.setAttribute('aria-hidden', 'false');
    openLetter.setAttribute('disabled', 'true');
    window.setTimeout(() => {
      $('#letterPaper')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      typingTimeout = window.setTimeout(typeCharacter, reducedMotion ? 0 : 950);
    }, 620);
  });
  readAll?.addEventListener('click', finishTyping);

  // Photo fallback switches off once a real asset loads
  $$('.photo-window img').forEach(image => {
    const frame = image.closest('.photo-window');
    image.addEventListener('load', () => frame?.classList.add('has-image'));
    image.addEventListener('error', () => frame?.classList.remove('has-image'));
    if (image.complete && image.naturalWidth > 0) frame?.classList.add('has-image');
  });

  // Film and song players
  const film = $('#memoryFilm');
  const filmCover = $('#filmCover');
  filmCover?.addEventListener('click', async () => {
    if (!film) return;
    film.hidden = false;
    film.load();
    try {
      await film.play();
      filmCover.hidden = true;
    } catch (_) {
      film.hidden = true;
      const line = $('strong', filmCover);
      if (line) line.textContent = 'YOUR MEMORY FILM WILL LIVE HERE';
    }
  });
  film?.addEventListener('error', () => {
    film.hidden = true;
    filmCover.hidden = false;
    const line = $('strong', filmCover);
    if (line) line.textContent = 'YOUR MEMORY FILM WILL LIVE HERE';
  });
  film?.addEventListener('ended', () => { filmCover.hidden = false; });

  const audio = $('#newYearSong');
  const audioButton = $('#audioToggle');
  const audioStatus = $('#audioStatus');
  const audioProgress = $('#audioProgress');
  const audioTime = $('#audioTime');
  const record = $('#recordDisc');
  const formatTime = seconds => Number.isFinite(seconds)
    ? String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
    : '00:00';
  if (audio && audioButton) {
    audio.addEventListener('loadedmetadata', () => {
      audioButton.disabled = false;
      if (audioStatus) audioStatus.textContent = 'A LITTLE SONG FOR THE DAYS AHEAD';
      if (audioTime) audioTime.textContent = formatTime(audio.duration);
    });
    audio.addEventListener('error', () => {
      audioButton.disabled = true;
      if (audioStatus) audioStatus.textContent = 'ADD YOUR SONG FILE TO START THE MUSIC';
      if (audioTime) audioTime.textContent = '00:00';
    });
    audioButton.addEventListener('click', async () => {
      try { if (audio.paused) await audio.play(); else audio.pause(); }
      catch (_) { if (audioStatus) audioStatus.textContent = 'THE SONG FILE IS NOT READY YET'; }
    });
    audio.addEventListener('play', () => {
      audioButton.textContent = 'Ⅱ';
      audioButton.setAttribute('aria-label', 'Pause song');
      record?.classList.add('is-playing');
    });
    audio.addEventListener('pause', () => {
      audioButton.textContent = '▶';
      audioButton.setAttribute('aria-label', 'Play song');
      record?.classList.remove('is-playing');
    });
    audio.addEventListener('timeupdate', () => {
      if (audioProgress && audio.duration) audioProgress.style.width = (audio.currentTime / audio.duration * 100) + '%';
      if (audioTime) audioTime.textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener('ended', () => { if (audioProgress) audioProgress.style.width = '0%'; });
    audio.load();
  }

  // Quiet page-progress line.
  const progressLine = $('#readingProgress i');
  const updateReadingProgress = () => {
    if (!progressLine) return;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progressLine.style.transform = 'scaleX(' + (total > 0 ? window.scrollY / total : 0) + ')';
  };
  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  updateReadingProgress();

  // A soft, restrained ambient light follows the pointer on larger screens.
  if (window.matchMedia('(pointer:fine)').matches && !reducedMotion) {
    window.addEventListener('pointermove', event => {
      document.documentElement.style.setProperty('--pointer-x', (event.clientX / window.innerWidth * 100) + '%');
      document.documentElement.style.setProperty('--pointer-y', (event.clientY / window.innerHeight * 100) + '%');
    }, { passive: true });
  }

  // Keep content visible even if a mobile browser delays IntersectionObserver.
  const revealItems = $$('.reveal');
  revealItems.forEach(item => item.classList.add('is-visible'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  // Unwrap the last little surprise
  const giftCard = $('.gift-card');
  const unwrapGift = $('#unwrapGift');
  unwrapGift?.addEventListener('click', async () => {
    giftCard?.classList.add('is-unwrapped');
    $('#giftReveal')?.setAttribute('aria-hidden', 'false');
    unwrapGift.setAttribute('disabled', 'true');
    const giftFilm = $('#giftFilm');
    const fallback = $('#giftVideoFallback');
    if (giftFilm) {
      giftFilm.addEventListener('error', () => fallback?.classList.add('is-visible'), { once: true });
      try {
        await giftFilm.play();
      } catch (_) {
        fallback?.classList.add('is-visible');
      }
    }
  });
})();