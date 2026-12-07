// Progressive enhancement: the page is fully readable without this script.
(function () {
  const root = document.documentElement;
  root.classList.add('js');

  // Light / dark theme toggle (choice is remembered)
  const themeBtn = document.getElementById('theme-toggle');
  const applyTheme = (t) => {
    root.dataset.theme = t;
    themeBtn && themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  };
  applyTheme(root.dataset.theme || 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Split the hero name into letters for a staggered, elegant reveal
  document.querySelectorAll('.hero h1 .l1, .hero h1 .l2').forEach((line) => {
    const text = line.textContent;
    line.setAttribute('aria-label', text);
    line.textContent = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'ch';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', i);
      span.textContent = ch;
      line.appendChild(span);
    });
  });

  // Typing effect for the tagline
  const phrases = [
    'Java backend engineer.',
    'Event-driven systems builder.',
    'Spring Boot · Kafka · PostgreSQL.',
    'Clean code, tested, shipped.',
  ];
  const typed = document.getElementById('typed');
  if (typed) {
    if (reduceMotion) {
      typed.textContent = phrases[0];
    } else {
      let p = 0, i = 0, deleting = false;
      const tick = () => {
        const current = phrases[p];
        typed.textContent = current.slice(0, i);
        let delay = deleting ? 35 : 70;
        if (!deleting && i === current.length) {
          delay = 1800;
          deleting = true;
        } else if (deleting && i === 0) {
          deleting = false;
          p = (p + 1) % phrases.length;
          delay = 300;
        }
        i += deleting ? -1 : 1;
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // Count-up stats
  const counters = document.querySelectorAll('[data-count]');
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const statIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statIo.unobserve(entry.target);
        }
      });
    });
    counters.forEach((el) => statIo.observe(el));
  } else {
    counters.forEach(countUp);
  }

  // Cursor glow follows the pointer (fine pointers only)
  const glow = document.querySelector('.cursor-glow');
  if (glow && window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    window.addEventListener('pointermove', (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      glow.style.opacity = '1';
    }, { passive: true });
  } else if (glow) {
    glow.style.display = 'none';
  }

  // 3D tilt on hover for [data-tilt]
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Highlight the nav link for the section in view
  const links = Array.from(document.querySelectorAll('[data-rail]'));
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIo.observe(s));
  }
})();
