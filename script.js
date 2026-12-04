(() => {
  const $ = (s) => document.querySelector(s);
  const intro = $('#intro');
  const enter = () => { intro.classList.add('is-gone'); document.body.classList.add('entered'); };
  $('#enterBtn').addEventListener('click', enter);
  // Keep the page accessible if scripting or the intro animation is interrupted.
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !intro.classList.contains('is-gone')) enter(); });

  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const countIds = ['days', 'hours', 'minutes', 'seconds'];
  function updateCountdown() {
    const remaining = Math.max(0, target - Date.now());
    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining % 86400000) / 3600000),
      Math.floor((remaining % 3600000) / 60000),
      Math.floor((remaining % 60000) / 1000)
    ];
    countIds.forEach((id, i) => { const node = $('#' + id); if (node) node.textContent = String(values[i]).padStart(2, '0'); });
    if (remaining === 0) $('#countMessage').textContent = 'WELCOME TO 2027';
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const colors = ['#e4c9a0', '#c88983', '#e0bd68', '#b4c29d', '#c2a8ce'];
  const chosen = [];
  function flowerMarkup(color, index) {
    const bend = [-25, -13, 0, 13, 25][index];
    return '<svg viewBox="0 0 70 190" role="img" aria-label="A flower"><path d="M35 190 Q ' + (35 + bend) + ' 105 35 28" fill="none" stroke="#829a7c" stroke-width="2.2"/><path d="M35 132 Q8 105 8 128 Q22 151 35 132 M35 153 Q62 126 62 149 Q49 169 35 153" fill="#829a7c" opacity=".85"/><g transform="translate(35 29)"><ellipse rx="9" ry="19" cy="-11" fill="' + color + '"/><ellipse rx="9" ry="19" cy="-11" fill="' + color + '" transform="rotate(60)"/><ellipse rx="9" ry="19" cy="-11" fill="' + color + '" transform="rotate(120)"/><ellipse rx="9" ry="19" cy="-11" fill="' + color + '" transform="rotate(180)"/><ellipse rx="9" ry="19" cy="-11" fill="' + color + '" transform="rotate(240)"/><ellipse rx="9" ry="19" cy="-11" fill="' + color + '" transform="rotate(300)"/><circle r="7" fill="#e9d29d"/></g></svg>';
  }
  function renderGarden() {
    const stage = $('#bouquet');
    stage.innerHTML = '';
    if (!chosen.length) {
      stage.innerHTML = '<div class="empty-bouquet"><span>YOUR LITTLE GARDEN</span><b>Waiting to<br>take root.</b><small>CHOOSE A BLOOM →</small></div>';
    } else {
      chosen.forEach((flowerIndex, position) => {
        const stem = document.createElement('div');
        stem.className = 'stem';
        stem.style.animationDelay = (position * 0.12) + 's';
        stem.innerHTML = flowerMarkup(colors[flowerIndex], position);
        stage.appendChild(stem);
      });
    }
    $('#flowerCount').textContent = chosen.length + ' / 5 BLOOMS';
    document.querySelectorAll('.flower-option').forEach((button, index) => {
      const active = chosen.includes(index);
      button.classList.toggle('selected', active);
      button.querySelector('i').textContent = active ? '✓' : '+';
      button.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.flower-option').forEach((button, index) => {
    button.addEventListener('click', () => {
      const at = chosen.indexOf(index);
      if (at >= 0) chosen.splice(at, 1);
      else if (chosen.length < 5) chosen.push(index);
      renderGarden();
    });
  });
  $('#clearGarden').addEventListener('click', () => { chosen.splice(0); renderGarden(); });

  document.querySelectorAll('.wish-item').forEach((item) => {
    item.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.wish-item').forEach((other) => {
        other.classList.remove('open');
        other.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        item.setAttribute('aria-expanded', 'true');
      }
    });
    item.setAttribute('aria-expanded', 'false');
  });

  const wishForm = $('#wishForm');
  wishForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#wishInput');
    const wish = input.value.trim();
    if (!wish) { input.focus(); return; }
    $('#wishOutput').textContent = '“' + wish + '” — may it find its way.';
    input.value = '';
    const finale = $('.finale');
    for (let i = 0; i < 24; i++) {
      const spark = document.createElement('span');
      spark.className = 'wish-spark';
      spark.style.left = (8 + Math.random() * 84) + '%';
      spark.style.top = (20 + Math.random() * 60) + '%';
      spark.style.setProperty('--dx', ((Math.random() - .5) * 150) + 'px');
      spark.style.setProperty('--dy', ((Math.random() - .5) * 150) + 'px');
      finale.appendChild(spark);
      window.setTimeout(() => spark.remove(), 1800);
    }
  });

  const song = $('#song');
  const record = $('.record');
  const audioHint = $('#audioHint');
  song.addEventListener('play', () => { record.classList.add('playing'); audioHint.textContent = 'NOW PLAYING'; });
  song.addEventListener('pause', () => { record.classList.remove('playing'); audioHint.textContent = 'A LITTLE MOMENT, JUST FOR YOU'; });
  song.addEventListener('error', () => { audioHint.textContent = 'ADD namya-new-year-song.mp3 TO THE ASSETS FOLDER'; });

  const video = $('#memoryVideo');
  video.addEventListener('error', () => { video.hidden = true; });
  // Reveal the film player only when its media file can actually load.
  video.addEventListener('loadedmetadata', () => { $('.film-placeholder').hidden = true; video.hidden = false; });
  video.load();

  // Subtle reveal on scroll; content remains visible if IntersectionObserver is unavailable.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.section-label,.heading,.eyebrow,.count-card,.atelier,.gallery-card,.letter-paper,.film-frame,.player-card').forEach((node) => {
      node.classList.add('reveal-item');
      observer.observe(node);
    });
  }
})();