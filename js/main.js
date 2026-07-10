/* FRESHIFY — flavor carousel, live stats, bowl builder. */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- flavor data ---------- */

  const FLAVORS = [
    {
      id: 'blackberry',
      word: 'BLACKBERRY',
      line: "Wild blackberries, coconut cream, toasted seeds. That's the list.",
      chips: ['Wild blackberries', 'Coconut cream', 'Pumpkin seeds', 'Chia'],
      kcal: 320, fruit: 210,
    },
    {
      id: 'strawberry',
      word: 'STRAWBERRY',
      line: 'Sun-ripe strawberries and banana coins over a silk-smooth blend.',
      chips: ['Strawberries', 'Banana', 'Greek yogurt', 'Flax'],
      kcal: 290, fruit: 195,
    },
    {
      id: 'mango',
      word: 'MANGO',
      line: 'Alphonso mango cubes, chia, and a leaf of mint that means it.',
      chips: ['Alphonso mango', 'Chia seeds', 'Mint', 'Lime zest'],
      kcal: 340, fruit: 230,
    },
    {
      id: 'matcha',
      word: 'MATCHA',
      line: 'Ceremonial matcha, kiwi rounds, almond slivers. Quietly powerful.',
      chips: ['Ceremonial matcha', 'Kiwi', 'Almond', 'Coconut water'],
      kcal: 270, fruit: 180,
    },
  ];

  let index = 0;
  let autoTimer = null;

  const body = document.body;
  const word = document.getElementById('flavor-word');
  const bowls = document.querySelectorAll('.bowl');
  const slideNow = document.getElementById('slide-now');
  const ingLine = document.getElementById('ing-line');
  const chipsList = document.getElementById('chips');
  const statKcal = document.getElementById('stat-kcal');
  const statFruit = document.getElementById('stat-fruit');

  /* ---------- helpers ---------- */

  const pad = (n) => String(n + 1).padStart(2, '0');

  const setWord = (text) => {
    word.textContent = '';
    if (reduceMotion) { word.textContent = text; return; }
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ltr';
      s.style.animationDelay = `${i * 40}ms`;
      s.textContent = ch;
      word.appendChild(s);
    });
  };

  const animateCount = (el, target) => {
    if (reduceMotion) { el.textContent = target; return; }
    const start = Number(el.textContent) || 0;
    const t0 = performance.now();
    const dur = 650;
    const tick = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(start + (target - start) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const renderChips = (flavor) => {
    chipsList.innerHTML = '';
    flavor.chips.forEach((c, i) => {
      const li = document.createElement('li');
      li.style.animationDelay = `${i * 70}ms`;
      const dot = document.createElement('span');
      dot.className = 'dot';
      li.appendChild(dot);
      li.appendChild(document.createTextNode(c));
      chipsList.appendChild(li);
    });
  };

  /* ---------- flavor switching ---------- */

  const show = (i) => {
    index = (i + FLAVORS.length) % FLAVORS.length;
    const f = FLAVORS[index];
    body.dataset.flavor = f.id;
    setWord(f.word);
    bowls.forEach((b) => {
      const active = b.dataset.bowl === f.id;
      b.hidden = !active;
      if (active && !reduceMotion) {
        b.style.animation = 'none';
        void b.getBoundingClientRect();
        b.style.animation = '';
      }
    });
    slideNow.textContent = pad(index);
    ingLine.textContent = f.line;
    renderChips(f);
    animateCount(statKcal, f.kcal);
    animateCount(statFruit, f.fruit);
    syncPreviewBase();
  };

  const userNav = (dir) => {
    show(index + dir);
    restartAuto(true);
  };

  document.getElementById('next').addEventListener('click', () => userNav(1));
  document.getElementById('prev').addEventListener('click', () => userNav(-1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') userNav(1);
    if (e.key === 'ArrowLeft') userNav(-1);
  });

  /* swipe */
  let touchX = null;
  document.querySelector('.hero').addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX;
  }, { passive: true });
  document.querySelector('.hero').addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) userNav(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  /* auto-advance, backs off once the user interacts */
  let userTouched = false;
  const restartAuto = (touched) => {
    if (touched) userTouched = true;
    clearInterval(autoTimer);
    if (!userTouched && !reduceMotion) {
      autoTimer = setInterval(() => show(index + 1), 7000);
    }
  };

  /* ---------- garnish parallax ---------- */

  const garnishes = document.querySelectorAll('.garnish .g');
  if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
    document.querySelector('.hero').addEventListener('mousemove', (e) => {
      const cx = e.clientX - window.innerWidth / 2;
      const cy = e.clientY - window.innerHeight / 2;
      garnishes.forEach((g) => {
        const d = Number(g.dataset.depth);
        g.style.transform = `translate(${cx * d}px, ${cy * d}px)`;
      });
    });
  }

  /* ---------- bowl builder ---------- */

  const BASES = [
    { id: 'acai', name: 'Açaí blend', price: 8.5, tint: { blackberry: '#8e5bb0', strawberry: '#e56b8b', mango: '#f4b23e', matcha: '#7fae74' } },
    { id: 'yogurt', name: 'Greek yogurt', price: 7.9, tint: { blackberry: '#c9b3dd', strawberry: '#f2c3d0', mango: '#f8dfae', matcha: '#c2d9bb' } },
    { id: 'oat', name: 'Oat blend', price: 7.5, tint: { blackberry: '#b39ac9', strawberry: '#e8a7ba', mango: '#eecb86', matcha: '#a8c69e' } },
  ];

  const TOPPINGS = [
    { id: 'berries', name: 'Berry mix', price: 1.5, color: '#31173a' },
    { id: 'banana', name: 'Banana', price: 1.0, color: '#f5e6b8' },
    { id: 'granola', name: 'Granola', price: 1.2, color: '#b98544' },
    { id: 'coconut', name: 'Coconut', price: 1.1, color: '#f7ecd9' },
    { id: 'cacao', name: 'Cacao nibs', price: 1.4, color: '#3d2417' },
    { id: 'honeycomb', name: 'Honeycomb', price: 1.8, color: '#e8a825' },
  ];

  const basesEl = document.getElementById('bases');
  const toppingsEl = document.getElementById('toppings');
  const priceEl = document.getElementById('price');
  const previewBase = document.getElementById('preview-base');
  const previewToppings = document.getElementById('preview-toppings');

  let baseId = 'acai';
  let picked = ['berries', 'coconut'];

  BASES.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(b.id === baseId));
    btn.textContent = b.name;
    btn.addEventListener('click', () => {
      baseId = b.id;
      basesEl.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-checked', 'false'));
      btn.setAttribute('aria-checked', 'true');
      refreshBuilder();
    });
    basesEl.appendChild(btn);
  });

  TOPPINGS.forEach((t) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(picked.includes(t.id)));
    btn.textContent = t.name;
    btn.addEventListener('click', () => {
      if (picked.includes(t.id)) {
        picked = picked.filter((x) => x !== t.id);
      } else {
        picked.push(t.id);
        if (picked.length > 2) picked.shift(); // oldest topping rolls off
      }
      toppingsEl.querySelectorAll('.opt').forEach((o, i) => {
        o.setAttribute('aria-pressed', String(picked.includes(TOPPINGS[i].id)));
      });
      refreshBuilder();
    });
    toppingsEl.appendChild(btn);
  });

  const syncPreviewBase = () => {
    const b = BASES.find((x) => x.id === baseId);
    previewBase.setAttribute('fill', b.tint[body.dataset.flavor]);
  };

  const SPOTS = [
    [110, 105], [190, 95], [205, 175], [95, 180], [150, 210], [150, 120],
  ];

  const refreshBuilder = () => {
    syncPreviewBase();
    previewToppings.innerHTML = '';
    picked.forEach((id, pi) => {
      const t = TOPPINGS.find((x) => x.id === id);
      for (let i = 0; i < 3; i++) {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        const [sx, sy] = SPOTS[(pi * 3 + i) % SPOTS.length];
        c.setAttribute('cx', sx);
        c.setAttribute('cy', sy);
        c.setAttribute('r', 13 - i * 2);
        c.setAttribute('fill', t.color);
        previewToppings.appendChild(c);
      }
    });
    const base = BASES.find((x) => x.id === baseId);
    const total = base.price + picked.reduce((s, id) => s + TOPPINGS.find((t) => t.id === id).price, 0);
    priceEl.textContent = `$${total.toFixed(2)}`;
  };

  /* add to box + toast */
  let boxCount = 0;
  const toast = document.getElementById('toast');
  let toastTimer;

  document.getElementById('add-to-box').addEventListener('click', () => {
    boxCount += 1;
    document.getElementById('cart-count').textContent = boxCount;
    const base = BASES.find((x) => x.id === baseId);
    toast.textContent = `${base.name} bowl added — ${boxCount} in your box`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  });

  /* ---------- newsletter ---------- */

  const form = document.getElementById('newsletter');
  const msg = document.getElementById('form-msg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    msg.textContent = ok
      ? 'You are on the list. First scoop is on us.'
      : 'That email does not look right — one more try?';
    if (ok) form.reset();
  });

  /* ---------- nav active state ---------- */

  const navLinks = document.querySelectorAll('.pill-nav a');
  const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute('href')));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const i = sections.indexOf(en.target);
          if (i > -1) {
            navLinks.forEach((l) => l.classList.remove('active'));
            navLinks[i].classList.add('active');
          }
        }
      });
    }, { threshold: 0.4 });
    sections.forEach((s) => s && io.observe(s));
  }

  /* ---------- init ---------- */

  show(0);
  restartAuto(false);
})();
