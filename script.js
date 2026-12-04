(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The opening curtain
  const opening = $('#opening');
  $('#enterSite')?.addEventListener('click', () => {
    opening?.classList.add('is-gone');
    window.setTimeout(() => opening?.setAttribute('aria-hidden', 'true'), 1050);
  });

  // Quiet star field
  const canvas = $('#stars');
  const context = canvas?.getContext('2d');
  let stars = [], width = 0, height = 0, pixelRatio = 1, animationFrame = 0;
  function resizeCanvas() {
    if (!canvas || !context) return;
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const amount = Math.min(125, Math.max(35, Math.floor(width * height / 8500)));
    stars = Array.from({ length: amount }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: Math.random() * 1.05 + .18,
      opacity: Math.random() * .35 + .12,
      phase: Math.random() * Math.PI * 2,
      pace: Math.random() * .006 + .001
    }));
  }
  function drawStars() {
    if (!context) return;
    context.clearRect(0, 0, width, height);
    stars.forEach(star => {
      if (!reducedMotion) star.phase += star.pace;
      const opacity = star.opacity * (reducedMotion ? 1 : .7 + .3 * Math.sin(star.phase));
      context.fillStyle = 'rgba(235, 215, 191, ' + opacity + ')';
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    });
    if (!reducedMotion) animationFrame = requestAnimationFrame(drawStars);
  }
  resizeCanvas();
  drawStars();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame));

  const glow = $('.cursor-glow');
  if (glow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', event => {
      glow.style.left = event.clientX + 'px';
      glow.style.top = event.clientY + 'px';
    }, { passive: true });
  }

  // Responsive navigation
  const navButton = $('#navToggle');
  const mobileMenu = $('#mobileMenu');
  function closeMenu() {
    navButton?.setAttribute('aria-expanded', 'false');
    navButton?.setAttribute('aria-label', 'Open menu');
    mobileMenu?.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }
  navButton?.addEventListener('click', () => {
    const open = navButton.getAttribute('aria-expanded') !== 'true';
    navButton.setAttribute('aria-expanded', String(open));
    navButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu?.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  });
  $$('#mobileMenu a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  // Countdown to the first second of 2027
  const newYear = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const timerFields = ['days', 'hours', 'minutes', 'seconds'];
  function updateCountdown() {
    const remaining = Math.max(0, newYear - Date.now());
    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining % 86400000) / 3600000),
      Math.floor((remaining % 3600000) / 60000),
      Math.floor((remaining % 60000) / 1000)
    ];
    timerFields.forEach((id, index) => {
      const target = $('#' + id);
      if (target) target.textContent = String(values[index]).padStart(2, '0');
    });
    const label = $('#countdownLabel');
    if (label && remaining === 0) label.textContent = 'THE YEAR HAS ARRIVED';
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Scroll reveals
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  // Build the bouquet
  const flowerPalette = ['#e7bd91', '#c88d9a', '#e1ca8d', '#b6a4ca', '#d5a18d'];
  const flowerCenters = ['#f1d9ad', '#ead0bd', '#f2dfa9', '#d9c7e0', '#efd6bd'];
  let chosenFlowers = [];
  function flowerMarkup(index) {
    const palette = flowerPalette[index];
    const center = flowerCenters[index];
    const petals = index === 2 ? 10 : 8;
    let petalsMarkup = '';
    for (let n = 0; n < petals; n++) {
      const angle = (360 / petals) * n;
      petalsMarkup += '<ellipse cx="50" cy="48" rx="' + (index === 2 ? 7 : 9) + '" ry="23" fill="' + palette + '" transform="rotate(' + angle + ' 50 48)"/>';
    }
    return '<svg viewBox="0 0 100 280" role="img" aria-label="A flower for ' + ['sunshine','softness','courage','wonder','peace'][index] + '"><path d="M50 276 C43 218 59 153 50 72" fill="none" stroke="#718a70" stroke-width="2.5"/><path d="M48 209 C23 177 13 198 45 223 Q51 220 48 209" fill="#81967b"/><path d="M52 172 C76 145 88 164 55 188 Q49 186 52 172" fill="#91a184"/><g>' + petalsMarkup + '<circle cx="50" cy="48" r="10" fill="' + center + '"/></g></svg>';
  }
  function renderBouquet() {
    const bouquet = $('#bouquet');
    if (!bouquet) return;
    bouquet.innerHTML = '';
    if (!chosenFlowers.length) {
      const hint = document.createElement('span');
      hint.className = 'bouquet-hint';
      hint.innerHTML = 'YOUR FLOWERS WILL<br>APPEAR HERE';
      bouquet.appendChild(hint);
    } else {
      chosenFlowers.forEach((index, position) => {
        const stem = document.createElement('div');
        stem.className = 'bouquet-stem';
        stem.style.animationDelay = (position * .13) + 's';
        stem.style.zIndex = String(8 + position);
        stem.style.transform = 'rotate(' + ((position - (chosenFlowers.length - 1) / 2) * 8) + 'deg)';
        stem.innerHTML = flowerMarkup(index);
        bouquet.appendChild(stem);
      });
    }
    const count = $('#flowerCount');
    if (count) count.textContent = chosenFlowers.length + (chosenFlowers.length === 1 ? ' BLOOM' : ' BLOOMS');
    $$('.flower-choice').forEach(button => {
      const index = Number(button.dataset.flower);
      const selected = chosenFlowers.includes(index);
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      const sign = $('i', button);
      if (sign) sign.textContent = selected ? '✓' : '+';
    });
  }
  $$('.flower-choice').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.flower);
    if (chosenFlowers.includes(index)) chosenFlowers = chosenFlowers.filter(item => item !== index);
    else if (chosenFlowers.length < 5) chosenFlowers.push(index);
    renderBouquet();
  }));
  $('#clearGarden')?.addEventListener('click', () => {
    chosenFlowers = [];
    renderBouquet();
  });
  renderBouquet();

  // Expandable wishes: only one at a time
  $$('.wish-line').forEach(button => button.addEventListener('click', () => {
    const shouldOpen = button.getAttribute('aria-expanded') !== 'true';
    $$('.wish-line').forEach(other => other.setAttribute('aria-expanded', 'false'));
    button.setAttribute('aria-expanded', String(shouldOpen));
  }));

  // Reveal and type the letter after its envelope opens
  const letterStage = $('#letterStage');
  const openLetterButton = $('#openLetter');
  const typedLetter = $('#typedLetter');
  const typingCaret = $('#typingCaret');
  const signoff = $('#letterSignoff');
  const readAllButton = $('#readAll');
  const letterText = [
    "I know we haven't known each other for very long, so I won't pretend I know your whole story. I just wanted to leave you with one small thought as a new year begins.",
    "It's okay to be careful with people. Trust isn't something anyone should demand from you; it grows slowly, through time and through actions. You never have to ignore your instincts just to make someone else comfortable.",
    "At the same time, I hope life gives you enough good experiences to remind you that not everyone comes with bad intentions. Some people genuinely wish well, without keeping score or expecting something back.",
    "This page is simply a New Year wish. No pressure to reply, no expectation, no hidden condition. I hope the next chapter brings you peace, good people, and moments that feel like yours.",
    "Take care of yourself. I mean that."
  ].join('\n\n');
  let typingTimer = null;
  let typingIndex = 0;
  let letterStarted = false;
  function finishLetter() {
    if (typingTimer) window.clearTimeout(typingTimer);
    typingTimer = null;
    typingIndex = letterText.length;
    if (typedLetter) typedLetter.textContent = letterText;
    typingCaret?.classList.add('is-hidden');
    signoff?.classList.add('is-visible');
    if (readAllButton) readAllButton.hidden = true;
  }
  function typeNextCharacter() {
    if (!typedLetter || typingIndex >= letterText.length) {
      finishLetter();
      return;
    }
    typedLetter.textContent += letterText.charAt(typingIndex);
    typingIndex += 1;
    const char = letterText.charAt(typingIndex - 1);
    const delay = char === '.' || char === '?' ? 110 : char === ',' ? 55 : char === '\n' ? 85 : 17;
    typingTimer = window.setTimeout(typeNextCharacter, reducedMotion ? 0 : delay);
  }
  openLetterButton?.addEventListener('click', () => {
    if (letterStarted) return;
    letterStarted = true;
    letterStage?.classList.add('is-open');
    $('#letterReveal')?.setAttribute('aria-hidden', 'false');
    openLetterButton.setAttribute('disabled', 'true');
    window.setTimeout(() => {
      $('#letterReveal')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      typingTimer = window.setTimeout(typeNextCharacter, reducedMotion ? 0 : 900);
    }, 650);
  });
  readAllButton?.addEventListener('click', finishLetter);

  // Gallery images gracefully replace their illustrated placeholders
  $$('.photo-window img').forEach(image => {
    const frame = image.closest('.photo-window');
    image.addEventListener('load', () => frame?.classList.add('has-image'));
    image.addEventListener('error', () => frame?.classList.remove('has-image'));
    if (image.complete && image.naturalWidth > 0) frame?.classList.add('has-image');
  });

  // Film: keep the poster art until a playable file exists
  const film = $('#memoryFilm');
  const filmCover = $('#filmCover');
  const filmScreen = $('#filmScreen');
  film?.addEventListener('error', () => {
    film.hidden = true;
    filmScreen?.classList.remove('is-playing');
    if (filmCover) {
      filmCover.disabled = false;
      const title = $('.film-cover-title', filmCover);
      if (title) title.textContent = 'YOUR LITTLE FILM WILL LIVE HERE';
    }
  });
  filmCover?.addEventListener('click', async () => {
    if (!film) return;
    film.hidden = false;
    film.load();
    try {
      await film.play();
      filmScreen?.classList.add('is-playing');
      filmCover.hidden = true;
    } catch (_) {
      film.pause();
      film.hidden = true;
      const title = $('.film-cover-title', filmCover);
      if (title) title.textContent = 'ADD YOUR VIDEO TO THE MEMORY FILM';
    }
  });
  film?.addEventListener('ended', () => {
    filmScreen?.classList.remove('is-playing');
    filmCover.hidden = false;
  });

  // Record player
  const audio = $('#newYearSong');
  const audioButton = $('#audioToggle');
  const audioStatus = $('#audioStatus');
  const audioProgress = $('#audioProgress');
  const audioTime = $('#audioTime');
  const vinyl = $('#vinylRecord');
  const formatTime = seconds => {
    if (!Number.isFinite(seconds)) return '00:00';
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  };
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
      try {
        if (audio.paused) await audio.play();
        else audio.pause();
      } catch (_) {
        if (audioStatus) audioStatus.textContent = 'THE SONG FILE IS NOT READY YET';
      }
    });
    audio.addEventListener('play', () => {
      audioButton.textContent = 'Ⅱ';
      audioButton.setAttribute('aria-label', 'Pause song');
      vinyl?.classList.add('is-playing');
    });
    audio.addEventListener('pause', () => {
      audioButton.textContent = '▶';
      audioButton.setAttribute('aria-label', 'Play song');
      vinyl?.classList.remove('is-playing');
    });
    audio.addEventListener('timeupdate', () => {
      if (audioProgress && audio.duration) audioProgress.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
      if (audioTime) audioTime.textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener('ended', () => {
      if (audioProgress) audioProgress.style.width = '0%';
    });
    audio.load();
  }

  // A wish is displayed as a keepsake on this visit
  $('#wishForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#wishInput');
    const result = $('#wishResult');
    const wish = input?.value.trim();
    if (!wish || !result) return;
    result.textContent = '“' + wish + '”';
    input.value = '';
    if (reducedMotion) return;
    result.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 650, easing: 'ease-out' });
  });
})();