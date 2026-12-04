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

  // Single-SVG bouquet compositor. Stem roots sit inside the glass vase opening.
  const flowerPalette = {
    rose: { light:'#f3c4cf', mid:'#c77b96', deep:'#81475f', centre:'#e4c18a' },
    lily: { light:'#fff1e5', mid:'#d6b8b0', deep:'#91747a', centre:'#dcb77d' },
    tulip:{ light:'#f1c1cf', mid:'#bd748e', deep:'#7c475e', centre:'#e4c18a' }
  };
  const selected = [];
  const bouquetPositions = {
    1:[{x:360,y:93,base:360}],
    2:[{x:268,y:126,base:315},{x:452,y:126,base:405}],
    3:[{x:216,y:145,base:292},{x:360,y:88,base:360},{x:504,y:145,base:428}],
    4:[{x:176,y:158,base:278},{x:290,y:114,base:332},{x:430,y:114,base:388},{x:544,y:158,base:442}],
    5:[{x:145,y:164,base:267},{x:250,y:120,base:314},{x:360,y:88,base:360},{x:470,y:120,base:406},{x:575,y:164,base:453}]
  };

  function bloomShapes(name,uid) {
    const p=flowerPalette[name], grad='petal-'+uid;
    if(name==='rose') {
      let outer='',inner='';
      for(let i=0;i<8;i++) outer+='<path d="M0 9 C-23 3-30-20-19-38 C-9-53 9-52 19-38 C30-20 23 3 0 9Z" transform="rotate('+(i*45)+')" fill="url(#'+grad+')" stroke="#f1c7d0" stroke-width="1.35"/>';
      for(let i=0;i<5;i++) inner+='<path d="M0 5 C-14-2-17-18-8-29 C2-39 16-28 13-14 C11-5 6 1 0 5Z" transform="rotate('+(i*72+12)+')" fill="#c77994" stroke="#f2cbd2" stroke-width="1.15"/>';
      return '<defs><radialGradient id="'+grad+'" cx="32%" cy="22%" r="82%"><stop stop-color="#f9dadd"/><stop offset=".4" stop-color="'+p.light+'"/><stop offset=".76" stop-color="'+p.mid+'"/><stop offset="1" stop-color="'+p.deep+'"/></radialGradient><radialGradient id="heart-'+uid+'"><stop stop-color="#f7dfb7"/><stop offset=".7" stop-color="'+p.centre+'"/><stop offset="1" stop-color="#b77d68"/></radialGradient></defs><g filter="url(#softPetal)">'+outer+inner+'<circle r="14" fill="url(#heart-'+uid+')"/><path d="M-7 1C-15-9-4-18 3-10C13-20 22-5 11 2C22 12 6 21-2 11C-13 18-20 5-7 1Z" fill="#a95f79" stroke="#f0c4ce" stroke-width="1.35"/><path d="M-3 2C-7-4 0-10 5-5C11-10 15-2 8 3C13 9 4 12 0 7" fill="none" stroke="#f5d9cf" stroke-width="1.6" stroke-linecap="round"/></g>';
    }
    if(name==='lily') {
      let petals='';
      for(let i=0;i<6;i++) petals+='<g transform="rotate('+(i*60)+')"><path d="M0 12C-15-4-17-39 0-60C17-39 15-4 0 12Z" fill="url(#'+grad+')" stroke="#f8e7dd" stroke-width="1.8"/><path d="M0 8C-4-8-4-34 0-51" fill="none" stroke="#fff8ef" stroke-width="1.4" opacity=".7"/><path d="M-3 3C-10-9-10-23-7-34" fill="none" stroke="#b78e8c" stroke-width=".9" opacity=".38"/></g>';
      return '<defs><linearGradient id="'+grad+'" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#fff7ed"/><stop offset=".42" stop-color="'+p.light+'"/><stop offset=".78" stop-color="'+p.mid+'"/><stop offset="1" stop-color="'+p.deep+'"/></linearGradient></defs><g filter="url(#softPetal)">'+petals+'<g stroke="#d4a76c" stroke-width="1.7" stroke-linecap="round"><path d="M0 5L-2-22M0 5L13-17M0 5L-14-17M0 5L21-5M0 5L-22-5" fill="none"/><circle cx="-2" cy="-22" r="2.5" fill="#e6c18a" stroke="none"/><circle cx="13" cy="-17" r="2.5" fill="#e6c18a" stroke="none"/><circle cx="-14" cy="-17" r="2.5" fill="#e6c18a" stroke="none"/></g><circle r="5" fill="'+p.centre+'"/></g>';
    }
    return '<defs><linearGradient id="'+grad+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f9dce0"/><stop offset=".46" stop-color="'+p.light+'"/><stop offset=".82" stop-color="'+p.mid+'"/><stop offset="1" stop-color="'+p.deep+'"/></linearGradient></defs><g filter="url(#softPetal)"><path d="M0 31C-33 7-39-31-23-62C-14-48-6-36 0-35C7-36 15-48 24-62C40-31 33 7 0 31Z" fill="url(#'+grad+')" stroke="#f1cbd4" stroke-width="2"/><path d="M0 28C-15 5-11-30 0-49C11-28 14 5 0 28Z" fill="#e5a9bb" opacity=".76"/><path d="M0 29C-4 4-3-26 0-49" fill="none" stroke="#fff0e8" stroke-width="1.8"/><path d="M-22-51C-11-35-6-32 0-35C7-32 15-44 24-62" fill="none" stroke="#f8e0e2" stroke-width="1.3"/></g>';
  }

  function cardBloom(name) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 49) scale(.65)">'+bloomShapes(name,'card-'+name)+'</g></svg>';
  }

  function renderBouquet() {
    const svg=$('#bouquetArtwork');
    if(!svg) return;
    const total=selected.length, positions=bouquetPositions[total]||[];
    let stems='',leaves='',blooms='';
    selected.forEach((name,index)=>{
      const pos=positions[index], baseX=pos.base, headX=pos.x, headY=pos.y;
      const attachY=headY+(name==='tulip'?27:16);
      const c1=baseX+(headX-baseX)*.12, c2=headX-(headX-baseX)*.18;
      const path='M'+baseX+' 347 C'+c1+' 278 '+c2+' '+(headY+94)+' '+headX+' '+attachY;
      stems+='<path class="stem-line" d="'+path+'" fill="none" stroke="url(#stemGreen)" stroke-width="4.2" stroke-linecap="round"/>';
      const lx=baseX+(headX-baseX)*.34, ly=258+(headY-120)*.2;
      leaves+='<path class="leaf" d="M'+lx+' '+ly+'C'+(lx-29)+' '+(ly-20)+' '+(lx-47)+' '+(ly-52)+' '+(lx-20)+' '+(ly-63)+'C'+(lx+3)+' '+(ly-53)+' '+(lx+6)+' '+(ly-22)+' '+lx+' '+ly+'Z" fill="url(#leafGreen)"/>';
      leaves+='<path class="leaf" d="M'+(lx+8)+' '+(ly-19)+'C'+(lx+11)+' '+(ly-51)+' '+(lx+42)+' '+(ly-60)+' '+(lx+54)+' '+(ly-39)+'C'+(lx+53)+' '+(ly-14)+' '+(lx+25)+' '+(ly-5)+' '+(lx+8)+' '+(ly-19)+'Z" fill="url(#leafGreen)"/>';
      blooms+='<g class="bloom-group" transform="translate('+headX+' '+headY+')">'+bloomShapes(name,'b'+index)+'</g>';
    });
    const vase='<g class="glass-vase" filter="url(#vaseShadow)"><path d="M235 316Q360 292 485 316L463 418Q360 451 257 418Z" fill="url(#glassFill)" stroke="#e0c7b5" stroke-opacity=".76" stroke-width="2"/><path d="M248 321Q360 305 472 321L453 408Q360 435 267 408Z" fill="url(#glassInner)" opacity=".74"/><path d="M260 331Q270 395 286 414" fill="none" stroke="#fff0df" stroke-opacity=".56" stroke-width="5" stroke-linecap="round"/><path d="M447 333Q438 390 424 413" fill="none" stroke="#f0d7c2" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><path d="M278 421Q360 446 442 421" fill="none" stroke="#f1d8c6" stroke-opacity=".45" stroke-width="2"/><ellipse cx="360" cy="316" rx="125" ry="18" fill="#2a211d" fill-opacity=".76" stroke="#f0d9c8" stroke-opacity=".82" stroke-width="2.6"/><ellipse cx="360" cy="316" rx="113" ry="11" fill="#715647" fill-opacity=".32" stroke="#c9ac9c" stroke-opacity=".42" stroke-width="1"/></g>';
    svg.innerHTML='<defs><linearGradient id="stemGreen" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#526f5b"/><stop offset=".48" stop-color="#b3b18a"/><stop offset="1" stop-color="#48604e"/></linearGradient><linearGradient id="leafGreen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b1b894"/><stop offset=".55" stop-color="#718c72"/><stop offset="1" stop-color="#3e5a48"/></linearGradient><linearGradient id="glassFill" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#f5ddd0" stop-opacity=".47"/><stop offset=".16" stop-color="#b18c78" stop-opacity=".13"/><stop offset=".52" stop-color="#e7c9b5" stop-opacity=".22"/><stop offset=".86" stop-color="#6e4d40" stop-opacity=".2"/><stop offset="1" stop-color="#f2d9c9" stop-opacity=".42"/></linearGradient><linearGradient id="glassInner" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dfbba4" stop-opacity=".1"/><stop offset="1" stop-color="#3e2d27" stop-opacity=".4"/></linearGradient><filter id="vaseShadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/><feOffset dy="7" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="softPetal" x="-55%" y="-55%" width="210%" height="210%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.1" result="b"/><feOffset dy="2" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g class="stem-layer">'+stems+leaves+'</g>'+(total?'':'<g class="canvas-calligraphy"><text x="360" y="176" text-anchor="middle">a little room for</text><text x="360" y="207" text-anchor="middle">something lovely</text></g>')+vase+'<g class="bloom-layer">'+blooms+'</g><path d="M235 316Q360 292 485 316" fill="none" stroke="#fff0df" stroke-opacity=".8" stroke-width="3"/><ellipse cx="360" cy="316" rx="124" ry="17" fill="none" stroke="#d6b9a8" stroke-opacity=".55" stroke-width="1"/>';
    const count=$('#flowerCount');
    if(count) count.textContent=String(total).padStart(2,'0')+' / 05 BLOOMS';
    $$('.flower-option').forEach(button=>{
      const amount=selected.filter(name=>name===button.dataset.flower).length;
      button.classList.toggle('is-selected',amount>0);
      button.setAttribute('aria-pressed',String(amount>0));
      button.disabled=total>=5;
      const action=$('.option-action',button);
      if(action) action.textContent=total>=5?'VASE IS FULL':amount?'ADD ANOTHER · '+amount:'ADD +';
    });
    const foot=$('#pickerFoot');
    if(foot) foot.textContent=total===5?'Your little bouquet is complete.':(5-total)+' more bloom'+(5-total===1?'':'s')+' to arrange';
    const empty=$('#canvasEmpty');
    if(empty) empty.hidden=total>0;
  }
  $$('.flower-option').forEach(button=>{
    const art=$('[data-flower-art]',button);
    if(art) art.innerHTML=cardBloom(button.dataset.flower);
    button.addEventListener('click',()=>{
      if(selected.length>=5)return;
      selected.push(button.dataset.flower);
      renderBouquet();
    });
  });
  $('#clearBouquet')?.addEventListener('click',()=>{selected.length=0;renderBouquet();});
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

  // The gift is the only memory-film reveal; soundtrack remains separate.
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