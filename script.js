// script.js: opening particle system, timed reveals, click-to-enter
(function(){
  const opening = document.getElementById('opening');
  const monogram = document.getElementById('monogram');
  const enterBtn = document.getElementById('enterBtn');
  const particlesCanvas = document.getElementById('particles');
  const main = document.getElementById('main');

  // Respect reduced motion
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. V&M OPENING SCREEN TIMED REVEAL SEQUENCE
  function startSequence(){
    if (!opening) return;
    // 0ms: background & diya glow
    requestAnimationFrame(() => opening.classList.add('show-diya'));
    // 100ms: show V&M monogram
    setTimeout(() => opening.classList.add('show-monogram'), 100);
    // 240ms: show line1 ("ATHIKARI CHENCHAIAHGARI'S")
    setTimeout(() => opening.classList.add('show-line1'), 240);
    // 380ms: show line2 ("WEDDING INVITATION")
    setTimeout(() => opening.classList.add('show-line2'), 380);
    // 500ms: show line3 ("TWO HEARTS • ONE BEAUTIFUL JOURNEY")
    setTimeout(() => opening.classList.add('show-line3'), 500);
    // 600ms: pulse & activate "CLICK TO ENTER" button
    setTimeout(() => {
      opening.classList.add('show-enter', 'pulse');
    }, 600);
  }

  // 1. GANESHA OPENING ANIMATION (First divine visual seen on page open)
  const ganeshaIntroEl = document.getElementById('ganeshaIntro');
  let ganeshaFinished = false;

  function playGaneshaIntro(){
    if (!ganeshaIntroEl || reduceMotion) {
      if (ganeshaIntroEl) {
        try { ganeshaIntroEl.remove(); } catch(e) { ganeshaIntroEl.style.display = 'none'; }
      }
      startSequence();
      return;
    }

    const img = document.getElementById('ganeshaImage');
    const canvas = document.getElementById('ganeshaParticles');
    const ctxG = canvas && canvas.getContext ? canvas.getContext('2d') : null;

    // Size canvas to full viewport
    function sizeCanvas(){
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      if (ctxG) ctxG.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    // Light gold dust particles
    const isMobile = Math.min(window.innerWidth, window.innerHeight) < 700;
    const pCount = isMobile ? 14 : 22;
    const particlesIntro = [];
    function rand(min, max){ return Math.random() * (max - min) + min; }

    for (let i = 0; i < pCount; i++) {
      particlesIntro.push({
        x: rand(0, window.innerWidth),
        y: rand(-window.innerHeight * 0.5, window.innerHeight),
        vx: rand(-0.25, 0.25),
        vy: rand(0.15, 0.65),
        r: rand(1.2, 5.5),
        alpha: rand(0.15, 0.85),
        type: Math.random() < 0.15 ? 'petal' : 'dot'
      });
    }

    let introRAF = null;
    function renderIntro(){
      if (!ctxG) return;
      ctxG.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let p of particlesIntro) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > window.innerHeight + 30) {
          p.y = rand(-60, -10);
          p.x = rand(0, window.innerWidth);
        }

        // Avoid drawing directly inside Ganesha central area
        let avoid = false;
        if (img && img.getBoundingClientRect) {
          const r = img.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const rad = Math.max(r.width, r.height) * 0.42;
          const dx = p.x - cx;
          const dy = p.y - cy;
          if ((dx * dx + dy * dy) < rad * rad) avoid = true;
        }
        if (avoid) continue;

        ctxG.globalAlpha = p.alpha;
        if (p.type === 'dot') {
          ctxG.fillStyle = 'rgba(201, 162, 74, 0.95)';
          ctxG.beginPath();
          ctxG.arc(p.x, p.y, p.r * 0.5, 0, Math.PI * 2);
          ctxG.fill();
        } else {
          ctxG.fillStyle = 'rgba(255, 230, 170, 0.95)';
          ctxG.beginPath();
          ctxG.ellipse(p.x, p.y, p.r * 1.1, p.r * 0.6, Math.PI * 0.12, 0, Math.PI * 2);
          ctxG.fill();
        }
      }
      introRAF = requestAnimationFrame(renderIntro);
    }

    // Start particles immediately
    if (ctxG) renderIntro();

    function transitionToVM() {
      if (ganeshaFinished) return;
      ganeshaFinished = true;

      // Start music on first opening transition if supported
      if (window.__playBgWeddingSong) {
        window.__playBgWeddingSong();
      }

      if (introRAF) cancelAnimationFrame(introRAF);
      ganeshaIntroEl.classList.add('exit');

      setTimeout(() => {
        try {
          if (ganeshaIntroEl && ganeshaIntroEl.parentNode) {
            ganeshaIntroEl.parentNode.removeChild(ganeshaIntroEl);
          }
        } catch (e) {}
        // Begin V&M opening sequence
        startSequence();
      }, 700);
    }

    // Allow user to tap/click Ganesha to proceed directly
    ganeshaIntroEl.addEventListener('click', transitionToVM, { once: true });

    // Step 2: Divine glow expand (400ms)
    setTimeout(() => {
      if (!ganeshaFinished) ganeshaIntroEl.classList.add('glow');
    }, 400);

    // Step 3: Reveal Ganesha artwork (700ms)
    setTimeout(() => {
      if (!ganeshaFinished) ganeshaIntroEl.classList.add('reveal');
    }, 700);

    // Step 4: Divine aura pulse (2100ms)
    setTimeout(() => {
      if (!ganeshaFinished) {
        ganeshaIntroEl.classList.add('pulse-aura');
        setTimeout(() => {
          if (ganeshaIntroEl) ganeshaIntroEl.classList.remove('pulse-aura');
        }, 800);
      }
    }, 2100);

    // Step 5: Graceful finish & transition into V&M (~3300ms)
    setTimeout(() => {
      transitionToVM();
    }, 3300);
  }

  // Play Ganesha intro first on page open
  playGaneshaIntro();

  // Click to enter logic
  let entered = false;
  function enterTransition(){
    if (entered) return;
    entered = true;

    // Trigger background wedding audio if paused
    if (window.__playBgWeddingSong) {
      window.__playBgWeddingSong();
    }

    // quick glow effect
    if (opening) {
      opening.classList.add('entering');
    }

    // allow the fade and scale to complete, then hide opening and show main
    setTimeout(()=>{
      if (opening) opening.style.display = 'none';
      if (main) {
        main.hidden = false;
        main.style.display = 'block';
        main.setAttribute('tabindex','-1');
        try { main.focus(); } catch(e){}
      }
      // Refresh scratch card canvases now that main is visible
      if (window.__refreshScratchCanvases) {
        window.__refreshScratchCanvases.forEach(fn => {
          try { fn(); } catch(e){}
        });
      }
      // start invitation reveal sequence and observers
      runInvitationSequence();
      observeSections();
    }, 500);
  }

  if (monogram) monogram.addEventListener('click', enterTransition);
  if (enterBtn) enterBtn.addEventListener('click', enterTransition);
  if (opening) {
    opening.addEventListener('click', () => {
      enterTransition();
    });
  }

  // keyboard support
  if (monogram) monogram.addEventListener('keydown', (e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); enterTransition();}});
  if (enterBtn) enterBtn.addEventListener('keydown', (e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); enterTransition();}});

  // Particle system (subtle gold particles)
  const ctx = particlesCanvas && particlesCanvas.getContext ? particlesCanvas.getContext('2d') : null;
  let w, h, particles=[];

  function resize(){
    if (!particlesCanvas || !opening) return;
    const dpr = window.devicePixelRatio || 1;
    w = particlesCanvas.width = Math.floor(opening.clientWidth * dpr);
    h = particlesCanvas.height = Math.floor(opening.clientHeight * dpr);
    particlesCanvas.style.width = opening.clientWidth + 'px';
    particlesCanvas.style.height = opening.clientHeight + 'px';
    if(!reduceMotion) initParticles();
  }

  function initParticles(){
    particles = [];
    const count = Math.round((w*h) / 90000);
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
      'file_0000000091448208a1e39812878d30ef.png',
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
    const journey = document.getElementById('journey');
    const celebrationsIntro = document.getElementById('celebrationsIntro');

    if(reduceMotion){
      family.classList.add('visible');
      groom.classList.add('visible');
      bride.classList.add('visible');
      couple.classList.add('visible');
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
    const opts = {root: null, rootMargin: '0px 0px -40px 0px', threshold: 0.12};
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

  /* ----------------------- WEDDING PHOTO CAROUSEL ----------------------- */
  function initWeddingCarousel() {
    const track = document.getElementById('galleryTrack');
    const viewport = document.getElementById('galleryViewport');
    const prevBtn = document.getElementById('galleryPrevBtn');
    const nextBtn = document.getElementById('galleryNextBtn');
    const counterCur = document.getElementById('galleryCounterCur');
    const dotsContainer = document.getElementById('galleryDots');
    if (!track || !viewport) return;

    const slides = Array.from(track.querySelectorAll('.carousel-slide'));
    const totalSlides = slides.length;
    if (totalSlides === 0) return;

    let currentIndex = 0;
    let isPointerDown = false;
    let startX = 0;
    let currentX = 0;
    let dragOffset = 0;
    let startTranslate = 0;
    let dragStartTime = 0;
    let hasMoved = false;

    // Automatic slide timer management (every 2 seconds)
    let autoSlideTimer = null;
    const AUTO_SLIDE_INTERVAL = 2000;

    function startAutoSlide() {
      stopAutoSlide();
      autoSlideTimer = setInterval(() => {
        if (!isPointerDown && document.visibilityState !== 'hidden') {
          nextSlide(false);
        }
      }, AUTO_SLIDE_INTERVAL);
    }

    function stopAutoSlide() {
      if (autoSlideTimer !== null) {
        clearInterval(autoSlideTimer);
        autoSlideTimer = null;
      }
    }

    function resetAutoSlide() {
      startAutoSlide();
    }

    // Helper: calculate translateX to center slide at `index`
    function getTranslateForIndex(index) {
      if (!slides[index]) return 0;
      const viewportWidth = viewport.clientWidth;
      const slideEl = slides[index];
      const slideWidth = slideEl.offsetWidth;
      const slideLeft = slideEl.offsetLeft;
      // Center slide's midpoint with viewport midpoint
      const targetTranslate = (viewportWidth / 2) - (slideLeft + (slideWidth / 2));
      return targetTranslate;
    }

    // Update track position and slide classes
    function updateCarousel(instant = false) {
      if (instant) {
        track.classList.add('is-dragging');
      } else {
        track.classList.remove('is-dragging');
      }

      const translate = getTranslateForIndex(currentIndex);
      track.style.transform = `translate3d(${translate}px, 0px, 0px)`;

      // Update slide states (active, adjacent, etc.)
      slides.forEach((slide, idx) => {
        slide.classList.remove('is-active', 'is-adjacent');
        slide.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
        if (idx === currentIndex) {
          slide.classList.add('is-active');
        } else if (idx === currentIndex - 1 || idx === currentIndex + 1) {
          slide.classList.add('is-adjacent');
        }
      });

      // Update counter
      if (counterCur) {
        counterCur.textContent = String(currentIndex + 1).padStart(2, '0');
      }

      // Update dots
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, idx) => {
          if (idx === currentIndex) {
            dot.classList.add('is-active');
            dot.setAttribute('aria-selected', 'true');
          } else {
            dot.classList.remove('is-active');
            dot.setAttribute('aria-selected', 'false');
          }
        });
      }
    }

    // Go to slide
    function goToSlide(index, instant = false) {
      if (index < 0) {
        index = totalSlides - 1; // loop around to last image
      } else if (index >= totalSlides) {
        index = 0; // loop around to first image
      }
      currentIndex = index;
      updateCarousel(instant);
    }

    function prevSlide(userInitiated = false) {
      goToSlide(currentIndex - 1);
      if (userInitiated) {
        resetAutoSlide();
      }
    }

    function nextSlide(userInitiated = false) {
      goToSlide(currentIndex + 1);
      if (userInitiated) {
        resetAutoSlide();
      }
    }

    // Button event listeners
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        prevSlide(true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        nextSlide(true);
      });
    }

    // Dot click listeners
    if (dotsContainer) {
      dotsContainer.addEventListener('click', (e) => {
        const dot = e.target.closest('.dot');
        if (!dot) return;
        const targetIdx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(targetIdx)) {
          goToSlide(targetIdx);
          resetAutoSlide();
        }
      });
    }

    // Keyboard navigation
    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide(true);
      }
    });

    // Touch & pointer gesture handling
    function onPointerDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopAutoSlide();
      isPointerDown = true;
      hasMoved = false;
      startX = e.clientX;
      currentX = e.clientX;
      dragOffset = 0;
      dragStartTime = performance.now();
      startTranslate = getTranslateForIndex(currentIndex);

      viewport.classList.add('is-dragging');
      track.classList.add('is-dragging');

      try {
        viewport.setPointerCapture(e.pointerId);
      } catch (err) {}
    }

    function onPointerMove(e) {
      if (!isPointerDown) return;
      currentX = e.clientX;
      dragOffset = currentX - startX;

      if (Math.abs(dragOffset) > 6) {
        hasMoved = true;
      }

      const liveTranslate = startTranslate + dragOffset;
      track.style.transform = `translate3d(${liveTranslate}px, 0px, 0px)`;
    }

    function onPointerUp(e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      viewport.classList.remove('is-dragging');
      track.classList.remove('is-dragging');

      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (err) {}

      const duration = performance.now() - dragStartTime;
      const velocity = Math.abs(dragOffset) / Math.max(duration, 1);

      // Swipe detection threshold
      const threshold = 40;
      if (dragOffset < -threshold || (dragOffset < -15 && velocity > 0.35)) {
        nextSlide(true);
      } else if (dragOffset > threshold || (dragOffset > 15 && velocity > 0.35)) {
        prevSlide(true);
      } else {
        updateCarousel(false);
        resetAutoSlide();
      }
    }

    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', onPointerUp);
    viewport.addEventListener('pointercancel', onPointerUp);

    // Clicking a side slide directly scrolls to that slide
    slides.forEach((slide, idx) => {
      slide.addEventListener('click', () => {
        if (hasMoved) return;
        if (idx !== currentIndex) {
          goToSlide(idx);
          resetAutoSlide();
        }
      });
    });

    // Pause timer when document tab is hidden and resume when visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoSlide();
      } else {
        startAutoSlide();
      }
    });

    // Resize handling with debounce
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateCarousel(true);
      }, 100);
    });

    // Initial position setup & start auto-slide
    requestAnimationFrame(() => {
      updateCarousel(true);
      startAutoSlide();
    });
    window.addEventListener('load', () => {
      updateCarousel(true);
      startAutoSlide();
    });
  }

  // Initialize wedding photo carousel
  initWeddingCarousel();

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


  /* ----------------------- IN-PLACE EVENT SCRATCH CARDS ----------------------- */
  function initEventScratchCards() {
    const cardElements = document.querySelectorAll('.event-card');
    if (!cardElements || !cardElements.length) return;

    cardElements.forEach(card => {
      const visual = card.querySelector('.event-visual[data-scratch-card]');
      if (!visual) return;
      const canvas = visual.querySelector('.scratch-canvas');
      const cover = visual.querySelector('.scratch-cover');
      const textWrapper = visual.querySelector('.scratch-text-wrapper');
      const img = visual.querySelector('.event-img');
      const details = card.querySelector('.event-details');
      if (!canvas || !cover || !img) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      let isScratching = false;
      let lastX = 0;
      let lastY = 0;
      let isRevealed = false;
      let moveCounter = 0;
      let canvasInitialized = false;

      // Draw rich burgundy/wine foil with antique gold shimmer and borders
      function setupCanvas() {
        if (isRevealed) return;
        const rect = visual.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = rect.width;
        const h = rect.height;

        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';

        // Deep burgundy / wine metallic gradient
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#3a0a0e');
        grad.addColorStop(0.3, '#240407');
        grad.addColorStop(0.7, '#1a0305');
        grad.addColorStop(1, '#4a0e13');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Subtle antique gold inner border
        ctx.strokeStyle = 'rgba(201, 162, 74, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        // Gold corner accent lines
        const cornerLen = 14;
        ctx.strokeStyle = 'rgba(243, 212, 137, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(10, 10 + cornerLen); ctx.lineTo(10, 10); ctx.lineTo(10 + cornerLen, 10);
        // Top-right
        ctx.moveTo(w - 10 - cornerLen, 10); ctx.lineTo(w - 10, 10); ctx.lineTo(w - 10, 10 + cornerLen);
        // Bottom-left
        ctx.moveTo(10, h - 10 - cornerLen); ctx.lineTo(10, h - 10); ctx.lineTo(10 + cornerLen, h - 10);
        // Bottom-right
        ctx.moveTo(w - 10 - cornerLen, h - 10); ctx.lineTo(w - 10, h - 10); ctx.lineTo(w - 10, h - 10 - cornerLen);
        ctx.stroke();

        // Subtle golden stardust specks across the surface
        ctx.fillStyle = 'rgba(243, 212, 137, 0.18)';
        for (let i = 0; i < 35; i++) {
          const sx = (Math.sin(i * 99) * 0.5 + 0.5) * w;
          const sy = (Math.cos(i * 33) * 0.5 + 0.5) * h;
          const sr = (i % 3 === 0) ? 1.5 : 1;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }

        canvasInitialized = true;
      }

      // Feathered circular brush stroke (~35-55px diameter)
      function scratchPoint(x, y) {
        const rect = visual.getBoundingClientRect();
        const brushRadius = Math.max(18, Math.min(26, rect.width * 0.065));

        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';

        const grad = ctx.createRadialGradient(x, y, brushRadius * 0.45, x, y, brushRadius);
        grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
        grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.95)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Smooth line interpolation between drag points (no gaps/jagged lines)
      function scratchLine(x0, y0, x1, y1) {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const dist = Math.hypot(dx, dy);
        const step = 2.5;
        const count = Math.max(1, Math.ceil(dist / step));

        for (let i = 0; i <= count; i++) {
          const t = i / count;
          scratchPoint(x0 + dx * t, y0 + dy * t);
        }
      }

      // Fast DPR-aware transparency percentage check
      function calculateScratchedPercentage() {
        const w = canvas.width;
        const h = canvas.height;
        if (w === 0 || h === 0) return 0;

        try {
          const imgData = ctx.getImageData(0, 0, w, h);
          const data = imgData.data;
          const totalPoints = 500;
          const step = Math.max(4, Math.floor((w * h) / totalPoints));
          let clearedPoints = 0;
          let sampledPoints = 0;

          for (let i = 3; i < data.length; i += step * 4) {
            sampledPoints++;
            if (data[i] < 45) {
              clearedPoints++;
            }
          }
          return sampledPoints > 0 ? (clearedPoints / sampledPoints) : 0;
        } catch (err) {
          return 0;
        }
      }

      // Smooth auto-reveal when scratch threshold is reached
      function triggerAutoReveal() {
        if (isRevealed) return;
        isRevealed = true;

        if (textWrapper) {
          textWrapper.style.transition = 'opacity 0.3s ease';
          textWrapper.style.opacity = '0';
        }
        cover.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        cover.style.opacity = '0';
        cover.style.transform = 'scale(1.02)';
        card.classList.add('revealed');

        if (details) {
          details.classList.remove('hidden');
          details.classList.add('revealed');
        }

        setTimeout(() => {
          cover.style.display = 'none';
          cleanupListeners();
        }, 520);
      }

      // Get accurate local coordinates
      function getLocalCoords(e) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      }

      // Pointer event handlers
      function onPointerDown(e) {
        if (isRevealed) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        if (!canvasInitialized) {
          setupCanvas();
        }

        isScratching = true;
        moveCounter = 0;

        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (err) {}

        const coords = getLocalCoords(e);
        lastX = coords.x;
        lastY = coords.y;

        scratchPoint(lastX, lastY);
      }

      function onPointerMove(e) {
        if (!isScratching || isRevealed) return;

        // Prevent accidental mobile page scroll ONLY while actively scratching inside the card
        if (e.cancelable) {
          e.preventDefault();
        }

        const coords = getLocalCoords(e);
        const currX = coords.x;
        const currY = coords.y;

        scratchLine(lastX, lastY, currX, currY);
        lastX = currX;
        lastY = currY;

        moveCounter++;
        // Check progress periodically
        if (moveCounter % 5 === 0) {
          const ratio = calculateScratchedPercentage();
          if (textWrapper) {
            textWrapper.style.opacity = Math.max(0, 1 - ratio * 2.2);
          }
          if (ratio >= 0.55) {
            triggerAutoReveal();
          }
        }
      }

      function onPointerUp(e) {
        if (!isScratching) return;
        isScratching = false;

        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (err) {}

        if (isRevealed) return;

        const ratio = calculateScratchedPercentage();
        if (textWrapper) {
          textWrapper.style.opacity = Math.max(0, 1 - ratio * 2.2);
        }
        if (ratio >= 0.55) {
          triggerAutoReveal();
        }
      }

      function cleanupListeners() {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
      }

      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove, { passive: false });
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);

      // Setup when visible
      requestAnimationFrame(setupCanvas);
      window.addEventListener('load', setupCanvas);

      // Re-setup when entered or resized
      window.addEventListener('resize', () => {
        if (isRevealed) return;
        setupCanvas();
      });

      // Expose to window helper for entering trigger
      if (!window.__refreshScratchCanvases) {
        window.__refreshScratchCanvases = [];
      }
      window.__refreshScratchCanvases.push(setupCanvas);
    });
  }

  // Initialize event scratch cards
  try {
    initEventScratchCards();
  } catch (err) {
    console.warn('Scratch cards initialization notice:', err);
  }

})();
