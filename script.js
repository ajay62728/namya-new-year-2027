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
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${p.light}"/><stop offset=".52" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
          </linearGradient>
          <radialGradient id="heart-${suffix}"><stop stop-color="#f0d0ad"/><stop offset="1" stop-color="${p.centre}"/></radialGradient>
        </defs>
        <g transform="translate(${x} 57)" filter="drop-shadow(0 3px 4px rgba(36,18,25,.38))">
          <path d="M0 23C-27 25-49 5-43-19-38-39-20-43-9-25-10-49 13-56 29-39 47-20 34 9 0 23Z" fill="url(#${g})" stroke="#e5b6c1" stroke-width="1.7"/>
          <path d="M-2 18C-24 11-31-8-17-24-5-36 7-23 2-9 15-29 31-16 25 1 20 16 7 22-2 18Z" fill="#c98298" stroke="#edc4ca" stroke-width="1.3"/>
          <path d="M-3 13C-12 4-10-12 1-18 11-23 19-11 11-1 20-9 27 1 19 11 13 18 3 19-3 13Z" fill="#9b5d73" stroke="#e7b6bd" stroke-width="1.1"/>
          <path d="M0 5C-7-2-3-11 5-11 12-10 12-2 6 2 14 3 11 13 3 13" fill="none" stroke="#edcba6" stroke-width="2" stroke-linecap="round"/>
          <circle cx="3" cy="3" r="4.2" fill="url(#heart-${suffix})"/>
        </g>`;
    }
    if (name === 'lily') {
      return `
        <defs><linearGradient id="${g}" x1="0" y1="0" x2=".9" y2="1">
          <stop offset="0" stop-color="#fff0e5"/><stop offset=".55" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
        </linearGradient></defs>
        <g transform="translate(${x} 58)" fill="url(#${g})" stroke="#ead2c9" stroke-width="1.5" filter="drop-shadow(0 3px 4px rgba(35,26,23,.38))">
          <path d="M0 17C-12-1-13-34 0-53 13-34 12-1 0 17Z"/>
          <path d="M0 17C-25 6-39-17-32-40-11-39 3-9 0 17Z" transform="rotate(60)"/>
          <path d="M0 17C-25 6-39-17-32-40-11-39 3-9 0 17Z" transform="rotate(120)"/>
          <path d="M0 17C-12-1-13-34 0-53 13-34 12-1 0 17Z" transform="rotate(180)"/>
          <path d="M0 17C-25 6-39-17-32-40-11-39 3-9 0 17Z" transform="rotate(240)"/>
          <path d="M0 17C-25 6-39-17-32-40-11-39 3-9 0 17Z" transform="rotate(300)"/>
        </g>
        <g transform="translate(${x} 58)" stroke="#d8b47b" stroke-width="1.4" stroke-linecap="round">
          <path d="M0 3 0-17M0 3 13-12M0 3-13-12M0 3 16 0M0 3-16 0"/>
          <circle cy="4" r="4.5" fill="#e4c28c" stroke="none"/>
        </g>`;
    }
    return `
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f1c6d0"/><stop offset=".55" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
      </linearGradient></defs>
      <g transform="translate(${x} 60)" filter="drop-shadow(0 3px 4px rgba(35,20,26,.4))">
        <path d="M0 27C-33 3-32-35-19-49-9-36-4-29 0-28 5-29 11-39 20-49 34-26 34 5 0 27Z" fill="url(#${g})" stroke="#edc4cc" stroke-width="1.8"/>
        <path d="M0 23C-9 4-7-20 0-33 8-17 8 4 0 23Z" fill="#d28ba0" opacity=".8"/>
        <path d="M0 25V-28" stroke="#f3d1d4" stroke-width="1.5"/>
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
  unwrapGift?.addEventListener('click', () => {
    giftCard?.classList.add('is-unwrapped');
    $('#giftReveal')?.setAttribute('aria-hidden', 'false');
    unwrapGift.setAttribute('disabled', 'true');
  });
})();