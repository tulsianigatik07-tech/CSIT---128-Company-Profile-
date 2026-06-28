/**
 * main.js — NVIDIA Corporation Website
 * Shared JS: navigation, scroll effects, reveal animations,
 * animated counters, particle canvas, and global utilities.
 */

/* ═══════════════════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════════════════ */

const navbar      = document.getElementById('main-nav');
const navLinks    = document.getElementById('nav-links');
const hamburger   = document.getElementById('nav-hamburger');

// Scroll: add .scrolled class
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// Mobile hamburger toggle
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    const [s0, s1, s2] = hamburger.querySelectorAll('span');
    if (isOpen) {
      s0.style.transform = 'translateY(6px) rotate(45deg)';
      s1.style.opacity   = '0';
      s2.style.transform = 'translateY(-6px) rotate(-45deg)';
    } else {
      s0.style.transform = s1.style.opacity = s2.style.transform = '';
    }
  });

  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '';
      });
    }
  });
}

// Highlight active nav link
(function setActiveLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const hpage = href.split('/').pop();
    if (hpage === page || (page === '' && hpage === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

/* ═══════════════════════════════════════════════════════════════
   SCROLL REVEAL (IntersectionObserver)
═══════════════════════════════════════════════════════════════ */

function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════════════════════════════
   ANIMATED COUNTERS
═══════════════════════════════════════════════════════════════ */

function animateCounter(el, target, duration = 2200) {
  const raw    = parseFloat(target.replace(/[^0-9.]/g, ''));
  const suffix = target.replace(/[\d.]/g, '');
  const start  = performance.now();

  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const e = 1 - Math.pow(1 - p, 4); // ease-out quart
    el.textContent = Math.floor(e * raw) + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

function initCounters() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        animateCounter(e.target, e.target.dataset.target || e.target.textContent);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number[data-target]').forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════════════════════════════
   PARTICLE / CIRCUIT NODE CANVAS
═══════════════════════════════════════════════════════════════ */

function initParticleCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r  = Math.random() * 1.5 + 0.5;
      this.a  = Math.random() * 0.6 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(118,185,0,${this.a})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#76b900';
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function drawLines() {
    const dist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < dist) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(118,185,0,${0.15 * (1 - d / dist)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', () => { resize(); });

  const count = Math.min(Math.floor(W * H / 8000), 120);
  for (let i = 0; i < count; i++) particles.push(new Particle());
  loop();
}

/* ═══════════════════════════════════════════════════════════════
   GLITCH TEXT EFFECT
═══════════════════════════════════════════════════════════════ */

function initGlitch() {
  document.querySelectorAll('[data-glitch]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('data-text', text);
  });
}

/* ═══════════════════════════════════════════════════════════════
   SMOOTH SCROLL for anchor links
═══════════════════════════════════════════════════════════════ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   FOOTER YEAR
═══════════════════════════════════════════════════════════════ */

function setYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ═══════════════════════════════════════════════════════════════
   TYPING EFFECT
═══════════════════════════════════════════════════════════════ */

function typeWriter(el, text, speed = 60, delay = 0) {
  if (!el) return;
  el.textContent = '';
  let i = 0;
  setTimeout(() => {
    const timer = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) clearInterval(timer);
    }, speed);
  }, delay);
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE MAP TOOLTIP (World Map)
═══════════════════════════════════════════════════════════════ */

function initMapTooltips() {
  const tooltip = document.getElementById('map-tooltip');
  if (!tooltip) return;

  document.querySelectorAll('.map-hotspot').forEach(spot => {
    spot.addEventListener('mouseenter', (e) => {
      tooltip.textContent = spot.dataset.label;
      tooltip.style.opacity = '1';
      tooltip.style.transform = 'translateY(0)';
    });
    spot.addEventListener('mousemove', (e) => {
      const rect = spot.closest('.world-map-container').getBoundingClientRect();
      tooltip.style.left = (e.clientX - rect.left + 12) + 'px';
      tooltip.style.top  = (e.clientY - rect.top  - 36) + 'px';
    });
    spot.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
      tooltip.style.transform = 'translateY(4px)';
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   INIT ALL
═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initCounters();
  initGlitch();
  initSmoothScroll();
  initMapTooltips();
  setYear();

  // Particle canvas if present
  initParticleCanvas('hero-canvas');
  initParticleCanvas('section-canvas');
});
