/* ===== IGNIS DYNAMICS — main.js ===== */

/* ── EmailJS config ─────────────────────────────────────────────────────────
   1. Sign up free at https://www.emailjs.com
   2. Create an Email Service  → copy the Service ID  → replace YOUR_SERVICE_ID
   3. Create an Email Template → copy the Template ID → replace YOUR_TEMPLATE_ID
      Template variables to use: {{user_name}}, {{user_email}}, {{service_type}}, {{message}}
   4. Go to Account → API Keys → copy the Public Key → replace YOUR_PUBLIC_KEY
   ─────────────────────────────────────────────────────────────────────────── */
const EMAILJS_SERVICE_ID  = 'service_qhq5hpa';
const EMAILJS_TEMPLATE_ID = 'template_gjau6ws';
const EMAILJS_PUBLIC_KEY  = 'jlC9fzx3PTNeXWJXH';

/* ── Init EmailJS ── */
if (typeof emailjs !== 'undefined') {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

/* ──────────────────────────────────────────────────────────────────────────
   DARK / LIGHT MODE TOGGLE
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const btn   = document.getElementById('theme-toggle');
  const html  = document.documentElement;
  const KEY   = 'ignis-theme';

  /* restore saved preference */
  const saved = localStorage.getItem(KEY);
  if (saved === 'light') html.setAttribute('data-theme', 'light');

  btn.addEventListener('click', () => {
    const isLight = html.getAttribute('data-theme') === 'light';
    if (isLight) {
      html.removeAttribute('data-theme');
      localStorage.setItem(KEY, 'dark');
    } else {
      html.setAttribute('data-theme', 'light');
      localStorage.setItem(KEY, 'light');
    }
  });
})();

/* ──────────────────────────────────────────────────────────────────────────
   PARTICLE / CANVAS BACKGROUND
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], raf;

  const rand = (a, b) => a + Math.random() * (b - a);
  const COLORS = ['#3b82f6', '#06b6d4', '#6366f1', '#93c5fd'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function mkParticle() {
    return {
      x: rand(0, W), y: rand(0, H),
      r: rand(0.4, 2),
      vx: rand(-0.25, 0.25), vy: rand(-0.5, -0.08),
      alpha: rand(0.1, 0.65),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 0,
      maxLife: rand(140, 320),
    };
  }

  function init() {
    particles = [];
    for (let i = 0; i < 100; i++) {
      const p = mkParticle();
      p.life = rand(0, p.maxLife);
      particles.push(p);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const orange = [];

    particles.forEach((p, i) => {
      p.life++;
      if (p.life > p.maxLife) { particles[i] = mkParticle(); return; }
      const a = p.alpha * Math.sin((p.life / p.maxLife) * Math.PI);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 6; ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      p.x += p.vx; p.y += p.vy;
      if (p.color === '#ff5500') orange.push(p);
    });

    /* subtle connecting lines */
    for (let i = 0; i < orange.length; i++) {
      for (let j = i + 1; j < orange.length; j++) {
        const dx = orange[i].x - orange[j].x;
        const dy = orange[i].y - orange[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) {
          ctx.save();
          ctx.globalAlpha = (1 - d / 130) * 0.1;
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(orange[i].x, orange[i].y);
          ctx.lineTo(orange[j].x, orange[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    raf = requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  window.addEventListener('resize', () => { resize(); init(); });
})();

/* ──────────────────────────────────────────────────────────────────────────
   NAVBAR
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const nav    = document.getElementById('navbar');
  const burger = document.getElementById('burger');
  const links  = document.getElementById('nav-links');
  const anchors = links.querySelectorAll('a');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    setActive();
    updateTop();
  }, { passive: true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    links.classList.toggle('open');
    document.body.style.overflow = links.classList.contains('open') ? 'hidden' : '';
  });

  anchors.forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    links.classList.remove('open');
    document.body.style.overflow = '';
  }));

  function setActive() {
    const sections = document.querySelectorAll('section[id]');
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 130) cur = s.id; });
    anchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }

  setActive();
})();

/* ──────────────────────────────────────────────────────────────────────────
   BACK TO TOP
   ────────────────────────────────────────────────────────────────────────── */
const topBtn = document.getElementById('totop');
function updateTop() {
  if (topBtn) topBtn.classList.toggle('show', window.scrollY > 500);
}

/* ──────────────────────────────────────────────────────────────────────────
   SCROLL REVEAL
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');

      /* animate skill bars when about section comes in */
      e.target.querySelectorAll('.bar-fill').forEach(b => b.classList.add('go'));

      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();

/* ──────────────────────────────────────────────────────────────────────────
   SKILL BAR ANIMATION (fallback — if already visible on load)
   ────────────────────────────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  document.querySelectorAll('.reveal.in .bar-fill').forEach(b => b.classList.add('go'));
});

/* ──────────────────────────────────────────────────────────────────────────
   GALLERY FILTER
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const tabs  = document.querySelectorAll('.gtab');
  const items = document.querySelectorAll('.gitem');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const f = tab.dataset.f;

      items.forEach(item => {
        const show = f === 'all' || item.dataset.c === f;
        item.style.transition = 'opacity 0.35s, transform 0.35s';
        if (show) {
          item.classList.remove('hidden');
          requestAnimationFrame(() => {
            item.style.opacity = '1';
            item.style.transform = '';
          });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.92)';
          setTimeout(() => item.classList.add('hidden'), 360);
        }
      });
    });
  });
})();

/* ──────────────────────────────────────────────────────────────────────────
   LIGHTBOX
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const lb      = document.getElementById('lightbox');
  const body    = document.getElementById('lb-body');
  const close   = document.getElementById('lb-close');
  const prev    = document.getElementById('lb-prev');
  const next    = document.getElementById('lb-next');
  let idx       = 0;
  let visible   = [];

  function getVisible() {
    return [...document.querySelectorAll('.gitem:not(.hidden)')];
  }

  function open(i) {
    visible = getVisible();
    idx = i;
    render();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  function render() {
    const el    = visible[idx];
    if (!el) return;
    const title = el.querySelector('h4')?.textContent || '';
    const cat   = el.querySelector('p')?.textContent  || '';
    const thumb = el.querySelector('.gitem-thumb');
    const bg    = thumb ? window.getComputedStyle(thumb).background : 'transparent';

    body.innerHTML = `
      <div style="
        width:min(620px,88vw); height:min(460px,75vh);
        background:${bg};
        border-radius:14px;
        display:flex; flex-direction:column;
        align-items:center; justify-content:center;
        border:1px solid rgba(255,85,0,0.2);
        gap:.75rem; padding:2rem;
      ">
        <p style="font-family:'Orbitron',monospace;font-size:1rem;color:#fff;letter-spacing:.08em;">${title}</p>
        <p style="font-size:.8rem;color:#ff5500;">${cat}</p>
        <p style="font-size:.72rem;color:rgba(255,255,255,.3);text-align:center;margin-top:.5rem;">
          Add your image to the <code style="color:#ff8800;background:rgba(255,85,0,.1);padding:2px 6px;border-radius:4px;">images/</code> folder<br>and update this gallery item
        </p>
      </div>`;
  }

  document.querySelectorAll('.gitem').forEach((item, _, arr) => {
    item.addEventListener('click', () => {
      const v = getVisible();
      const i = v.indexOf(item);
      if (i !== -1) open(i);
    });
  });

  close.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

  prev.addEventListener('click', () => { idx = (idx - 1 + visible.length) % visible.length; render(); });
  next.addEventListener('click', () => { idx = (idx + 1) % visible.length; render(); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLb();
    if (e.key === 'ArrowLeft')  { idx = (idx - 1 + visible.length) % visible.length; render(); }
    if (e.key === 'ArrowRight') { idx = (idx + 1) % visible.length; render(); }
  });
})();

/* ──────────────────────────────────────────────────────────────────────────
   CONTACT FORM — EmailJS
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const form    = document.getElementById('contact-form');
  const msg     = document.getElementById('form-msg');
  const btnText = document.getElementById('btn-text');
  const btn     = document.getElementById('submit-btn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    /* If keys are still placeholders, show a helpful notice */
    if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      msg.className = 'form-msg error';
      msg.textContent = '⚠ EmailJS not configured yet — see the comment in main.js to set it up.';
      return;
    }

    btn.disabled = true;
    btnText.textContent = 'Sending…';
    msg.className = 'form-msg';
    msg.textContent = '';

    try {
      await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);
      msg.className = 'form-msg success';
      msg.textContent = '✓ Message sent! I\'ll get back to you soon.';
      form.reset();
    } catch (err) {
      console.error('EmailJS error:', err);
      msg.className = 'form-msg error';
      msg.textContent = '✗ Failed to send. Please try again or email directly.';
    } finally {
      btn.disabled = false;
      btnText.textContent = 'Send Message';
    }
  });
})();

/* ──────────────────────────────────────────────────────────────────────────
   ANIMATED STAT COUNTERS (hero section)
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const stats = document.querySelectorAll('.hstat strong');
  if (!stats.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const raw    = el.textContent;
      const target = parseInt(raw);
      const suffix = raw.replace(/[0-9]/g, '');
      let   cur    = 0;
      const step   = Math.ceil(target / 55);
      const iv     = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = cur + suffix;
        if (cur >= target) clearInterval(iv);
      }, 26);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  stats.forEach(s => io.observe(s));
})();

/* ──────────────────────────────────────────────────────────────────────────
   SUBTLE CURSOR GLOW  (desktop only)
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const el = Object.assign(document.createElement('div'), {});
  Object.assign(el.style, {
    position: 'fixed', width: '340px', height: '340px',
    borderRadius: '50%', pointerEvents: 'none', zIndex: '0',
    background: 'radial-gradient(circle, rgba(255,85,0,0.045) 0%, transparent 70%)',
    transform: 'translate(-50%,-50%)',
    transition: 'opacity .3s',
    top: '0', left: '0',
  });
  document.body.appendChild(el);
  window.addEventListener('mousemove', ev => {
    el.style.left = ev.clientX + 'px';
    el.style.top  = ev.clientY + 'px';
  }, { passive: true });
})();
