/* =============================================
   TEKEL YAPI MARKET — JAVASCRIPT
   ============================================= */

// ==================== LOADER ====================
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2200);
});

// ==================== CUSTOM CURSOR ====================
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');

if (cursor && cursorFollower) {
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  document.querySelectorAll('a, button, .product-card, .feature-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(2)';
      cursorFollower.style.transform = 'translate(-50%,-50%) scale(1.5)';
      cursorFollower.style.opacity = '0';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(1)';
      cursorFollower.style.transform = 'translate(-50%,-50%) scale(1)';
      cursorFollower.style.opacity = '1';
    });
  });
}

// ==================== NAV SCROLL ====================
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ==================== HAMBURGER MENU ====================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
let menuOpen = false;

hamburger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('open', menuOpen);
  const spans = hamburger.querySelectorAll('span');
  if (menuOpen) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.remove('open');
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

// ==================== HERO COUNTER ANIMATION ====================
function animateCount(el, target, duration = 2000) {
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = Math.floor(eased * target);
    el.textContent = val >= 1000 ? val.toLocaleString('tr-TR') : val;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target >= 1000 ? target.toLocaleString('tr-TR') : target;
  };
  requestAnimationFrame(update);
}

// ==================== INTERSECTION OBSERVER ====================
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    // Reveal animation
    if (entry.target.classList.contains('reveal')) {
      entry.target.classList.add('visible');
    }

    // Stat counters in hero
    if (entry.target.classList.contains('hero-stats')) {
      entry.target.querySelectorAll('.stat-num').forEach(el => {
        animateCount(el, parseInt(el.dataset.target));
      });
    }

    // Big stats
    if (entry.target.classList.contains('big-stat')) {
      const el = entry.target.querySelector('.count-anim');
      if (el && !el.dataset.animated) {
        el.dataset.animated = '1';
        animateCount(el, parseInt(el.dataset.target));
      }
    }

    io.unobserve(entry.target);
  });
}, { threshold: 0.2 });

// Observe reveal elements
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.querySelector('.hero-stats') && io.observe(document.querySelector('.hero-stats'));
document.querySelectorAll('.big-stat').forEach(el => io.observe(el));

// ==================== ADD REVEAL TO SECTIONS ====================
function addReveal(selector, delayBase = 0) {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add('reveal');
    if (delayBase) el.style.transitionDelay = (delayBase + i * 0.1) + 's';
    io.observe(el);
  });
}

addReveal('.product-card');
addReveal('.feature-item');
addReveal('.big-stat');
addReveal('.testi-card');
addReveal('.contact-item');
addReveal('.section-header');
addReveal('.about-card');

// ==================== PARTICLES ====================
const particlesContainer = document.getElementById('particles');
if (particlesContainer) {
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position: absolute;
      width: ${Math.random() * 4 + 1}px;
      height: ${Math.random() * 4 + 1}px;
      background: ${Math.random() > 0.5 ? '#FF6B00' : '#FFB300'};
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: ${Math.random() * 0.4 + 0.1};
      animation: particleDrift ${Math.random() * 10 + 8}s ease-in-out infinite;
      animation-delay: -${Math.random() * 10}s;
    `;
    particlesContainer.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleDrift {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      25% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * 60 - 30}px) rotate(90deg); }
      50% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * 80 - 40}px) rotate(180deg); }
      75% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * 60 - 30}px) rotate(270deg); }
    }
  `;
  document.head.appendChild(style);
}

// ==================== TESTIMONIAL SLIDER ====================
const track = document.getElementById('testiTrack');
const cards = track ? track.querySelectorAll('.testi-card') : [];
const dotsContainer = document.getElementById('testiDots');
let currentSlide = 0;
let slidesPerView = window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;

function getCardWidth() {
  if (!cards.length) return 0;
  return cards[0].offsetWidth + 24;
}

function createDots() {
  if (!dotsContainer) return;
  dotsContainer.innerHTML = '';
  const totalSlides = Math.ceil(cards.length / slidesPerView);
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('div');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

function goToSlide(index) {
  const totalSlides = Math.ceil(cards.length / slidesPerView);
  currentSlide = Math.max(0, Math.min(index, totalSlides - 1));
  const offset = currentSlide * getCardWidth() * slidesPerView;
  if (track) track.style.transform = `translateX(-${offset}px)`;
  document.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

document.getElementById('testiPrev')?.addEventListener('click', () => goToSlide(currentSlide - 1));
document.getElementById('testiNext')?.addEventListener('click', () => goToSlide(currentSlide + 1));

window.addEventListener('resize', () => {
  const prev = slidesPerView;
  slidesPerView = window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
  if (prev !== slidesPerView) { createDots(); goToSlide(0); }
});

createDots();

// Auto slide
let autoSlide = setInterval(() => {
  const totalSlides = Math.ceil(cards.length / slidesPerView);
  goToSlide(currentSlide + 1 >= totalSlides ? 0 : currentSlide + 1);
}, 5000);

track?.addEventListener('mouseenter', () => clearInterval(autoSlide));
track?.addEventListener('mouseleave', () => {
  autoSlide = setInterval(() => {
    const totalSlides = Math.ceil(cards.length / slidesPerView);
    goToSlide(currentSlide + 1 >= totalSlides ? 0 : currentSlide + 1);
  }, 5000);
});

// ==================== CONTACT FORM ====================
const form = document.getElementById('contactForm');
form?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  const origHTML = btn.innerHTML;
  btn.innerHTML = '<span>Gönderildi!</span> <svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2"><path d="M20 6L9 17L4 12"/></svg>';
  btn.style.background = '#22c55e';
  setTimeout(() => {
    btn.innerHTML = origHTML;
    btn.style.background = '';
    form.reset();
  }, 3000);
});

// ==================== SMOOTH ANCHOR SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ==================== PRODUCT CARD TILT ====================
document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});
