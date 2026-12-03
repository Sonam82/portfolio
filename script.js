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

// Category tabs and the project carousel share the same visible cards.
const track = document.querySelector('.project-list');
const filters = [...document.querySelectorAll('.filter-btn')];
const cards = [...track.querySelectorAll('.project-card')];
const previous = document.querySelector('#projects-prev');
const next = document.querySelector('#projects-next');
const range = document.querySelector('#projects-range');
const mobileTrack = matchMedia('(max-width: 600px)');
let matching = cards;

function pitch() {
  return matching[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
}

function updateControls() {
  const first = Math.max(0, Math.round(track.scrollLeft / pitch()));
  const last = Math.min(matching.length, first + (mobileTrack.matches ? 1 : 2));
  const label = first + 1 === last ? String(last) : (first + 1) + '–' + last;
  const status = label + ' of ' + matching.length;
  if (range.textContent !== status) range.textContent = status;
  previous.disabled = track.scrollLeft < 2;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}

function moveProjects(direction) {
  const step = mobileTrack.matches ? 1 : 2;
  const target = Math.round(track.scrollLeft / pitch()) + direction * step;
  track.scrollTo({left: target * pitch(), behavior: reduceMotion ? 'instant' : 'smooth'});
}

previous.addEventListener('click', () => moveProjects(-1));
next.addEventListener('click', () => moveProjects(1));
track.addEventListener('scroll', updateControls, {passive: true});
new ResizeObserver(updateControls).observe(track);
filters.forEach(button => {
  button.setAttribute('aria-controls', track.id);
  button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  button.addEventListener('click', () => {
    filters.forEach(tab => {
      tab.classList.toggle('active', tab === button);
      tab.setAttribute('aria-pressed', String(tab === button));
    });
    matching = cards.filter(card => button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter);
    cards.forEach(card => {
      card.classList.toggle('is-hidden', !matching.includes(card));
      if (matching.includes(card)) card.classList.add('visible');
    });
    track.scrollTo({left: 0, behavior: 'instant'});
    updateControls();
  });
});
updateControls();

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

// Keep the grid lightweight: fetch footage only after a visitor previews a card.
const motionPreview = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let dismissPreview;
document.querySelectorAll('.film-cover').forEach(cover => {
  const link = cover.closest('a');
  const poster = cover.querySelector('img');
  let film;
  let timer;
  function stop() {
    clearTimeout(timer);
    if (!film) return;
    film.pause();
    film.removeAttribute('src');
    film.load();
    film.remove();
    film = undefined;
  }
  function start() {
    if (!motionPreview.matches) return;
    dismissPreview?.();
    dismissPreview = stop;
    timer = setTimeout(() => {
      film = document.createElement('video');
      film.muted = true;
      film.playsInline = true;
      film.setAttribute('aria-hidden', 'true');
      film.poster = poster.src;
      film.src = poster.src.replace(/\.jpg$/, '.webm');
      cover.insertBefore(film, cover.lastElementChild);
      film.play().catch(stop);
    }, 350);
  }
  link.addEventListener('pointerenter', start);
  link.addEventListener('pointerleave', stop);
  link.addEventListener('focus', start);
  link.addEventListener('blur', stop);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) dismissPreview?.();
});
motionPreview.addEventListener('change', () => dismissPreview?.());
