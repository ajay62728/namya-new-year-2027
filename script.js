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

  // The Namya flower atelier: three flower types, five stems total. Repeats are intentional.
  const flowers = {
    rose: { petal: '#a45f7b', edge: '#e3b5c1', centre: '#e8c49a', leaf: '#84957e', petals: 7 },
    lily: { petal: '#b6a09e', edge: '#f0d9ca', centre: '#e3c49a', leaf: '#82947d', petals: 6 },
    tulip: { petal: '#ad687f', edge: '#edc2ca', centre: '#e7c69d', leaf: '#84977d', petals: 3 }
  };
  const selected = [];
  function svgForFlower(name) {
    const data = flowers[name];
    if (name === 'tulip') {
      return '<svg viewBox="0 0 100 245" role="img" aria-label="Blush tulip"><path d="M50 239C45 190 57 123 50 53" stroke="' + data.leaf + '" stroke-width="2.6" fill="none"/><path d="M49 177C18 144 13 169 47 193Q54 188 49 177M52 153C80 121 90 146 55 170" fill="' + data.leaf + '"/><path d="M50 94C18 62 30 16 38 11C43 28 48 34 50 35C54 31 61 22 64 11C77 21 84 65 50 94Z" fill="' + data.petal + '" stroke="' + data.edge + '" stroke-width="2"/><path d="M50 91V37" stroke="' + data.edge + '" stroke-width="1.6"/></svg>';
    }
    let petals = '';
    for (let i = 0; i < data.petals; i++) {
      const angle = 360 / data.petals * i;
      const rx = name === 'rose' ? 8 : 9;
      const ry = name === 'rose' ? 22 : 25;
      petals += '<ellipse cx="50" cy="57" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + angle + ' 50 57)"/>';
    }
    return '<svg viewBox="0 0 100 245" role="img" aria-label="' + name + '"><path d="M50 240C43 185 57 127 50 73" stroke="' + data.leaf + '" stroke-width="2.6" fill="none"/><path d="M49 189C19 152 11 180 46 206Q54 199 49 189M51 168C78 137 90 161 56 186" fill="' + data.leaf + '"/><g fill="' + data.petal + '" stroke="' + data.edge + '" stroke-width="1.4">' + petals + '</g><circle cx="50" cy="57" r="9" fill="' + data.centre + '"/></svg>';
  }
  function renderBouquet() {
    const stems = $('#bouquetStems');
    if (!stems) return;
    stems.innerHTML = '';
    selected.forEach((name, index) => {
      const stem = document.createElement('div');
      stem.className = 'bouquet-stem';
      stem.style.setProperty('--stem-index', index);
      const lean = (index - (selected.length - 1) / 2) * 7;
      stem.style.transform = 'rotate(' + lean + 'deg)';
      stem.innerHTML = svgForFlower(name);
      stems.appendChild(stem);
    });
    $('#canvasEmpty')?.classList.toggle('is-hidden', selected.length > 0);
    const count = $('#flowerCount');
    if (count) count.textContent = String(selected.length).padStart(2, '0') + ' / 05 STEMS';
    $$('.flower-option').forEach(button => {
      const amount = selected.filter(name => name === button.dataset.flower).length;
      button.classList.toggle('is-selected', amount > 0);
      button.setAttribute('aria-pressed', String(amount > 0));
      button.disabled = selected.length >= 5;
      const action = $('.option-action', button);
      if (action) action.textContent = selected.length >= 5 ? 'BOUQUET FULL' : amount ? 'ADD ANOTHER · ' + amount : 'ADD TO VASE +';
    });
    const foot = $('#pickerFoot');
    if (foot) {
      const remaining = 5 - selected.length;
      foot.textContent = remaining === 0 ? 'Your little bouquet is complete.' : remaining + ' of 5 stems left to place';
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

  // Scroll reveal: make every editorial section appear as it enters view.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 120px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
    window.setTimeout(() => revealItems.forEach(item => item.classList.add('is-visible')), 1800);
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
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