(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Supabase Client Initialization
  const SUPABASE_URL = 'https://oohdzlslyuhwonsfqtxd.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_uw2P-wX620mCB3eHv4SzDA_mG5pW4YW';
  const db = (window.supabase && window.supabase.createClient)
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

  // Mobile navigation
  const menuToggle = $('#menuToggle'), mainNav = $('#mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    $$('a', mainNav).forEach(a => a.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // English / Telugu switch (persisted across pages)
  const languageSwitch = $('#languageSwitch');
  let currentLang = localStorage.getItem('vince_lang') || 'en';
  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('vince_lang', lang);
    document.documentElement.lang = lang;
    $$('[data-en]').forEach(el => {
      el.textContent = el.dataset[lang] || el.dataset.en;
    });
    $$('[data-en-html]').forEach(el => {
      el.innerHTML = el.dataset[lang + 'Html'] || el.dataset.enHtml;
    });
    $$('[data-en-placeholder]').forEach(el => {
      el.placeholder = el.dataset[lang + 'Placeholder'] || el.dataset.enPlaceholder;
    });
    if (languageSwitch) {
      $$('b', languageSwitch).forEach((b, i) => {
        b.classList.toggle('active', (i === 0 && lang === 'en') || (i === 1 && lang === 'te'));
      });
    }
  }
  setLanguage(currentLang);
  if (languageSwitch) {
    languageSwitch.addEventListener('click', () => setLanguage(currentLang === 'en' ? 'te' : 'en'));
  }

  // Hero background carousel
  const heroSlides = $$('.hero-slide'), heroDots = $$('#heroDots i');
  let heroIndex = 0, heroTimer;
  function showHero(next) {
    if (!heroSlides.length) return;
    heroIndex = (next + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((el,i) => el.classList.toggle('active', i === heroIndex));
    heroDots.forEach((el,i) => el.classList.toggle('active', i === heroIndex));
  }
  function restartHero() { clearInterval(heroTimer); if (!reducedMotion && heroSlides.length > 1) heroTimer = setInterval(() => showHero(heroIndex+1), 4200); }
  restartHero();

  // Main cinematic slideshow
  const slider = $('#cinemaSlider'), slides = $$('.cinema-slide', slider || document), dotsWrap = $('#slideDots'), timerBar = $('#slideTimer'), counter = $('#slideCount');
  const SLIDE_INTERVAL = 2400;
  let slideIndex = 0, slideTimer = null;
  if (slides.length && dotsWrap) {
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show image ${i + 1}`);
      b.addEventListener('click', () => { showSlide(i); restartSlides(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$('button', dotsWrap);
    function showSlide(n) {
      slideIndex = (n + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === slideIndex;
        s.classList.toggle('active', active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === slideIndex);
        d.setAttribute('aria-current', i === slideIndex ? 'true' : 'false');
      });
      if (counter) counter.textContent = `${String(slideIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (timerBar) {
        timerBar.classList.remove('run');
        timerBar.style.animationDuration = `${SLIDE_INTERVAL}ms`;
        void timerBar.offsetWidth;
        timerBar.classList.add('run');
      }
    }
    function restartSlides() {
      window.clearInterval(slideTimer);
      slideTimer = window.setInterval(() => showSlide(slideIndex + 1), SLIDE_INTERVAL);
    }
    $('#slideNext')?.addEventListener('click', () => { showSlide(slideIndex + 1); restartSlides(); });
    $('#slidePrev')?.addEventListener('click', () => { showSlide(slideIndex - 1); restartSlides(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearInterval(slideTimer);
      else restartSlides();
    });
    let touchStart = 0;
    slider?.addEventListener('touchstart', e => { touchStart = e.changedTouches[0].screenX; }, { passive: true });
    slider?.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].screenX - touchStart;
      if (Math.abs(dx) > 45) { showSlide(slideIndex + (dx < 0 ? 1 : -1)); restartSlides(); }
    }, { passive: true });
    showSlide(0);
    restartSlides();
  }

  // Vehicle filters
  const filters = $$('.filter'), vehicleCards = $$('.vehicle-card');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b=>b.classList.toggle('active',b===btn));
    const category=btn.dataset.filter;
    vehicleCards.forEach(card=>card.classList.toggle('hidden',category!=='all' && card.dataset.category!==category));
  }));

  // Reveal animations
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);} }), {threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealEls.forEach(el=>observer.observe(el));
  } else revealEls.forEach(el=>el.classList.add('visible'));

  // Scroll progress and subtle parallax
  const progress = $('#scrollProgress'), wheelRun = $('#wheelRun'), wheelCarriage = $('#wheelCarriage');
  let ticking = false;
  function updatePageEffects() {
    const scrollTop = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? scrollTop / max * 100 : 0) + '%';
    $$('.parallax-bg').forEach(bg => {
      const r = bg.parentElement.getBoundingClientRect();
      const offset = (r.top - window.innerHeight / 2) * -.075;
      bg.style.setProperty('--parallax-y', `${offset}px`);
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updatePageEffects); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updatePageEffects);
  updatePageEffects();

  if (wheelRun && wheelCarriage && !reducedMotion && 'IntersectionObserver' in window) {
    const playWheel = () => {
      const wheelSize = wheelCarriage.getBoundingClientRect().width || 150;
      const startX = -wheelSize - 24;
      const travel = window.innerWidth + wheelSize + 48;
      const degrees = (travel / (Math.PI * wheelSize)) * 360;
      wheelCarriage.style.setProperty('--wheel-start-x', `${startX}px`);
      wheelCarriage.style.setProperty('--wheel-end-x', `${startX + travel}px`);
      wheelCarriage.style.setProperty('--wheel-rotation', `${degrees}deg`);
      wheelRun.classList.remove('is-running');
      void wheelCarriage.offsetWidth;
      wheelRun.classList.add('is-running');
    };
    const wheelObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) playWheel();
        else wheelRun.classList.remove('is-running');
      });
    }, { threshold: 0.28 });
    wheelObserver.observe(wheelRun);
  }

  // Set minimum date to today for date inputs
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  ['#date', '#qbDate'].forEach(sel => {
    const el = $(sel);
    if (el) el.min = localDate;
  });

  // Pre-fill booking page fields from URL params (vehicle, trip, pickup, drop)
  const params = new URLSearchParams(location.search);
  const vehicle = $('#vehicle'), trip = $('#trip'), pickup = $('#pickup'), drop = $('#drop');
  if (vehicle && params.get('vehicle')) {
    const wanted = params.get('vehicle').toLowerCase();
    const option = [...vehicle.options].find(o => o.value.toLowerCase().includes(wanted) || wanted.includes(o.value.toLowerCase()));
    if (option) vehicle.value = option.value;
  }
  if (trip && params.get('trip')) {
    const wanted = params.get('trip').toLowerCase();
    const option = [...trip.options].find(o => o.value.toLowerCase().includes(wanted.split(' ')[0]));
    if (option) trip.value = option.value;
  }
  if (pickup && params.get('pickup')) pickup.value = params.get('pickup');
  if (drop && params.get('drop')) drop.value = params.get('drop');

  // Helper to submit enquiry to Supabase and redirect to WhatsApp
  async function submitEnquiry(form, btn, isQuick) {
    if (!form.reportValidity()) return;
    const origText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = currentLang === 'te' ? 'సేవ్ అవుతోంది...' : 'SAVING ENQUIRY...';
    }

    const data = Object.fromEntries(new FormData(form).entries());
    const detailsLines = [
      isQuick ? 'Source: Homepage Quick Booking' : 'Source: Full Booking Page',
      `Pickup: ${data.pickup}`,
      `Drop: ${data.drop}`,
      data.time ? `Date: ${data.date} | Time: ${data.time}` : `Date: ${data.date}`,
      data.passengers ? `Passengers: ${data.passengers} | Trip: ${data.trip}` : '',
      `Vehicle: ${data.vehicle}`,
      data.notes ? `Notes: ${data.notes}` : ''
    ].filter(Boolean);

    if (db) {
      try {
        await db.from('enquiries').insert([{
          name: data.customer,
          phone: data.mobile,
          details: detailsLines.join('\n'),
          status: 'Open'
        }]);
      } catch (err) {
        console.error('Supabase insert error:', err);
      }
    }

    const message = [
      'Hello Vince Go Travels! I would like to make a taxi booking enquiry.',
      '',
      `Name: ${data.customer}`,
      `Mobile: ${data.mobile}`,
      `Pickup: ${data.pickup}`,
      `Drop: ${data.drop}`,
      `Date: ${data.date}`,
      data.time ? `Time: ${data.time}` : '',
      data.passengers ? `Passengers: ${data.passengers}` : '',
      data.trip ? `Trip type: ${data.trip}` : '',
      `Preferred vehicle: ${data.vehicle}`,
      data.notes ? `Additional notes: ${data.notes}` : '',
      '',
      'Please contact me to confirm availability and share the best quote.'
    ].filter(Boolean).join('\n');

    if (btn) { btn.disabled = false; btn.textContent = origText; }
    form.reset();
    window.location.href = `https://wa.me/919988775257?text=${encodeURIComponent(message)}`;
  }

  $('#bookingForm')?.addEventListener('submit', e => {
    e.preventDefault();
    submitEnquiry(e.currentTarget, $('#submitBookingBtn'), false);
  });

  $('#quickBookingForm')?.addEventListener('submit', e => {
    e.preventDefault();
    submitEnquiry(e.currentTarget, $('#quickBookBtn'), true);
  });
})();
