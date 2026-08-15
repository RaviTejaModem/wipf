// script.js: opening particle system, timed reveals, click-to-enter
(function(){
  const opening = document.getElementById('opening');
  const monogram = document.getElementById('monogram');
  const enterBtn = document.getElementById('enterBtn');
  const particlesCanvas = document.getElementById('particles');
  const main = document.getElementById('main');

  // Respect reduced motion
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Timed reveal sequence per spec
  function startSequence(){
    // 0-1s: particles start (already running)
    setTimeout(()=> opening.classList.add('show-diya'), 1000);
    // 2-3s: show monogram
    setTimeout(()=> opening.classList.add('show-monogram'), 2200);
    // 3-4s: show line1
    setTimeout(()=> opening.classList.add('show-line1'), 3200);
    // 4-5s: show line2
    setTimeout(()=> opening.classList.add('show-line2'), 4200);
    // 5+: pulse button
    setTimeout(()=> opening.classList.add('pulse'), 5200);
  }

  // Click to enter logic
  function enterTransition(){
    // Trigger background wedding audio if paused
    if (window.__playBgWeddingSong) {
      window.__playBgWeddingSong();
    }
    // quick glow effect
    opening.classList.add('entering');
    // allow the fade and scale to complete, then hide opening and show main
    setTimeout(()=>{
      opening.style.display = 'none';
      main.hidden = false;
      main.setAttribute('tabindex','-1');
      main.focus();
      // start invitation reveal sequence after entering
      runInvitationSequence();
    },900);
  }

  monogram.addEventListener('click', enterTransition);
  enterBtn.addEventListener('click', enterTransition);

  // keyboard support
  monogram.addEventListener('keydown', (e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); enterTransition();}});
  enterBtn.addEventListener('keydown', (e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); enterTransition();}});

  // Particle system (subtle gold particles)
  const ctx = particlesCanvas.getContext && particlesCanvas.getContext('2d');
  let w, h, particles=[];

  function resize(){
    const dpr = window.devicePixelRatio || 1;
    w = particlesCanvas.width = Math.floor(opening.clientWidth * dpr);
    h = particlesCanvas.height = Math.floor(opening.clientHeight * dpr);
    particlesCanvas.style.width = opening.clientWidth + 'px';
    particlesCanvas.style.height = opening.clientHeight + 'px';
    if(!reduceMotion) initParticles();
  }

  function initParticles(){
    particles = [];
    const count = Math.round((w*h) / 90000); // tune density
    for(let i=0;i<count;i++){
      particles.push({
        x: Math.random()*w,
        y: Math.random()*h,
        vx: (Math.random()-0.5)*0.15,
        vy: -Math.random()*0.25 - 0.02,
        r: Math.random()*1.6 + 0.4,
        alpha: Math.random()*0.7 + 0.15
      });
    }
  }

  let rafId;
  function render(){
    if(!ctx) return;
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.35, Math.max(w, h) * 0.7);
    grad.addColorStop(0, 'rgba(201,162,74,0.08)');
    grad.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,w,h);

    for(let p of particles){
      p.x += p.vx * (window.devicePixelRatio||1);
      p.y += p.vy * (window.devicePixelRatio||1);
      if(p.y < -10) p.y = h + 10;
      if(p.x < -10) p.x = w + 10;
      if(p.x > w + 10) p.x = -10;
      ctx.beginPath();
      ctx.fillStyle = `rgba(201,162,74,${p.alpha})`;
      ctx.arc(p.x, p.y, p.r * (window.devicePixelRatio||1), 0, Math.PI*2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(render);
  }

  // initialize opening particles canvas
  window.addEventListener('resize', resize);
  resize();
  if(!reduceMotion) render();

  // Play Ganesha intro (then start the opening sequence). If reduced motion or intro not present, run startSequence immediately.
  const ganeshaIntroEl = document.getElementById('ganeshaIntro');
  // track via sessionStorage so intro runs once per session
  let ganeshaPlayed = !!sessionStorage.getItem('ganeshaIntroPlayed');
  function playGaneshaIntro(){
    if(ganeshaPlayed){ startSequence(); return; }
    ganeshaPlayed = true;
    try{ sessionStorage.setItem('ganeshaIntroPlayed','1'); }catch(e){}
    if(!ganeshaIntroEl || reduceMotion){ startSequence(); return; }

    const img = document.getElementById('ganeshaImage');
    const canvas = document.getElementById('ganeshaParticles');
    const ctxG = canvas && canvas.getContext ? canvas.getContext('2d') : null;

    // size canvas to viewport
    function sizeCanvas(){ if(!canvas) return; const dpr = window.devicePixelRatio||1; canvas.width = Math.floor(window.innerWidth * dpr); canvas.height = Math.floor(window.innerHeight * dpr); canvas.style.width = window.innerWidth + 'px'; canvas.style.height = window.innerHeight + 'px'; if(ctxG) ctxG.setTransform(dpr,0,0,dpr,0,0); }
    sizeCanvas(); window.addEventListener('resize', sizeCanvas);

    // create light gold dust particles for intro
    const isMobile = Math.min(window.innerWidth, window.innerHeight) < 700;
    const pCount = isMobile ? 12 : 18;
    const particlesIntro = [];
    function rand(min,max){ return Math.random()*(max-min)+min; }
    for(let i=0;i<pCount;i++){
      particlesIntro.push({
        x: rand(0, window.innerWidth),
        y: rand(-window.innerHeight*0.6, window.innerHeight),
        vx: rand(-0.25,0.25),
        vy: rand(0.12,0.6),
        r: rand(1,6),
        alpha: rand(0.12,0.9),
        type: Math.random()<0.12 ? 'petal' : 'dot'
      });
    }

    let introRAF = null;
    function renderIntro(){
      if(!ctxG) return;
      ctxG.clearRect(0,0,canvas.width,canvas.height);
      // draw subtle vignette over maroon backdrop
      for(let p of particlesIntro){
        p.x += p.vx; p.y += p.vy;
        if(p.y > window.innerHeight + 40) { p.y = rand(-80, -10); p.x = rand(0, window.innerWidth); }
        // avoid drawing inside Ganesha central area
        let avoid = false;
        if(img && img.getBoundingClientRect){ const r = img.getBoundingClientRect(); const cx = r.left + r.width/2; const cy = r.top + r.height/2; const rad = Math.max(r.width, r.height) * 0.42; const dx = p.x - cx; const dy = p.y - cy; if((dx*dx + dy*dy) < rad*rad) avoid = true; }
        if(avoid) continue;
        ctxG.globalAlpha = p.alpha * 0.95;
        if(p.type === 'dot'){
          ctxG.fillStyle = 'rgba(201,162,74,0.95)'; ctxG.beginPath(); ctxG.arc(p.x, p.y, p.r*0.5,0,Math.PI*2); ctxG.fill();
        } else {
          ctxG.fillStyle = 'rgba(255,230,170,0.95)'; ctxG.beginPath(); ctxG.ellipse(p.x, p.y, p.r*1.1, p.r*0.6, Math.PI*0.12, 0, Math.PI*2); ctxG.fill();
        }
      }
      introRAF = requestAnimationFrame(renderIntro);
    }

    // start particles immediately
    if(ctxG) renderIntro();

    // STEP 1: darkness (0 - 700ms) — particles visible, no text, no glow
    // STEP 2: divine glow expand
    setTimeout(()=>{ ganeshaIntroEl.classList.add('glow'); }, 700);

    // STEP 3: reveal Ganesha image (start ~900ms)
    const revealDelay = 900;
    setTimeout(()=>{
      ganeshaIntroEl.classList.add('reveal');
    }, revealDelay);

    // After image animates (approx 1900ms), do a single subtle aura pulse (no OM or text)
    const imageAnim = 1900;
    setTimeout(()=>{
      // a subtle aura pulse shortly after reveal
      ganeshaIntroEl.classList.add('pulse-aura');
      setTimeout(()=> ganeshaIntroEl.classList.remove('pulse-aura'), 900);
    }, revealDelay + imageAnim);

    // HOLD for ~1.5s after text shown, then transition out
    const holdAfterText = 1500;
    setTimeout(()=>{
      // begin exit fade
      ganeshaIntroEl.classList.add('exit');
      // gently move particles upward/outward before stopping
      if(introRAF) cancelAnimationFrame(introRAF);
      if(ctxG) {
        // fade canvas out
        canvas.style.transition = 'opacity 900ms ease'; canvas.style.opacity = '0';
      }
      // after fade, remove element and start main opening
      setTimeout(()=>{
        try{ if(ganeshaIntroEl && ganeshaIntroEl.parentNode) ganeshaIntroEl.parentNode.removeChild(ganeshaIntroEl); }catch(e){}
        try{ if(canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); }catch(e){}
        startSequence();
      }, 920);
    }, revealDelay + imageAnim + 260 + holdAfterText);

    // safety fallback: on first pointerdown ensure sequence proceeds if something blocked
    function onFirst(){
      if (window.__playBgWeddingSong) {
        window.__playBgWeddingSong();
      }
      if(!ganeshaPlayed) return;
      try{ startSequence(); }catch(e){}
      window.removeEventListener('pointerdown', onFirst);
    }
    window.addEventListener('pointerdown', onFirst, {once:true});
  }

  // start intro immediately
  playGaneshaIntro();

  function normalizeAssetPath(src){
    if(!src) return '';
    const trimmed = src.trim();
    if(!trimmed || /^data:|^blob:|^https?:\/\//i.test(trimmed)) return trimmed;
    if(trimmed.startsWith('./') || trimmed.startsWith('../')) return trimmed;
    return trimmed.replace(/\\/g, '/');
  }

  // Preload key images (gallery + event images) to ensure they are ready when shown
  function preloadImages(list){
    if(!list || !list.length) return;
    list.forEach(src=>{
      const safeSrc = normalizeAssetPath(src);
      if(!safeSrc) return;
      try{
        const im = new Image();
        im.onload = ()=>{ console.log('preloaded image', safeSrc, im.naturalWidth, im.naturalHeight); };
        im.onerror = (e)=>{ console.warn('preload failed for missing asset:', safeSrc, e); };
        im.src = safeSrc.startsWith('./') || safeSrc.startsWith('../') || safeSrc.startsWith('/') ? safeSrc : ('./' + safeSrc);
      }catch(e){ console.error('preload exception', safeSrc, e); }
    });
  }

  // gather gallery files and event images for preloading
  try{
    const galleryEls = [
      'file_0000000061ec8211b2cd4a7331cbbb3b.png',
      'file_00000000377c8208a57b119bc93ee333.png',
      'file_00000000de50821197615ac956a410ac.png',
      'file_000000004f4882119c56bc2c637c48db.png',
      'file_000000007c04820886831d5367f6e8bc.png',
      'file_00000000ae188208b19b3fc533494365.png',
      'file_0000000063808208bdd4e40be1bccb48.png',
      'file_00000000252c8211b7fd028ed1e43587.png',
      'file_00000000ec2c8208ab1592d21a5cd220.png'
    ];
    const eventImgs = Array.from(document.querySelectorAll('.event-img')).map(i=> i.getAttribute('src') ).filter(Boolean);
    preloadImages(galleryEls.concat(eventImgs));
  }catch(e){/* ignore */}

  // Helper: handle missing images by toggling .noimg on parent
  function setupImageFallback(id){
    const img = document.getElementById(id);
    if(!img) return;
    const markMissing = ()=>{
      console.warn('Missing asset:', img.getAttribute('src') || img.src || '(unknown path)');
      const p = img.parentNode;
      img.style.display = 'none';
      if(p) p.classList.add('noimg');
    };
    img.addEventListener('error', markMissing);
    img.addEventListener('load', ()=>{
      if(img.naturalWidth === 0){ markMissing(); }
    });
  }

  setupImageFallback('groomImg');
  setupImageFallback('brideImg');
  setupImageFallback('coupleImg');

  document.querySelectorAll('.event-img, #venueImg').forEach((img)=>{
    const markMissing = ()=>{
      console.warn('Missing asset:', img.getAttribute('src') || img.src || '(unknown path)');
      const wrap = img.closest('.event-visual, .venue-visual');
      if(wrap) wrap.classList.add('noimg');
      img.style.display = 'none';
    };
    img.addEventListener('error', markMissing);
    img.addEventListener('load', ()=>{ if(img.naturalWidth === 0) markMissing(); });
  });

  // Invitation reveal sequence
  function runInvitationSequence(){
    const family = document.getElementById('family');
    const groom = document.getElementById('groom');
    const bride = document.getElementById('bride');
    const couple = document.getElementById('couple');
    const scrollIndicator = document.getElementById('scrollIndicator');
    const journey = document.getElementById('journey');
    const celebrationsIntro = document.getElementById('celebrationsIntro');

    if(reduceMotion){
      family.classList.add('visible');
      groom.classList.add('visible');
      bride.classList.add('visible');
      couple.classList.add('visible');
      scrollIndicator.classList.add('show');
      return;
    }

    // Do NOT force-scroll the page; just reveal sections gracefully.

    // Family reveal
    setTimeout(()=>{
      family.classList.add('visible');
    },200);

    // After family, reveal groom
    setTimeout(()=>{
      groom.classList.add('visible');
    },3200);

    // After groom, reveal bride
    setTimeout(()=>{
      bride.classList.add('visible');
    },6400);

    // After bride, reveal couple
    setTimeout(()=>{
      couple.classList.add('visible');
    },9600);

    // Show scroll indicator
    setTimeout(()=>{
      scrollIndicator.classList.add('show');
    },11200);

    // After couple reveal, transition into Journey automatically (no forced scroll)
    setTimeout(()=>{
      if(journey){ journey.classList.add('visible'); }
    },12400);

    // After journey, reveal Celebrations intro (no forced scroll)
    setTimeout(()=>{
      if(celebrationsIntro){ celebrationsIntro.classList.add('visible'); }
    },14800);

    // Set up observer to reveal event sections when scrolled
    observeSections();
  }

  // IntersectionObserver for event reveal and timeline activation
  function observeSections(){
    const sections = document.querySelectorAll('.section');
    const opts = {root:null,rootMargin:'0px',threshold:0.48};
    const timelineDots = [];
    const timelineEl = createTimeline();

    function onChange(entries){
      entries.forEach(entry=>{
        const el = entry.target;
        if(entry.isIntersecting){
          el.classList.add('visible');
          // if this is an event, mark timeline
          if(el.classList.contains('event')){
            const id = el.id;
            activateTimelineDot(id);
          }
          // start countdown when countdown section becomes visible
          if(el.id === 'countdown'){
            startCountdownOnce();
          }
        }
      });
    }
    const obs = new IntersectionObserver(onChange, opts);
    sections.forEach(s=>obs.observe(s));

    function createTimeline(){
      // add a decorative timeline for desktop
      if(document.getElementById('timeline')) return document.getElementById('timeline');
      const t = document.createElement('div'); t.id='timeline'; t.className='timeline';
      const line = document.createElement('div'); line.className='line';
      t.appendChild(line);
      document.body.appendChild(t);
      return t;
    }

    function activateTimelineDot(sectionId){
      // find or create a dot for this section
      const t = document.getElementById('timeline'); if(!t) return;
      // create dots lazily from known order
      const order = ['journey','event-haldi','event-mehendi','event-reception','event-wedding'];
      t.innerHTML = '';
      order.forEach(name=>{
        const dot = document.createElement('div'); dot.className='dot';
        if(name === 'journey') dot.title = 'Engagement';
        else if(name === 'event-haldi') dot.title = 'Haldi';
        else if(name === 'event-mehendi') dot.title = 'Mehendi';
        else if(name === 'event-reception') dot.title = 'Reception';
        else if(name === 'event-wedding') dot.title = 'Wedding';
        if(name === sectionId) dot.classList.add('active');
        t.appendChild(dot);
      });
    }
  }

  // Countdown implementation
  let countdownStarted = false;
  function startCountdownOnce(){
    if(countdownStarted) return; countdownStarted = true;
    const target = new Date(2026,7,30,9,45,0); // Aug is month 7
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minsEl = document.getElementById('minutes');
    const secsEl = document.getElementById('seconds');
    const countdownSection = document.getElementById('countdown');

    function update(){
      const now = new Date();
      let diff = Math.floor((target - now) / 1000);
      if(diff <= 0){
        // stop and show final message
        daysEl.textContent = '--'; hoursEl.textContent='--'; minsEl.textContent='--'; secsEl.textContent='--';
        const inner = countdownSection.querySelector('.countdown-inner');
        if(inner){ inner.innerHTML = '<div class="countdown-over"><div class="over-title">THE WAIT IS OVER</div></div>'; }
        clearInterval(timerId);
        // after a short pause, reveal venue intro visually (do not force-scroll)
        setTimeout(()=>{ const vi = document.getElementById('venueIntro'); if(vi) vi.classList.add('visible'); },1200);
        return;
      }
      const days = Math.floor(diff / 86400); diff %= 86400;
      const hours = Math.floor(diff / 3600); diff %= 3600;
      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      daysEl.textContent = String(days).padStart(2,'0');
      hoursEl.textContent = String(hours).padStart(2,'0');
      minsEl.textContent = String(minutes).padStart(2,'0');
      secsEl.textContent = String(seconds).padStart(2,'0');
    }
    update();
    const timerId = setInterval(update,1000);
  }

  // Venue image fallback
  const venueImg = document.getElementById('venueImg');
  if(venueImg){
    venueImg.addEventListener('error', ()=>{ const wrap = venueImg.parentNode; if(wrap) wrap.classList.add('noimg'); });
    venueImg.addEventListener('load', ()=>{ if(venueImg.naturalWidth===0){ const wrap = venueImg.parentNode; if(wrap) wrap.classList.add('noimg'); }});
  }

  /* ----------------------- GALLERY ----------------------- */
  function initGallery(){
    const gallery = document.getElementById('verticalGallery'); if(!gallery) return;

    // Build unique gallery: remove exact-path duplicates, then visual duplicates, then rebuild DOM.
    (async function buildUniqueGallery(){
      const origImgs = Array.from(gallery.querySelectorAll('img')).map(i=>i.getAttribute('src')).filter(Boolean);
      const abs = origImgs.map(s=>{ try{ return new URL(s, document.baseURI).href; }catch(e){ return s; } });

      const seen = new Set(); const uniques = [];
      for(const h of abs){ if(!seen.has(h)){ seen.add(h); uniques.push(h); } else { console.warn('Removed exact duplicate path from gallery:', h); } }

      const canvas = document.createElement('canvas'); const ctx = canvas.getContext && canvas.getContext('2d');
      const hashes = new Map(); const finalList = [];
      canvas.width = 64; canvas.height = 64;
      for(const href of uniques){
        try{
          const img = await new Promise((res, rej)=>{ const im = new Image(); im.crossOrigin='anonymous'; im.onload = ()=>res(im); im.onerror = ()=>rej(im); im.src = href; });
          if(!ctx){ finalList.push(href); continue; }
          ctx.clearRect(0,0,64,64);
          ctx.drawImage(img,0,0,64,64);
          const data = ctx.getImageData(0,0,64,64).data;
          let s=0; for(let i=0;i<data.length;i+=4){ const r=data[i], g=data[i+1], b=data[i+2]; const lum = (0.2126*r + 0.7152*g + 0.0722*b)|0; s = (s + lum) & 0xFFFFFFFF; }
          const h = s.toString(16);
          if(hashes.has(h)){ console.warn('Removed visually duplicate image (matching hash):', href, 'matches', hashes.get(h)); continue; }
          hashes.set(h, href); finalList.push(href);
        }catch(e){ console.warn('Could not load image for visual dedupe, keeping path:', href); finalList.push(href); }
      }

      gallery.innerHTML = '';
      finalList.forEach((href, idx)=>{
        const fig = document.createElement('figure'); fig.className = 'vg-item';
        const im = document.createElement('img'); im.setAttribute('src', href); im.alt = `Gallery ${idx+1}`; im.addEventListener('error', ()=>console.error('VG IMAGE FAILED TO LOAD:', href));
        const cap = document.createElement('figcaption'); cap.className = 'vg-caption'; cap.textContent = String(idx+1).padStart(2,'0');
        fig.appendChild(im); fig.appendChild(cap); gallery.appendChild(fig);
      });

      const items = Array.from(gallery.querySelectorAll('.vg-item'));
      items.forEach((it, idx)=>{ const img = it.querySelector('img'); if(img){ img.style.visibility = 'visible'; img.style.display = 'block'; } if(img && img.complete){ console.log('VG image complete on load:', idx+1, img.src, img.naturalWidth); } });
      const obs = new IntersectionObserver((entries, observer)=>{ entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('reveal'); observer.unobserve(en.target); } }); }, {threshold:0.25});
      items.forEach(it=> obs.observe(it));

      try{ const viewerPhoto = document.querySelector('#finalViewer .photo'); if(viewerPhoto && finalList.length>0){ viewerPhoto.src = finalList[0]; } }catch(e){}
    })();
  }

  // Initialize vertical gallery reveal (enhancement only)
  (function setupVerticalGalleryReveal(){
    const gallery = document.getElementById('verticalGallery'); if(!gallery) return;
    const items = Array.from(gallery.querySelectorAll('.vg-item'));
    // basic preload/logging
    items.forEach((it, idx)=>{
      const img = it.querySelector('img'); if(!img) return;
      img.addEventListener('error', ()=>{ console.error('VG IMAGE FAILED TO LOAD:', img.src); });
      // ensure images are visible by default (progressive enhancement)
      img.style.visibility = img.style.visibility || 'visible'; img.style.display = img.style.display || 'block';
      // preload log
      if(img.complete){ console.log('VG image complete on load:', idx+1, img.src, img.naturalWidth); }
    });

    const obs = new IntersectionObserver((entries, observer)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){ en.target.classList.add('reveal'); observer.unobserve(en.target); }
      });
    }, {threshold: 0.25});
    items.forEach(it=> obs.observe(it));
  })();

  // Final viewer behavior (simple next + crossfade, no external libs)
  (function setupFinalViewer(){
    const viewer = document.getElementById('finalViewer'); if(!viewer) return;
    const photo = viewer.querySelector('.photo');
    // Use the first image from the vertical gallery as the static viewer image
    const first = document.querySelector('#verticalGallery img');
    if(first && first.src){
      // preload and set
      const t = new Image(); t.src = first.src; t.onload = ()=>{ photo.src = first.src; photo.classList.add('viewer-visible'); };
      t.onerror = ()=>{ console.error('Final viewer preload failed for', first.src); };
    } else {
      photo.classList.add('viewer-visible');
    }
  })();

  /* ----------------------- BACKGROUND MUSIC ----------------------- */
  (function setupBackgroundMusic(){
    if (window.__bgMusicInitialized) return;
    window.__bgMusicInitialized = true;

    try {
      // Find or create the single audio element
      let audio = document.getElementById('bgAudio');
      if (!audio) {
        audio = document.createElement('audio');
        audio.id = 'bgAudio';
        audio.src = './merged_audio_0813_2324.mp3';
        audio.preload = 'auto';
        audio.loop = true;
        audio.autoplay = true;
        audio.setAttribute('playsinline', '');
        audio.setAttribute('aria-hidden', 'true');
        audio.style.display = 'none';
        document.body.appendChild(audio);
      } else {
        // Ensure relative path and required attributes
        if (!audio.getAttribute('src')) {
          audio.src = './merged_audio_0813_2324.mp3';
        }
        audio.preload = 'auto';
        audio.loop = true;
        audio.autoplay = true;
        audio.setAttribute('playsinline', '');
      }

      // Audio starts from the beginning at comfortable volume, unmuted
      audio.muted = false;
      audio.volume = 0.75;

      const musicToggle = document.getElementById('musicToggle');
      let userExplicitlyPaused = false;

      // Update button visual state: ON (playing) or OFF (paused)
      function setButtonState(isPlaying) {
        if (!musicToggle) return;
        if (isPlaying) {
          musicToggle.classList.add('is-playing');
          musicToggle.setAttribute('aria-label', 'Pause background music');
          musicToggle.setAttribute('aria-pressed', 'true');
          musicToggle.setAttribute('title', 'Pause background music');
        } else {
          musicToggle.classList.remove('is-playing');
          musicToggle.setAttribute('aria-label', 'Play background music');
          musicToggle.setAttribute('aria-pressed', 'false');
          musicToggle.setAttribute('title', 'Play background music');
        }
      }

      // The music button initially visually shows ON because the default intended state is MUSIC ON
      setButtonState(true);

      // Play helper function
      function playAudio() {
        if (userExplicitlyPaused) return;
        try {
          const promise = audio.play();
          if (promise && typeof promise.then === 'function') {
            promise.then(() => {
              setButtonState(true);
              removeInteractionListeners();
            }).catch(() => {
              // If autoplay policy blocks unmuted autoplay, do NOT switch to OFF icon.
              // Keep default ON state and wait for first user interaction.
              if (!userExplicitlyPaused) {
                setButtonState(true);
              }
            });
          } else {
            setButtonState(true);
          }
        } catch (e) {
          if (!userExplicitlyPaused) {
            setButtonState(true);
          }
        }
      }

      // Audio event listeners
      audio.addEventListener('play', () => {
        setButtonState(true);
        removeInteractionListeners();
      });
      audio.addEventListener('playing', () => {
        setButtonState(true);
        removeInteractionListeners();
      });
      audio.addEventListener('pause', () => {
        if (userExplicitlyPaused) {
          setButtonState(false);
        }
      });
      audio.addEventListener('ended', () => {
        audio.currentTime = 0;
        if (!userExplicitlyPaused) {
          playAudio();
        }
      });
      audio.addEventListener('error', (e) => {
        console.warn('Audio notice:', e);
      });

      // Floating music button manual play/pause toggle
      if (musicToggle) {
        musicToggle.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!audio.paused) {
            userExplicitlyPaused = true;
            try {
              audio.pause();
            } catch (err) {}
            setButtonState(false);
          } else {
            userExplicitlyPaused = false;
            playAudio();
            setButtonState(true);
          }
        });
      }

      // First-interaction listeners if browser blocks unmuted autoplay on initial load
      const interactionEvents = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown', 'scroll', 'wheel'];
      let interactionListenersActive = false;

      function onFirstUserInteraction(e) {
        if (userExplicitlyPaused) {
          removeInteractionListeners();
          return;
        }

        // If the user clicked the toggle button directly, its own listener handles it
        if (musicToggle && e && e.target && (e.target === musicToggle || musicToggle.contains(e.target))) {
          return;
        }

        if (audio.paused) {
          playAudio();
        }
      }

      function attachInteractionListeners() {
        if (interactionListenersActive) return;
        interactionListenersActive = true;
        interactionEvents.forEach((ev) => {
          window.addEventListener(ev, onFirstUserInteraction, { capture: true, passive: true });
          document.addEventListener(ev, onFirstUserInteraction, { capture: true, passive: true });
        });
      }

      function removeInteractionListeners() {
        if (!interactionListenersActive) return;
        interactionListenersActive = false;
        interactionEvents.forEach((ev) => {
          window.removeEventListener(ev, onFirstUserInteraction, { capture: true });
          document.removeEventListener(ev, onFirstUserInteraction, { capture: true });
        });
      }

      // Attach interaction listeners immediately so any user touch/click/scroll starts music
      attachInteractionListeners();

      // Expose globally so opening interactions (monogram, enterBtn, Ganesha screen) can also trigger playback
      window.__playBgWeddingSong = function() {
        if (!userExplicitlyPaused && audio.paused) {
          playAudio();
        }
      };

      // Immediately attempt unmuted autoplay
      playAudio();

      // Also attempt when DOM/window is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', playAudio, { once: true });
      }
      window.addEventListener('load', playAudio, { once: true });

    } catch (e) {
      console.warn('Background music setup notice:', e);
    }
  })();

  /* ----------------------- GLOBAL FALLING PARTICLES ----------------------- */
  (function setupGlobalParticles(){
    if(reduceMotion) return; // skip heavy motion on reduced preference
    const canvas = document.createElement('canvas');
    canvas.className = 'global-particles-canvas';
    canvas.id = 'globalParticles';
    document.body.appendChild(canvas);
    const ctxG = canvas.getContext('2d');
    let W = window.innerWidth, H = window.innerHeight, DPR = window.devicePixelRatio || 1;
    function size(){ W = window.innerWidth; H = window.innerHeight; DPR = window.devicePixelRatio || 1; canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctxG.setTransform(DPR,0,0,DPR,0,0); }
    size(); window.addEventListener('resize', size);

    const isMobile = Math.min(window.innerWidth, window.innerHeight) < 700;
    const maxParticles = isMobile ? 16 : 30;
    const particles = [];

    function rand(min,max){ return Math.random()*(max-min)+min; }

    function createParticle(){
      const typeRoll = Math.random();
      const size = rand(4,18);
      return {
        x: rand(0, W),
        y: rand(-H, 0),
        vx: rand(-0.3, 0.3),
        vy: rand(0.25, 1.2),
        r: size,
        alpha: rand(0.12,0.7),
        rot: rand(0,Math.PI*2),
        drot: rand(-0.02,0.02),
        type: (typeRoll<0.5? 'dot' : (typeRoll<0.75? 'flake' : (typeRoll<0.9? 'petal':'star')))
      };
    }

    for(let i=0;i<maxParticles;i++) particles.push(createParticle());

    let gpRAF;
    function renderGlobal(){
      ctxG.clearRect(0,0,W,H);
      for(let p of particles){
        p.x += p.vx; p.y += p.vy; p.rot += p.drot;
        if(p.y > H + 30){ p.y = rand(-80,-10); p.x = rand(0,W); p.vy = rand(0.25,1.2); p.alpha = rand(0.12,0.7); }
        ctxG.save(); ctxG.globalAlpha = p.alpha;
        if(p.type === 'dot'){
          ctxG.fillStyle = 'rgba(201,162,74,0.9)'; ctxG.beginPath(); ctxG.arc(p.x,p.y,p.r*0.35,0,Math.PI*2); ctxG.fill();
        } else if(p.type === 'flake'){
          ctxG.translate(p.x,p.y); ctxG.rotate(p.rot); ctxG.fillStyle = 'rgba(201,162,74,0.95)'; ctxG.fillRect(-p.r*0.6, -p.r*0.08, p.r*1.2, p.r*0.16);
        } else if(p.type === 'petal'){
          ctxG.translate(p.x,p.y); ctxG.rotate(p.rot); ctxG.fillStyle = 'rgba(201,162,74,0.9)'; ctxG.beginPath(); ctxG.ellipse(0,0,p.r*0.8,p.r*0.45,0,0,Math.PI*2); ctxG.fill();
        } else { // star
          ctxG.fillStyle = 'rgba(255,244,220,0.95)'; ctxG.beginPath(); for(let s=0;s<5;s++){ const a = s*Math.PI*2/5; const rx = Math.cos(a)*p.r*0.6; const ry = Math.sin(a)*p.r*0.6; ctxG.lineTo(rx,ry); } ctxG.closePath(); ctxG.fill();
        }
        ctxG.restore();
      }
      gpRAF = requestAnimationFrame(renderGlobal);
    }

    renderGlobal();

    // golden sweep element
    const sweep = document.createElement('div'); sweep.className='golden-sweep';
    const sweepInner = document.createElement('div'); sweepInner.className='sweep-inner'; sweep.appendChild(sweepInner); document.body.appendChild(sweep);

    // CSS animation for sweepInner will be created dynamically via style rules fallback
    let sweepTimer = null;
    function scheduleSweep(){ if(reduceMotion) return; const t = 8000 + Math.random()*4000; sweepTimer = setTimeout(()=>{ sweep.classList.add('active'); sweepInner.style.animation = 'sweepDown 1200ms ease-out'; setTimeout(()=>{ sweep.classList.remove('active'); sweepInner.style.animation = ''; }, 1200); scheduleSweep(); }, t); }
    // insert keyframes for sweep
    const kf = `@keyframes sweepDown{0%{transform:translateY(-120%) rotate(-6deg);opacity:0}20%{opacity:0.14}100%{transform:translateY(120%) rotate(6deg);opacity:0}}`;
    const styleEl = document.createElement('style'); styleEl.textContent = kf; document.head.appendChild(styleEl);
    scheduleSweep();

    // cleanup on unload
    window.addEventListener('beforeunload', ()=>{ cancelAnimationFrame(gpRAF); clearTimeout(sweepTimer); });
  })();

  /* ----------------------- AUTOMATIC RETURN TO TOP ----------------------- */
  (function setupAutoReturnToTop(){
    // Find the final section dynamically from the existing HTML structure
    const finalSection = document.getElementById('finalMessage') ||
                         document.querySelector('.final-section') ||
                         document.querySelector('main > section:last-of-type') ||
                         document.querySelector('section:last-of-type');
    if (!finalSection) return;

    let countdownTimer = null;
    let isAtFinalSection = false;
    let hasTriggeredForVisit = false;
    let isScrollingToTop = false;
    let scrollAnimId = null;

    // Cubic ease in-out for silky smooth scroll experience
    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function cancelCountdown() {
      if (countdownTimer !== null) {
        clearTimeout(countdownTimer);
        countdownTimer = null;
      }
      isAtFinalSection = false;
      // If the visitor leaves the final section, reset the trigger state so returning starts a fresh countdown
      if (!isScrollingToTop) {
        hasTriggeredForVisit = false;
      }
    }

    function startCountdown() {
      // Do not trigger repeatedly if already scrolling, already triggered for current visit, or timer is active
      if (isScrollingToTop || hasTriggeredForVisit || countdownTimer !== null) return;
      isAtFinalSection = true;

      // Wait exactly 4 seconds (4000ms) once final section is reached
      countdownTimer = setTimeout(() => {
        countdownTimer = null;
        if (isAtFinalSection && !hasTriggeredForVisit && !isScrollingToTop) {
          hasTriggeredForVisit = true;
          smoothScrollToTop();
        }
      }, 4000);
    }

    function smoothScrollToTop() {
      if (isScrollingToTop) return;
      isScrollingToTop = true;

      // Cancel any existing animation frame
      if (scrollAnimId) {
        cancelAnimationFrame(scrollAnimId);
        scrollAnimId = null;
      }

      const startY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      if (startY <= 5) {
        finishScrollToTop();
        return;
      }

      // Smooth custom animation with easeInOutCubic for consistent, elegant speed across desktop and mobile
      const duration = Math.min(2200, Math.max(1400, startY * 0.22));
      const startTime = performance.now();

      // Graceful user interruption handler (touch / wheel)
      function onUserInterrupt() {
        if (!isScrollingToTop) return;
        cleanupScroll();
        finishScrollToTop();
      }

      const interruptEvents = ['wheel', 'touchmove', 'keydown'];
      function attachInterrupts() {
        interruptEvents.forEach(evt => window.addEventListener(evt, onUserInterrupt, { passive: true, once: true }));
      }
      function detachInterrupts() {
        interruptEvents.forEach(evt => window.removeEventListener(evt, onUserInterrupt));
      }

      function cleanupScroll() {
        if (scrollAnimId) {
          cancelAnimationFrame(scrollAnimId);
          scrollAnimId = null;
        }
        detachInterrupts();
      }

      function finishScrollToTop() {
        isScrollingToTop = false;
        hasTriggeredForVisit = false;
        isAtFinalSection = false;
        try {
          window.scrollTo(0, 0);
          if (document.documentElement) document.documentElement.scrollTop = 0;
          if (document.body) document.body.scrollTop = 0;
        } catch (e) {}
      }

      attachInterrupts();

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const ease = easeInOutCubic(progress);
        const currentY = Math.round(startY * (1 - ease));

        try {
          window.scrollTo(0, currentY);
          if (document.documentElement) document.documentElement.scrollTop = currentY;
          if (document.body) document.body.scrollTop = currentY;
        } catch (e) {
          window.scrollTo(0, currentY);
        }

        if (progress < 1 && currentY > 0) {
          scrollAnimId = requestAnimationFrame(step);
        } else {
          cleanupScroll();
          finishScrollToTop();
        }
      }

      scrollAnimId = requestAnimationFrame(step);
    }

    // Determine whether final section is currently being viewed
    function checkFinalSectionVisibility() {
      if (isScrollingToTop) return;

      const rect = finalSection.getBoundingClientRect();
      const winHeight = window.innerHeight || document.documentElement.clientHeight || 600;
      const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight
      );

      // Condition 1: Visitor has scrolled near the very bottom of the document
      const isAtBottom = (scrollY + winHeight >= docHeight - 60);

      // Condition 2: Final section occupies significant portion of the viewport
      const isSectionInView = (rect.top <= winHeight * 0.65 && rect.bottom >= 60);

      if (isAtBottom || isSectionInView) {
        startCountdown();
      } else if (rect.top > winHeight * 0.75 || rect.bottom < 0) {
        cancelCountdown();
      }
    }

    // 1. IntersectionObserver for high-performance viewport detection
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (isScrollingToTop) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            checkFinalSectionVisibility();
          } else if (!entry.isIntersecting || entry.intersectionRatio < 0.05) {
            const rect = finalSection.getBoundingClientRect();
            const winHeight = window.innerHeight || 600;
            if (rect.top > winHeight * 0.75 || rect.bottom < 0) {
              cancelCountdown();
            }
          }
        });
      }, {
        root: null,
        threshold: [0, 0.1, 0.2, 0.4, 0.6, 0.8, 1.0]
      });

      observer.observe(finalSection);
    }

    // 2. Throttled scroll & resize listener to reliably catch all mobile and desktop viewports
    let scrollRafId = null;
    function onScrollOrResize() {
      if (isScrollingToTop) return;
      if (scrollRafId) return;

      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = null;
        checkFinalSectionVisibility();
      });
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
  })();

  /* ----------------------- EVENT CARD SCRATCH REVEAL ----------------------- */
  (function initEventScratch(){
    const cards = document.querySelectorAll('.event-card');
    if(!cards || !cards.length) return;

    // create modal container
    const modal = document.createElement('div'); modal.className='event-modal'; modal.id='eventModal';
    modal.innerHTML = `<div class="modal-inner">
        <button class="modal-close" aria-label="Close">Close</button>
        <div class="modal-hint">Scratch to Reveal ✨</div>
        <img class="modal-img" src="" alt=""/>
        <canvas class="modal-foil"></canvas>
      </div>`;
    document.body.appendChild(modal);

    const modalInner = modal.querySelector('.modal-inner');
    const modalImg = modal.querySelector('.modal-img');
    const modalCanvas = modal.querySelector('.modal-foil');
    const closeBtn = modal.querySelector('.modal-close');

    let currentOpenCard = null;
    function openModalFromCard(card){
      const img = card.querySelector('.event-img'); if(!img) return;
      const srcAttr = img.getAttribute('src') || img.src;
      const src = (srcAttr && srcAttr.startsWith('./')) ? srcAttr : ('./' + srcAttr);
      // ensure modal image shows reliably (wait for load when necessary)
      modalImg.style.opacity = '0';
      modalImg.style.visibility = 'hidden';
      modalImg.style.zIndex = '1';
      modalImg.src = src; modalImg.alt = img.alt || '';
      console.log('openModalFromCard setting modalImg.src =', src);
      modal.classList.add('open');
      currentOpenCard = card;
      // size canvas
      resizeModalCanvas();
      // cleanup previous scratch handlers if any
      try{ if(modalCanvas._destroy) modalCanvas._destroy(); }catch(e){}
      // ensure image is visible once loaded (helps when large images take time)
      if(modalImg.complete && modalImg.naturalWidth > 0){ modalImg.style.opacity = '1'; modalImg.style.visibility = 'visible'; }
      else {
        modalImg.onload = ()=>{ try{ modalImg.style.opacity = '1'; modalImg.style.visibility = 'visible'; console.log('modal image loaded', modalImg.src); }catch(e){} };
        modalImg.onerror = (e)=>{ console.error('modal image failed to load', modalImg.src, e); modalImg.style.visibility='visible'; };
        // also attempt decode for modern browsers
        if(modalImg.decode) modalImg.decode().catch(()=>{});
      }
      // init foil and scratch
      initFoilScratch(modalCanvas, modalImg);
    }

    function closeModal(){
      modal.classList.remove('open'); // cleanup canvas content
      try{ if(modalCanvas._destroy) modalCanvas._destroy(); const ctx = modalCanvas.getContext('2d'); ctx && ctx.clearRect(0,0,modalCanvas.width,modalCanvas.height); }catch(e){}
    }

    closeBtn.addEventListener('click', closeModal);

    // attach click handler to each card's visual to open modal
    document.querySelectorAll('.event-visual').forEach(ev=>{
      ev.addEventListener('click', (e)=>{ e.preventDefault(); openModalFromCard(ev.closest('.event-card')); });
    });

    // modal canvas resize
    function resizeModalCanvas(){ const dpr = window.devicePixelRatio||1; if(!modalCanvas) return; const rect = modalInner.getBoundingClientRect(); modalCanvas.width = Math.floor(rect.width * dpr); modalCanvas.height = Math.floor(rect.height * dpr); modalCanvas.style.width = rect.width + 'px'; modalCanvas.style.height = rect.height + 'px'; const ctx = modalCanvas.getContext('2d'); ctx && ctx.setTransform(dpr,0,0,dpr,0,0); }
    window.addEventListener('resize', ()=>{ if(modal.classList.contains('open')) resizeModalCanvas(); });

    // scratch implementation using canvas mask
    function initFoilScratch(canvas, imageEl){
      const ctx = canvas.getContext('2d'); if(!ctx) return;
      const dpr = window.devicePixelRatio||1;
      function setup(){ const rect = canvas.getBoundingClientRect(); canvas.width = Math.floor(rect.width * dpr); canvas.height = Math.floor(rect.height * dpr); canvas.style.width = rect.width + 'px'; canvas.style.height = rect.height + 'px'; ctx.setTransform(dpr,0,0,dpr,0,0); drawFoil(); }

      function drawFoil(){ // draw metallic foil look
          const w = canvas.width/dpr, h = canvas.height/dpr;
          ctx.clearRect(0,0,w,h);
          // flat, solid foil color to avoid visual stripes
          ctx.fillStyle = '#cfa94b';
          ctx.fillRect(0,0,w,h);
      }

      setup();
      // capture the pristine foil appearance so we can animate it back later
      try{ canvas._fullCover = canvas.toDataURL('image/png'); }catch(e){}

      // pointer drawing
      let drawing=false; let lastX=0,lastY=0;
      // compute radius in CSS pixels (canvas.width/height are device pixels), use bounding rect for consistent sizing
      function computeRadius(){ const rect = canvas.getBoundingClientRect(); const w = rect.width, h = rect.height; return Math.max(18, Math.min(48, Math.floor(Math.min(w, h) / 50))); }
      let radius = computeRadius();
      const pointers = new Map();

      // Quick reveal: immediately show underlying original image and remove foil
      function quickReveal(){
        if(canvas._completed) return; canvas._completed = true;
        try{ if(canvas._destroy) canvas._destroy(); }catch(e){}
        try{ modalImg.style.opacity = '1'; modalImg.style.visibility = 'visible'; modalImg.style.zIndex = '2'; console.log('quickReveal showing modal image', modalImg.src); }catch(e){}
        try{ if(canvas.parentNode) canvas.parentNode.removeChild(canvas); }catch(e){}
        try{ if(currentOpenCard) currentOpenCard.classList.add('revealed'); }catch(e){}
      }

      function pointerDown(e){ e.preventDefault(); canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); drawing = true; pointers.set(e.pointerId, true); drawPoint(e.clientX, e.clientY); quickReveal(); }
      function pointerMove(e){ if(!pointers.has(e.pointerId)) return; drawPoint(e.clientX, e.clientY); }
      function pointerUp(e){ pointers.delete(e.pointerId); try{ canvas.releasePointerCapture && canvas.releasePointerCapture(e.pointerId); }catch(e){} if(pointers.size===0) drawing=false; /* skip further auto-complete: quickReveal already handled */ }

      function pageToLocal(x,y){ const rect = canvas.getBoundingClientRect(); return {x: x - rect.left, y: y - rect.top}; }

      function drawPoint(pageX,pageY){
        const p = pageToLocal(pageX,pageY);
        // use a soft radial gradient brush for feathered edges
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.6, 'rgba(0,0,0,0.6)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
        spawnParticles(p.x,p.y);
      }

      // recompute radius on resize
      window.addEventListener('resize', ()=>{ radius = computeRadius(); });

      // simple particle effect near scratch
      const particles = [];
      function spawnParticles(x,y){ for(let i=0;i<6;i++){ particles.push({x,y, vx:(Math.random()-0.5)*2, vy:(Math.random()-0.5)*2, life: 30+Math.random()*30, r:1+Math.random()*3, alpha:0.9}); } }
      function renderParticles(){ const rect = canvas.getBoundingClientRect(); ctx.save(); for(let i=particles.length-1;i>=0;i--){ const p=particles[i]; ctx.globalAlpha = p.alpha*(p.life/60); ctx.fillStyle='rgba(255,230,160,0.9)'; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); p.x += p.vx; p.y += p.vy; p.vy -= 0.02; p.life-=1; if(p.life<=0) particles.splice(i,1); } ctx.restore(); }

      let raf;
      function loop(){ // overlay draw already done; but particles need rendering on top of foil; to keep mask behavior, we render particles onto a separate temp layer? Simpler: draw particles onto canvas with globalCompositeOperation='source-over' but they will be erased by destination-out; so draw them after scratch clears by setting composite op back to source-over
        // re-draw overlay base each frame then apply current mask? For performance, we keep base drawn and only draw particles here
        if(particles.length>0) renderParticles(); raf = requestAnimationFrame(loop);
      }
      loop();

      canvas.addEventListener('pointerdown', pointerDown);
      canvas.addEventListener('pointermove', pointerMove);
      canvas.addEventListener('pointerup', pointerUp);
      canvas.addEventListener('pointercancel', pointerUp);

      // periodic reveal percent check
      function checkRevealPercent(){ // sample across a DPR-aware grid for speed and tolerance
        const w = canvas.width, h = canvas.height; const dpr = window.devicePixelRatio || 1; const step = Math.max(6, Math.floor(12 * dpr)); try{
          const imgData = ctx.getImageData(0,0,w,h);
          let clear = 0, total = 0;
          for(let y = 0; y < h; y += step){ for(let x = 0; x < w; x += step){ total++; const idx = (y * w + x) * 4 + 3; const a = imgData.data[idx]; // alpha 0-255
              // treat mostly-clear (near-zero alpha) as cleared to tolerate AA
              if(a <= 16) clear++; } }
          const percent = (clear / total) * 100;
          if(percent >= 2){ // auto-complete at very small threshold (2%) to reveal quickly
            try{ completeRevealForCurrent(canvas); }catch(e){}
          }
        }catch(e){}
      }

      function completeRevealForCurrent(canvasEl){
        if(canvasEl._completed) return; canvasEl._completed = true;
        // immediately show modal image clearly
        try{ modalImg.style.opacity = '1'; }catch(e){}

        // stop scratch loop and handlers immediately
        try{ if(canvasEl._destroy) canvasEl._destroy(); }catch(e){}

        // fade foil canvas visually and disable interaction
        canvasEl.style.transition = 'opacity 420ms ease'; canvasEl.style.opacity = '0'; canvasEl.style.pointerEvents = 'none';

        // preserve pristine cover data (if captured earlier)
        const coverData = canvasEl._fullCover || null;

        // remove canvas after fade completes (with fallback)
        const removeCanvas = ()=>{ try{ if(canvasEl.parentNode) canvasEl.parentNode.removeChild(canvasEl); }catch(e){} };
        const onFade = ()=>{ canvasEl.removeEventListener('transitionend', onFade); removeCanvas(); };
        canvasEl.addEventListener('transitionend', onFade);
        setTimeout(()=>{ if(canvasEl.parentNode) removeCanvas(); }, 700);

        // After a 2s hold, animate the pristine cover flowing back to the card and restore the card foil
        setTimeout(()=>{
          try{
            const card = currentOpenCard; if(!card){ closeModal(); return; }

            const modalRect = modalInner.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();

            // create cover clone element
            const coverClone = document.createElement('div');
            coverClone.style.position = 'fixed';
            coverClone.style.left = modalRect.left + 'px';
            coverClone.style.top = modalRect.top + 'px';
            coverClone.style.width = modalRect.width + 'px';
            coverClone.style.height = modalRect.height + 'px';
            coverClone.style.borderRadius = getComputedStyle(modalInner).borderRadius || '14px';
            coverClone.style.zIndex = 4000; coverClone.style.pointerEvents = 'none';
            coverClone.style.overflow = 'hidden'; coverClone.style.boxShadow = '0 40px 120px rgba(0,0,0,0.8)';
            if(coverData){ coverClone.style.backgroundImage = `url(${coverData})`; coverClone.style.backgroundSize = 'cover'; } else { coverClone.style.background = '#cfa94b'; }
            document.body.appendChild(coverClone);

            // temporarily hide existing card foil so returned clone can match appearance
            const fw = card.querySelector('.foil-wrapper'); if(fw) fw.style.opacity = '0';

            // animate clone to card
            const dx = cardRect.left - modalRect.left; const dy = cardRect.top - modalRect.top;
            const scaleX = cardRect.width / modalRect.width; const scaleY = cardRect.height / modalRect.height; const scale = Math.min(scaleX, scaleY);
            coverClone.style.transition = 'transform 700ms cubic-bezier(.2,.9,.2,1),opacity 420ms ease';
            coverClone.style.transformOrigin = 'center center';
            requestAnimationFrame(()=>{ coverClone.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`; });

            const onCoverEnd = ()=>{
              coverClone.removeEventListener('transitionend', onCoverEnd);
              // restore card foil wrapper appearance (reset its canvas to pristine)
              try{
                if(fw){ fw.style.opacity = ''; const c = fw.querySelector('canvas.foil-canvas'); if(c){ const dpr2 = window.devicePixelRatio||1; const r = c.getBoundingClientRect(); c.width = Math.floor(r.width * dpr2); c.height = Math.floor(r.height * dpr2); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; const ctx2 = c.getContext('2d'); ctx2 && ctx2.setTransform(dpr2,0,0,dpr2,0,0); ctx2 && (ctx2.fillStyle = '#cfa94b') && ctx2.fillRect(0,0,r.width,r.height); } }
              }catch(e){}

              // cleanup clone and close modal
              try{ if(coverClone.parentNode) coverClone.parentNode.removeChild(coverClone); }catch(e){}
              closeModal();
            };
            coverClone.addEventListener('transitionend', onCoverEnd);
            // fallback
            setTimeout(()=>{ try{ if(coverClone.parentNode) coverClone.parentNode.removeChild(coverClone); }catch(e){} closeModal(); }, 1200);

          }catch(e){ try{ closeModal(); }catch(e){} }
        }, 2000);
      }

      // when modal closed, cleanup
      function destroy(){ cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', pointerDown); canvas.removeEventListener('pointermove', pointerMove); canvas.removeEventListener('pointerup', pointerUp); }
      // expose resize/destroy
      canvas._destroy = destroy;
      canvas._setup = setup;
    }

  })();



})();
