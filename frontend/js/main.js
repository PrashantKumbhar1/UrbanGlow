/* ============================================================
   URBANGLOW — Main JavaScript
   Luxury Salon & Hair Academy
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

(function () {
  'use strict';

  // ====== CONFIGURATION ======
  const CONFIG = {
    colors: {
      gold: 0xd4af37,
      roseGold: 0xb76e79,
      white: 0xffffff,
    },
    particleCount: 120,
    smoothScrollLerp: 0.08,
    cursorLerp: 0.15,
    cursorOutlineLerp: 0.08,
  };

  // ====== STATE ======
  const state = {
    mouse: { x: 0, y: 0 },
    cursorPos: { x: 0, y: 0 },
    cursorOutlinePos: { x: 0, y: 0 },
    scrollY: 0,
    isLoaded: false,
    isMobile: window.innerWidth < 1024,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    bookingStep: 1,
    bookingData: {},
    membershipAnnual: false,
  };

  // ====== PRELOADER ======
  function initPreloader() {
    const bar = document.getElementById('preloaderBar');
    const percent = document.getElementById('preloaderPercent');
    const preloader = document.getElementById('preloader');
    let progress = 0;

    const interval = setInterval(() => {
      progress += Math.random() * 12;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('loaded');
          state.isLoaded = true;
          initHeroAnimations();
        }, 400);
      }
      bar.style.width = progress + '%';
      percent.textContent = Math.floor(progress) + '%';
    }, 100);
  }

  // ====== THREE.JS 3D PARTICLE BACKGROUND ======
  function initThreeScene() {
    if (state.reducedMotion || typeof THREE === 'undefined') return;

    const canvas = document.getElementById('bgCanvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create particles
    const count = state.isMobile ? 60 : CONFIG.particleCount;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const goldColor = new THREE.Color(CONFIG.colors.gold);
    const roseGoldColor = new THREE.Color(CONFIG.colors.roseGold);
    const whiteColor = new THREE.Color(CONFIG.colors.white);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 12;
      positions[i3 + 1] = (Math.random() - 0.5) * 12;
      positions[i3 + 2] = (Math.random() - 0.5) * 8;

      const colorChoice = Math.random();
      let color;
      if (colorChoice < 0.5) color = goldColor;
      else if (colorChoice < 0.8) color = roseGoldColor;
      else color = whiteColor;

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = Math.random() * 3 + 1;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Custom shader material for premium particles
    const vertexShader = `
      attribute float size;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (200.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const fragmentShader = `
      varying vec3 vColor;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha *= 0.6;
        gl_FragColor = vec4(vColor, alpha);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Floating animation lines (subtle luxury feel)
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = [];
    const lineCount = state.isMobile ? 3 : 6;

    for (let i = 0; i < lineCount; i++) {
      const x = (Math.random() - 0.5) * 10;
      const y = (Math.random() - 0.5) * 10;
      const z = (Math.random() - 0.5) * 4 - 2;
      linePositions.push(x, y, z);
      linePositions.push(x + (Math.random() - 0.5) * 2, y + (Math.random() - 0.5) * 2, z);
    }

    lineGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const lineMaterial = new THREE.LineBasicMaterial({
      color: CONFIG.colors.gold,
      transparent: true,
      opacity: 0.06,
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // Animation loop
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.003;

      // Rotate particles slowly
      particles.rotation.y = time * 0.15;
      particles.rotation.x = Math.sin(time * 0.5) * 0.05;

      // Subtle mouse influence
      const targetRotX = state.mouse.y * 0.0003;
      const targetRotY = state.mouse.x * 0.0003;
      particles.rotation.x += (targetRotX - particles.rotation.x) * 0.02;
      particles.rotation.y += (targetRotY - particles.rotation.y) * 0.02;

      lines.rotation.y = time * 0.08;
      lines.rotation.z = Math.sin(time) * 0.02;

      // Animate individual particles
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        pos[i3 + 1] += Math.sin(time + i * 0.1) * 0.001;
        pos[i3] += Math.cos(time + i * 0.1) * 0.0005;
      }
      geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ====== CUSTOM CURSOR ======
  function initCursor() {
    if (state.isMobile || state.reducedMotion) return;

    const dot = document.getElementById('cursorDot');
    const outline = document.getElementById('cursorOutline');

    document.addEventListener('mousemove', (e) => {
      state.mouse.x = e.clientX;
      state.mouse.y = e.clientY;
    });

    function animateCursor() {
      state.cursorPos.x += (state.mouse.x - state.cursorPos.x) * CONFIG.cursorLerp;
      state.cursorPos.y += (state.mouse.y - state.cursorPos.y) * CONFIG.cursorLerp;
      state.cursorOutlinePos.x +=
        (state.mouse.x - state.cursorOutlinePos.x) * CONFIG.cursorOutlineLerp;
      state.cursorOutlinePos.y +=
        (state.mouse.y - state.cursorOutlinePos.y) * CONFIG.cursorOutlineLerp;

      dot.style.left = state.cursorPos.x + 'px';
      dot.style.top = state.cursorPos.y + 'px';
      outline.style.left = state.cursorOutlinePos.x + 'px';
      outline.style.top = state.cursorOutlinePos.y + 'px';

      requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // Hover effects
    const hoverTargets = document.querySelectorAll(
      'a, button, [data-magnetic], input, textarea, select, label, .gallery__item'
    );

    hoverTargets.forEach((target) => {
      target.addEventListener('mouseenter', () => {
        dot.classList.add('hovering');
        outline.classList.add('hovering');
      });

      target.addEventListener('mouseleave', () => {
        dot.classList.remove('hovering');
        outline.classList.remove('hovering');
      });
    });
  }

  // ====== MAGNETIC BUTTONS ======
  function initMagneticButtons() {
    if (state.isMobile || state.reducedMotion) return;

    const magnets = document.querySelectorAll('[data-magnetic]');

    magnets.forEach((magnet) => {
      magnet.addEventListener('mousemove', (e) => {
        const rect = magnet.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        magnet.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });

      magnet.addEventListener('mouseleave', () => {
        magnet.style.transform = 'translate(0, 0)';
        magnet.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        setTimeout(() => {
          magnet.style.transition = '';
        }, 500);
      });
    });
  }

  // ====== NAVIGATION ======
  function initNavigation() {
    const nav = document.getElementById('mainNav');
    const burger = document.getElementById('navBurger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-menu__link');

    // Scroll behavior
    window.addEventListener('scroll', () => {
      state.scrollY = window.scrollY;
      if (state.scrollY > 80) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });

    // Mobile menu toggle
    burger.addEventListener('click', () => {
      burger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = mobileMenu.classList.contains('active')
        ? 'hidden'
        : '';
    });

    // Close on link click
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        burger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }

  // ====== HERO ANIMATIONS ======
  function initHeroAnimations() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    tl.to('.hero__subtitle', {
      y: 0,
      opacity: 1,
      duration: 1.2,
      delay: 0.3,
    })
      .to(
        '.hero__title-word',
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          stagger: 0.15,
        },
        '-=0.8'
      )
      .to(
        '.hero__tagline',
        {
          y: 0,
          opacity: 1,
          duration: 1,
        },
        '-=0.8'
      )
      .to(
        '.hero__divider',
        {
          opacity: 1,
          duration: 0.8,
        },
        '-=0.6'
      )
      .to(
        '.hero__description',
        {
          y: 0,
          opacity: 1,
          duration: 1,
        },
        '-=0.5'
      )
      .to(
        '.hero__actions',
        {
          y: 0,
          opacity: 1,
          duration: 1,
        },
        '-=0.6'
      )
      .to(
        '.hero__stats',
        {
          y: 0,
          opacity: 1,
          duration: 1,
        },
        '-=0.6'
      )
      .to(
        '.hero__scroll-indicator',
        {
          opacity: 1,
          duration: 1,
        },
        '-=0.4'
      );

    // Animate stat counters
    animateCounters();
  }

  // ====== COUNTER ANIMATION ======
  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');

    counters.forEach((counter) => {
      const target = parseInt(counter.dataset.count);
      const duration = 2000;
      const start = performance.now();

      function updateCounter(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out quad
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.floor(eased * target).toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString();
        }
      }

      // Only animate when visible
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              requestAnimationFrame(updateCounter);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      observer.observe(counter);
    });
  }

  // ====== GSAP SCROLL ANIMATIONS ======
  function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.membership__card').forEach((card, i) => {

    gsap.fromTo(card,
      {
        opacity: 0,
        y: 60,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power3.out",
        delay: i * 0.15,
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true
        }
      }
    );
    initScrollAnimations();
  });


  // ===== MEMBERSHIP TOGGLE =====
const toggle = document.getElementById("membershipToggle");
const labels = document.querySelectorAll(".membership__toggle-label");
const prices = document.querySelectorAll(".membership__card-amount");
const periods = document.querySelectorAll(".membership__card-period");

if (toggle) {

  toggle.addEventListener("click", () => {

    toggle.classList.toggle("annual");

    const isAnnual = toggle.classList.contains("annual");

    labels.forEach(label => {
      label.classList.remove("active");
      if (label.dataset.period === (isAnnual ? "annual" : "monthly")) {
        label.classList.add("active");
      }
    });

    prices.forEach(price => {
      const monthly = price.dataset.monthly;
      const annual = price.dataset.annual;

      price.textContent = isAnnual ? annual : monthly;
    });

    periods.forEach(period => {
      period.textContent = isAnnual ? "/year" : "/month";
    });

  });

}
    // Section titles
    gsap.utils.toArray('.section-title').forEach((title) => {
      gsap.from(title, {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: title,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Section subtitles
    gsap.utils.toArray('.section-subtitle').forEach((sub) => {
      gsap.from(sub, {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        delay: 0.2,
        scrollTrigger: {
          trigger: sub,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Reveal elements
    gsap.utils.toArray('[data-reveal]').forEach((el, i) => {
      gsap.from(el, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        delay: (i % 3) * 0.15,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Brand heading
    const brandHeading = document.querySelector('.brand__heading');
    if (brandHeading) {
      gsap.from(brandHeading, {
        y: 80,
        opacity: 0,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: brandHeading,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    }

    // Brand text
    const brandText = document.querySelector('.brand__text');
    if (brandText) {
      gsap.from(brandText, {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: brandText,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    }

    // Service cards stagger
    gsap.utils.toArray('.service-card').forEach((card, i) => {
      gsap.from(card, {
        y: 80,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        delay: i * 0.1,
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Academy cards
    gsap.utils.toArray('.academy__card').forEach((card, i) => {
      gsap.from(card, {
        y: 60,
        opacity: 0,
        scale: 0.95,
        duration: 1,
        ease: 'expo.out',
        delay: i * 0.15,
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Gallery items
    gsap.utils.toArray('.gallery__item').forEach((item, i) => {
      gsap.from(item, {
        scale: 0.8,
        opacity: 0,
        duration: 0.8,
        ease: 'expo.out',
        delay: (i % 4) * 0.1,
        scrollTrigger: {
          trigger: item,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });
    });
    
    // ===== GALLERY PARALLAX =====
    gsap.utils.toArray('.gallery__item img').forEach((img) => {

    gsap.to(img, {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
        trigger: img,
        start: "top bottom",
        end: "bottom top",
        scrub: true
        }
    });

    });

    gsap.utils.toArray('.gallery__item').forEach((item) => {

    gsap.from(item, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
        trigger: item,
        start: "top 85%",
        once: true
        }
    });

});
    // Parallax on hero
    gsap.to('.hero__content', {
      y: 150,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5,
      },
    });

    // Booking panel
    const bookingPanel = document.querySelector('.booking__panel');
    if (bookingPanel) {
      gsap.from(bookingPanel, {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: bookingPanel,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    }
  }

  // ====== BEFORE/AFTER SLIDER ======
  function initComparisonSliders() {
    const sliders = document.querySelectorAll('.transform-slider__container');

    sliders.forEach((slider) => {
      let isDragging = false;

      const before = slider.querySelector('.transform-slider__before');
      const handle = slider.querySelector('.transform-slider__handle');

      function updateSlider(x) {
        const rect = slider.getBoundingClientRect();
        let position = ((x - rect.left) / rect.width) * 100;
        position = Math.max(5, Math.min(95, position));

        before.style.clipPath = `inset(0 ${100 - position}% 0 0)`;
        handle.style.left = position + '%';
      }

      slider.addEventListener('mousedown', (e) => {
        isDragging = true;
        updateSlider(e.clientX);
      });

      slider.addEventListener('touchstart', (e) => {
        isDragging = true;
        updateSlider(e.touches[0].clientX);
      });

      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        updateSlider(e.clientX);
      });

      document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        updateSlider(e.touches[0].clientX);
      });

      document.addEventListener('mouseup', () => {
        isDragging = false;
      });

      document.addEventListener('touchend', () => {
        isDragging = false;
      });
    });
  }

  // ====== BOOKING SYSTEM ======
  function initBookingSystem() {
    const steps = document.querySelectorAll('.booking__step');
    const indicators = document.querySelectorAll('.booking__step-indicator');
    const prevBtn = document.getElementById('bookingPrev');
    const nextBtn = document.getElementById('bookingNext');
    const nav = document.getElementById('bookingNav');

    // Generate dates
    generateDates();

    function goToStep(step) {
      state.bookingStep = step;

      // Update step visibility
      steps.forEach((s) => s.classList.remove('active'));
      const targetStep = document.getElementById('bookingStep' + step);
      if (targetStep) targetStep.classList.add('active');

      // Update indicators
      indicators.forEach((ind) => {
        const indStep = parseInt(ind.dataset.step);
        ind.classList.remove('active', 'completed');
        if (indStep === step) ind.classList.add('active');
        if (indStep < step) ind.classList.add('completed');
      });

      // Update nav buttons
      prevBtn.style.visibility = step > 1 ? 'visible' : 'hidden';

      if (step === 4) {
        nextBtn.querySelector('.btn__text').textContent = 'Confirm Booking ✓';
        updateSummary();
      } else if (step >= 5) {
        nav.style.display = 'none';
      } else {
        nextBtn.querySelector('.btn__text').textContent = 'Next →';
        nav.style.display = 'flex';
      }
    }

    nextBtn.addEventListener('click', () => {
      if (state.bookingStep === 1) {
        const selected = document.querySelector('input[name="service"]:checked');
        if (!selected) {
          showToast('Please select a service');
          return;
        }
        state.bookingData.service = selected.dataset.name;
        state.bookingData.price = selected.dataset.price;
      }

      if (state.bookingStep === 2) {
        const selected = document.querySelector('input[name="stylist"]:checked');
        if (!selected) {
          showToast('Please choose a stylist');
          return;
        }
        state.bookingData.stylist = selected.dataset.name;
      }

      if (state.bookingStep === 3) {
        const selectedDate = document.querySelector('input[name="date"]:checked');
        const selectedTime = document.querySelector('input[name="time"]:checked');
        if (!selectedDate || !selectedTime) {
          showToast('Please select date and time');
          return;
        }
        state.bookingData.date = selectedDate.dataset.label;
        state.bookingData.time = selectedTime.value;
      }

      if (state.bookingStep === 4) {
        const name = document.getElementById('bookingName').value;
        const phone = document.getElementById('bookingPhone').value;
        if (!name || !phone) {
          showToast('Please fill in your details');
          return;
        }
        state.bookingData.name = name;
        state.bookingData.phone = phone;
        state.bookingData.email = document.getElementById('bookingEmail').value;

        // Generate booking ID
        document.getElementById('bookingId').textContent = Math.floor(
          10000 + Math.random() * 90000
        );

        // Optional: Send to backend
        submitBooking();
      }

      if (state.bookingStep < 5) {
        goToStep(state.bookingStep + 1);
      }
    });

    prevBtn.addEventListener('click', () => {
      if (state.bookingStep > 1) {
        goToStep(state.bookingStep - 1);
      }
    });
  }

  function generateDates() {
    const grid = document.getElementById('datesGrid');
    if (!grid) return;

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    grid.innerHTML = '';

    for (let i = 0; i < 8; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i + 1);

      const dayName = days[date.getDay()];
      const dayNum = date.getDate();
      const month = months[date.getMonth()];
      const label = `${dayName}, ${dayNum} ${month}`;

      const optionHTML = `
        <label class="booking__date-option">
          <input type="radio" name="date" value="${date.toISOString()}" data-label="${label}" />
          <div class="booking__date-card">
            <span class="day-name">${dayName}</span>
            <span class="day-num">${dayNum}</span>
            <span class="month">${month}</span>
          </div>
        </label>
      `;
      grid.innerHTML += optionHTML;
    }
  }

  function updateSummary() {
    document.getElementById('summaryService').textContent =
      state.bookingData.service || '—';
    document.getElementById('summaryStylist').textContent =
      state.bookingData.stylist || '—';
    document.getElementById('summaryDate').textContent =
      state.bookingData.date || '—';
    document.getElementById('summaryTime').textContent =
      state.bookingData.time || '—';
    document.getElementById('summaryTotal').textContent = state.bookingData.price
      ? '₹' + parseInt(state.bookingData.price).toLocaleString()
      : '₹0';
  }

  async function submitBooking() {
    // Mock API call — connect to real backend
    try {
      console.log('Booking submitted:', state.bookingData);
      // const response = await fetch('/api/appointments', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(state.bookingData),
      // });
      // const data = await response.json();
    } catch (error) {
      console.error('Booking error:', error);
    }
  }

  // ====== TOAST NOTIFICATION ======
  function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%) translateY(20px);
      padding: 14px 28px;
      background: rgba(20, 20, 20, 0.95);
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 12px;
      color: #D4AF37;
      font-size: 0.85rem;
      font-family: 'Montserrat', sans-serif;
      z-index: 10000;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      opacity: 0;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

    // ===== MEMBERSHIP TOGGLE FIXED =====
    document.addEventListener("DOMContentLoaded", function () {

    const toggle = document.getElementById("membershipToggle");
    const labels = document.querySelectorAll(".membership__toggle-label");
    const prices = document.querySelectorAll(".membership__card-amount");
    const periods = document.querySelectorAll(".membership__card-period");

    if (!toggle) return;

    toggle.addEventListener("click", function () {

        const isAnnual = toggle.classList.toggle("annual");

        // Update label highlight
        labels.forEach(label => {
        label.classList.remove("active");
        if (label.dataset.period === (isAnnual ? "annual" : "monthly")) {
            label.classList.add("active");
        }
        });

        // Update prices
        prices.forEach(price => {
        const monthly = price.getAttribute("data-monthly");
        const annual = price.getAttribute("data-annual");

        price.textContent = isAnnual ? annual : monthly;
        });

        // Update period text
        periods.forEach(period => {
        period.textContent = isAnnual ? "/year" : "/month";
        });

    });

    });

  // ====== CONTACT FORM ======
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Message sent successfully! We\'ll get back to you soon.');
      form.reset();
    });
  }

  // ====== SMOOTH SCROLL (Simple Implementation) ======
  function initSmoothScroll() {
    // Simple smooth scroll using CSS
    document.documentElement.style.scrollBehavior = 'smooth';
  }

  // ====== PARALLAX ON SCROLL ======
  function initParallax() {
    if (state.reducedMotion) return;

    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;

      // Parallax for hero overlay
      const heroOverlay = document.querySelector('.hero__overlay');
      if (heroOverlay) {
        heroOverlay.style.transform = `translateY(${scrolled * 0.3}px)`;
      }
    });
  }

  // ====== LAZY LOAD IMAGES ======
  function initLazyLoad() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = entry.target;
              if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
              }
              observer.unobserve(img);
            }
          });
        },
        { rootMargin: '200px' }
      );

      document.querySelectorAll('img[data-src]').forEach((img) => {
        observer.observe(img);
      });
    }
  }

  // ====== SOUND TOGGLE ======
  function initSoundToggle() {
    const btn = document.getElementById('soundToggle');
    let soundEnabled = false;

    btn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      btn.querySelector('.sound-on').style.display = soundEnabled ? 'block' : 'none';
      btn.querySelector('.sound-off').style.display = soundEnabled ? 'none' : 'block';

      if (soundEnabled) {
        // Placeholder for ambient sound
        showToast('🔊 Ambient sounds enabled');
      } else {
        showToast('🔇 Sounds muted');
      }
    });
  }

  // ====== RESIZE HANDLER ======
  function initResize() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        state.isMobile = window.innerWidth < 1024;
      }, 250);
    });
  }

  // ====== INITIALIZATION ======
  function init() {
    initPreloader();
    initThreeScene();
    initCursor();
    initMagneticButtons();
    initNavigation();
    initScrollAnimations();
    initComparisonSliders();
    initBookingSystem();
    initMembershipToggle();
    initContactForm();
    initSmoothScroll();
    initParallax();
    initLazyLoad();
    initSoundToggle();
    initResize();

    console.log(
      '%c✦ URBANGLOW %c— Luxury Beyond Style',
      'color: #D4AF37; font-size: 20px; font-weight: bold; font-family: Georgia;',
      'color: #B76E79; font-size: 14px; font-style: italic; font-family: Georgia;'
    );
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();