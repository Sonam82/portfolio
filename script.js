document.body.classList.add('loading');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.addEventListener('load', () => setTimeout(() => {
  document.querySelector('.loader').classList.add('done');
  document.body.classList.remove('loading');
}, reduceMotion ? 0 : 1450));

// Dynamic year in footer if needed
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Scroll reveal animations
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px' });
reveals.forEach(el => observer.observe(el));

// Number counters
const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const start = performance.now();
    const duration = 1400;
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(el => countObserver.observe(el));

// Mobile Navigation
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Project Category Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      const cat = card.dataset.category || '';
      if (filter === 'all' || cat === filter) {
        card.classList.remove('is-hidden');
        requestAnimationFrame(() => card.classList.add('visible'));
      } else {
        card.classList.add('is-hidden');
      }
    });
  });
});

// Custom Cursor & Magnetic Interactions
if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let x = 0, y = 0, rx = 0, ry = 0;

  window.addEventListener('mousemove', e => {
    x = e.clientX;
    y = e.clientY;
    if (dot) {
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
    }
  });

  const cursorLoop = () => {
    rx += (x - rx) * 0.14;
    ry += (y - ry) * 0.14;
    if (ring) {
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
    }
    requestAnimationFrame(cursorLoop);
  };
  cursorLoop();

  // Active ring on hover
  document.querySelectorAll('a, button, .project-card, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => ring && ring.classList.add('active'));
    el.addEventListener('mouseleave', () => ring && ring.classList.remove('active'));
  });

  // Magnetic button effects
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // Subtle Parallax
  const parallax = document.querySelectorAll('[data-speed]');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        parallax.forEach(el => {
          const r = el.parentElement.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            el.style.transform = `translate3d(0, ${-r.top * +el.dataset.speed}px, 0)`;
          }
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}
