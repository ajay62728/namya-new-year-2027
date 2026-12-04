(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const welcome = $('#welcome');
  $('#enterButton')?.addEventListener('click', () => {
    welcome?.classList.add('is-gone');
    window.setTimeout(() => welcome?.setAttribute('aria-hidden', 'true'), 950);
  });

  const canvas = $('#starfield');
  const ctx = canvas?.getContext('2d');
  let stars = [], width = 0, height = 0, ratio = 1, frame = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resizeStars() {
    if (!canvas || !ctx) return;
    width = window.innerWidth; height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(115, Math.max(35, Math.floor(width * height / 9000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.1 + .2, alpha: Math.random() * .42 + .12,
      phase: Math.random() * Math.PI * 2, speed: Math.random() * .007 + .001
    }));
  }
  function drawStars() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
      if (!reduceMotion) star.phase += star.speed;
      const alpha = star.alpha * (reduceMotion ? 1 : .72 + .28 * Math.sin(star.phase));
      ctx.fillStyle = `rgba(231, 215, 194, ${alpha})`;
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();
    });
    if (!reduceMotion) frame = requestAnimationFrame(drawStars);
  }
  resizeStars(); drawStars();
  window.addEventListener('resize', resizeStars, { passive: true });
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame));

  const aura = $('.pointer-aura');
  if (aura && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', event => {
      aura.style.left = `${event.clientX}px`; aura.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  const menuToggle = $('#menuToggle'), mobileNav = $('#mobileNav');
  function closeMenu() {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
    mobileNav?.classList.remove('is-open');
  }
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobileNav?.classList.toggle('is-open', open);
  });
  $$('#mobileNav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  const targetDate = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const countIds = ['days', 'hours', 'minutes', 'seconds'];
  function updateCountdown() {
    const remaining = Math.max(0, targetDate - Date.now());
    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining % 86400000) / 3600000),
      Math.floor((remaining % 3600000) / 60000),
      Math.floor((remaining % 60000) / 1000)
    ];
    countIds.forEach((id, index) => {
      const node = `#${id}`;
      const element = $(node);
      if (element) element.textContent = String(values[index]).padStart(2, '0');
    });
    if (remaining === 0) {
      const status = $('#countdownStatus');
      if (status) status.textContent = 'THE YEAR IS HERE';
    }
  }
  updateCountdown(); window.setInterval(updateCountdown, 1000);

  const revealNodes = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: .12 });
    revealNodes.forEach(node => revealObserver.observe(node));
  } else revealNodes.forEach(node => node.classList.add('is-visible'));

  const flowerColors = ['#d8bc91', '#b98591', '#e0c47e', '#a5b79b', '#b6a4c9'];
  const flowerNames = ['The First Light', 'The Quiet Rose', 'The Sunflower', 'The Wild One', 'The Ever After'];
  let selectedFlowers = [];
  function flowerSvg(color, index) {
    const petalCount = index === 2 ? 10 : (index === 3 ? 6 : 8);
    const petals = Array.from({ length: petalCount }, (_, i) =>
      `<ellipse cx="35" cy="18" rx="7.5" ry="15" fill="${color}" transform="rotate(${360 / petalCount * i} 35 35)"/>`
    ).join('');
    return `<svg viewBox="0 0 70 205" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${flowerNames[index]}"><path d="M35 204 C31 155 43 96 35 49" fill="none" stroke="#8da08a" stroke-width="2"/><path d="M35 145 C14 122 7 143 31 157 Q35 154 35 145 M37 169 C57 143 65 165 39 179" fill="#82977f" opacity=".9"/><g transform="translate(0 14)">${petals}<circle cx="35" cy="35" r="7" fill="#eed9a9"/></g></svg>`;
  }
  function renderGarden() {
    const stage = $('#gardenStems');
    if (!stage) return;
    stage.innerHTML = '';
    if (selectedFlowers.length === 0) {
      stage.innerHTML = '<div class="garden-empty"><span>YOUR LITTLE GARDEN</span><p>Choose a bloom<br>to begin.</p></div>';
    } else {
      selectedFlowers.forEach((index, position) => {
        const stem = document.createElement('div');
        stem.className = 'garden-stem';
        stem.style.animationDelay = `${position * .1}s`;
        stem.innerHTML = flowerSvg(flowerColors[index], index);
        stage.appendChild(stem);
      });
    }
    const count = $('#flowerCount');
    if (count) count.textContent = `${selectedFlowers.length} / 5 BLOOMS`;
    $$('.bloom-option').forEach(button => {
      const index = Number(button.dataset.flower), isSelected = selectedFlowers.includes(index);
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
      const symbol = $('.bloom-add', button);
      if (symbol) symbol.textContent = isSelected ? '✓' : '+';
    });
  }
  $$('.bloom-option').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.flower);
    if (selectedFlowers.includes(index)) selectedFlowers = selectedFlowers.filter(value => value !== index);
    else if (selectedFlowers.length < 5) selectedFlowers.push(index);
    renderGarden();
  }));
  $('#clearGarden')?.addEventListener('click', () => { selectedFlowers = []; renderGarden(); });
  renderGarden();

  $$('.wish-item').forEach(item => item.addEventListener('click', () => {
    const shouldOpen = item.getAttribute('aria-expanded') !== 'true';
    $$('.wish-item').forEach(other => other.setAttribute('aria-expanded', 'false'));
    item.setAttribute('aria-expanded', String(shouldOpen));
  }));

  const film = $('#memoryFilm'), filmPlaceholder = $('#filmPlaceholder');
  const frameElement = $('#filmFrame');
  if (film) {
    film.addEventListener('loadedmetadata', () => { film.hidden = false; if (filmPlaceholder) filmPlaceholder.hidden = true; });
    film.addEventListener('error', () => { film.hidden = true; if (filmPlaceholder) filmPlaceholder.hidden = false; });
    frameElement?.addEventListener('click', () => {
      if (film.hidden) {
        film.load();
        film.addEventListener('loadeddata', () => { film.hidden = false; if (filmPlaceholder) filmPlaceholder.hidden = true; }, { once: true });
      }
    }, { once: true });
  }

  const audio = $('#newYearSong'), audioButton = $('#audioToggle');
  const audioStatus = $('#audioStatus'), audioProgress = $('#audioProgress'), audioTime = $('#audioTime');
  const record = $('.record-disc');
  const fmt = seconds => {
    if (!Number.isFinite(seconds)) return '--:--';
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  };
  if (audio && audioButton) {
    audio.addEventListener('loadedmetadata', () => {
      audioButton.disabled = false;
      if (audioStatus) audioStatus.textContent = 'A LITTLE TRACK FOR THE ROAD AHEAD';
      if (audioTime) audioTime.textContent = fmt(audio.duration);
    });
    audio.addEventListener('error', () => {
      audioButton.disabled = true;
      if (audioStatus) audioStatus.textContent = 'THE SOUNDTRACK IS WAITING TO BE ADDED';
      if (audioTime) audioTime.textContent = '--:--';
    });
    audioButton.addEventListener('click', async () => {
      try { if (audio.paused) await audio.play(); else audio.pause(); }
      catch (_) { if (audioStatus) audioStatus.textContent = 'ADD THE SOUNDTRACK FILE TO PLAY'; }
    });
    audio.addEventListener('play', () => {
      audioButton.innerHTML = '<span aria-hidden="true">Ⅱ</span>';
      audioButton.setAttribute('aria-label', 'Pause soundtrack');
      record?.classList.add('is-playing');
    });
    audio.addEventListener('pause', () => {
      audioButton.innerHTML = '<span class="play-icon" aria-hidden="true">▶</span>';
      audioButton.setAttribute('aria-label', 'Play soundtrack');
      record?.classList.remove('is-playing');
    });
    audio.addEventListener('timeupdate', () => {
      if (audioProgress && audio.duration) audioProgress.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
      if (audioTime) audioTime.textContent = fmt(audio.duration - audio.currentTime);
    });
    audio.addEventListener('ended', () => { if (audioProgress) audioProgress.style.width = '0%'; });
    audio.load();
  }

  $('#wishForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#wishInput'), result = $('#wishResult'), value = input?.value.trim();
    if (!value || !result) return;
    result.textContent = `“${value}” — may it find its way.`;
    input.value = '';
    result.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 550, easing: 'ease-out' });
  });
})();