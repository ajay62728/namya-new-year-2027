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

  // Self-contained botanical SVGs: no external flower image files required.
  const selected=[];
  const bouquetPositions={
    1:[{x:360,y:112,a:0}],
    2:[{x:320,y:132,a:-9},{x:400,y:132,a:9}],
    3:[{x:292,y:148,a:-13},{x:360,y:104,a:0},{x:428,y:148,a:13}],
    4:[{x:278,y:154,a:-17},{x:330,y:126,a:-7},{x:390,y:126,a:7},{x:442,y:154,a:17}],
    5:[{x:266,y:162,a:-19},{x:312,y:132,a:-10},{x:360,y:105,a:0},{x:408,y:132,a:10},{x:454,y:162,a:19}]
  };
  const palette={
    rose:{petal:'#bd7180',light:'#f1c3c0',shade:'#814b5a',center:'#c99d63'},
    peony:{petal:'#d99aa5',light:'#f6d8d1',shade:'#a65f73',center:'#d6ad70'},
    calla:{petal:'#e6d8bd',light:'#fff4dc',shade:'#a99a7c',center:'#d4ad72'}
  };
  let flowerGradientIndex=0;
  function flowerHead(name,cx,cy,scale=1){
    const c=palette[name]||palette.rose, id='bloom'+(++flowerGradientIndex);
    const defs='<defs>'+
      '<radialGradient id="'+id+'Petal" cx="32%" cy="22%"><stop stop-color="'+c.light+'"/><stop offset=".58" stop-color="'+c.petal+'"/><stop offset="1" stop-color="'+c.shade+'"/></radialGradient>'+
      '<radialGradient id="'+id+'Gold" cx="35%" cy="25%"><stop stop-color="#f9e4b7"/><stop offset=".55" stop-color="'+c.center+'"/><stop offset="1" stop-color="#94704d"/></radialGradient>'+
      '<linearGradient id="'+id+'Leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b4c1a4"/><stop offset="1" stop-color="#617c68"/></linearGradient>'+
      '</defs>';
    if(name==='calla'){
      return '<g transform="translate('+cx+' '+cy+') scale('+scale+')">'+defs+
        '<path d="M-4 39C-7 10-25-13-16-42C-10-61 15-64 26-44C39-20 13 8 4 39C2 45-2 45-4 39Z" fill="url(#'+id+'Petal)" stroke="#fff2dc" stroke-width="2.1"/>'+
        '<path d="M-5 38C-2 9 8-19 19-45C12-13 5 15 2 39" fill="none" stroke="#fff9e9" stroke-opacity=".72" stroke-width="2.2"/>'+
        '<path d="M-10 35Q-18 5-11-20" fill="none" stroke="'+c.shade+'" stroke-opacity=".3" stroke-width="1.5"/>'+
        '<path d="M0 36Q-1 4 5-30" fill="none" stroke="#b88c56" stroke-width="4" stroke-linecap="round"/>'+
        '<path d="M5-30l-4-9 9 5Z" fill="url(#'+id+'Gold)"/>'+
        '</g>';
    }
    if(name==='peony'){
      let petals='';
      const layers=[{n:10,rx:12,ry:24,cy:-22,offset:0},{n:8,rx:11,ry:20,cy:-16,offset:22},{n:6,rx:9,ry:15,cy:-10,offset:45}];
      layers.forEach((layer,k)=>{for(let i=0;i<layer.n;i++){
        const angle=i*360/layer.n+layer.offset;
        petals+='<ellipse cx="0" cy="'+layer.cy+'" rx="'+layer.rx+'" ry="'+layer.ry+'" transform="rotate('+angle+')" fill="url(#'+id+'Petal)" stroke="'+c.light+'" stroke-opacity=".55" stroke-width="1.25"/>';
      }});
      return '<g transform="translate('+cx+' '+cy+') scale('+scale+')">'+defs+petals+
        '<circle r="9" fill="url(#'+id+'Gold)"/><circle r="4" fill="#f8e5bc"/>'+
        '<g fill="#d7b77d"><circle cx="-13" cy="-5" r="1.5"/><circle cx="14" cy="-7" r="1.5"/><circle cx="3" cy="13" r="1.5"/><circle cx="-7" cy="12" r="1.4"/></g>'+
        '</g>';
    }
    let petals='';
    for(let i=0;i<3;i++){
      const angle=i*120;
      petals+='<path d="M0 13C-12 5-20-10-14-29C-10-43 1-48 10-39C20-29 15-9 0 13Z" transform="rotate('+angle+')" fill="url(#'+id+'Petal)" stroke="'+c.light+'" stroke-opacity=".75" stroke-width="1.4"/>';
      petals+='<path d="M0 8Q-4-14 2-35" transform="rotate('+angle+')" fill="none" stroke="#fff5e8" stroke-opacity=".62" stroke-width="1.5"/>';
    }
    return '<g transform="translate('+cx+' '+cy+') scale('+scale+')">'+defs+petals+
      '<circle r="7" fill="url(#'+id+'Gold)"/><circle r="2.3" fill="#f9e7bd"/>'+
      '</g>';
  }
  function flowerIcon(name){
    return '<svg viewBox="0 0 100 112" aria-hidden="true"><g transform="translate(50 52)">'+flowerHead(name,0,0,.78).replace('<g transform="translate(0 0) scale(0.78)">','<g transform="scale(.78)">')+'</g></svg>';
  }
  // Populate all flower artwork with inline SVG so it works even if assets fail to load.
  $$('[data-flower-art]').forEach(el=>{el.innerHTML=flowerIcon(el.dataset.flowerArt);});
  $$('.hero-flower').forEach(el=>{
    const name=['flower-rose','flower-peony','flower-calla'].find(v=>el.classList.contains(v))?.replace('flower-','')||'rose';
    el.innerHTML=flowerIcon(name);
  });
  function renderBouquet(){
    const svg=$('#bouquetArtwork');
    if(!svg)return;
    const total=selected.length,positions=bouquetPositions[total]||[];
    let plants='';
    selected.forEach((name,index)=>{
      const p=positions[index],x=p.x,y=p.y;
      const stemTop=y+28;
      plants+='<g class="plant-art" transform="rotate('+p.a+' '+x+' 332)"><path class="stem-line" d="M'+x+' 350 Q'+(x-5)+' 260 '+x+' '+stemTop+'" fill="none" stroke="#82977b" stroke-width="5" stroke-linecap="round"/><path class="leaf" d="M'+x+' 278 Q'+(x-48)+' 246 '+(x-42)+' 286 Q'+(x-24)+' 300 '+x+' 278Z" fill="#8fa58a" stroke="#b6c5a7" stroke-opacity=".4"/><path class="leaf" d="M'+x+' 238 Q'+(x+44)+' 205 '+(x+38)+' 247 Q'+(x+20)+' 260 '+x+' 238Z" fill="#81977d" stroke="#b6c5a7" stroke-opacity=".4"/>'+flowerHead(name,x,y,0.78)+'</g>';
    });
    const vase='<g class="vase-illustration" filter="url(#jarShadow)"><path d="M238 316C240 298 286 287 360 287C434 287 480 298 482 316L469 401C465 432 418 448 360 451C302 448 255 432 251 401Z" fill="url(#jarGlass)" stroke="#efcfb6" stroke-opacity=".76" stroke-width="2"/><path d="M250 319C267 329 301 336 360 337C419 336 453 329 470 319" fill="none" stroke="#ffe9d8" stroke-opacity=".7" stroke-width="2.4"/><path d="M262 330C266 375 271 407 292 427" fill="none" stroke="#fff0e2" stroke-opacity=".58" stroke-width="6" stroke-linecap="round"/><path d="M457 332C452 378 445 408 428 428" fill="none" stroke="#f4d7c3" stroke-opacity=".42" stroke-width="3.4" stroke-linecap="round"/><path d="M285 433C321 447 399 447 435 433" fill="none" stroke="#ffe8d7" stroke-opacity=".55" stroke-width="2"/><ellipse cx="360" cy="315" rx="123" ry="17" fill="#352721" fill-opacity=".78" stroke="#f5dece" stroke-opacity=".86" stroke-width="3"/><ellipse cx="360" cy="315" rx="113" ry="10" fill="#a88a75" fill-opacity=".24" stroke="#d9b9a5" stroke-opacity=".58" stroke-width="1"/></g>';
    const ribbon='<g class="jar-ribbon"><path d="M264 345C309 358 411 358 456 345" fill="none" stroke="url(#satinRibbon)" stroke-width="12" stroke-linecap="round"/><path d="M264 342C309 355 411 355 456 342" fill="none" stroke="#f1d0b0" stroke-opacity=".48" stroke-width="1.8"/><path d="M358 348C331 320 300 328 315 351C327 367 346 360 360 350C376 362 395 367 407 351C421 328 388 320 362 348Z" fill="url(#satinRibbon)" stroke="#ead0b4" stroke-width="1.4"/><circle cx="360" cy="350" r="7" fill="#e7c6a2" stroke="#fff0dc" stroke-width="1.2"/></g>';
    svg.innerHTML='<defs><linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fce7d7" stop-opacity=".4"/><stop offset=".13" stop-color="#9c7763" stop-opacity=".16"/><stop offset=".46" stop-color="#ead1be" stop-opacity=".22"/><stop offset=".82" stop-color="#775547" stop-opacity=".24"/><stop offset="1" stop-color="#f7ddc9" stop-opacity=".38"/></linearGradient><linearGradient id="satinRibbon" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3d5b3"/><stop offset=".42" stop-color="#b88965"/><stop offset=".72" stop-color="#e5bd98"/><stop offset="1" stop-color="#93684f"/></linearGradient><filter id="jarShadow" x="-30%" y="-25%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur"/><feOffset dy="8" result="offset"/><feComponentTransfer><feFuncA type="linear" slope=".25"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+plants+vase+ribbon+'<path d="M238 316C240 298 286 287 360 287C434 287 480 298 482 316" fill="none" stroke="#fff0df" stroke-opacity=".82" stroke-width="2.6"/>';
    const count=$('#flowerCount');
    if(count)count.textContent=String(total).padStart(2,'0')+' / 05 BLOOMS';
    $$('.flower-option').forEach(button=>{
      const amount=selected.filter(name=>name===button.dataset.flower).length;
      button.classList.toggle('is-selected',amount>0);
      button.setAttribute('aria-pressed',String(amount>0));
      button.disabled=total>=5;
      const action=$('.option-action',button);
      if(action)action.textContent=total>=5?'VASE IS FULL':amount?'ADD ANOTHER · '+amount:'ADD +';
    });
    const foot=$('#pickerFoot');
    if(foot)foot.textContent=total===5?'Your little bouquet is complete.':(5-total)+' more bloom'+(5-total===1?'':'s')+' to arrange';
    const empty=$('#canvasEmpty');
    if(empty)empty.hidden=total>0;
  }

  $$('.flower-option').forEach(button=>{
    button.addEventListener('click',()=>{
      if(selected.length>=5)return;
      selected.push(button.dataset.flower);
      renderBouquet();
    });
  });
  $('#clearBouquet')?.addEventListener('click',()=>{
    selected.length=0;
    renderBouquet();
  });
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