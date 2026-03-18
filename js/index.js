/**
 * Morvin Tree Pruning — Landing Page JavaScript
 *
 * Depends on: slideshow.js (KF_PATHS, makeSlideshow, etc.)
 *             GSAP + ScrollTrigger (loaded via CDN)
 *             Alpine.js (loaded via CDN)
 */

/* ======================================================
   Mobile video autoplay + unmute
   ====================================================== */
let mobileVideoMuted = true;
let pulseKilled = false;

function toggleMobileAudio() {
  const vid = document.getElementById('mobileHeaderVideo');
  const muteIcon = document.getElementById('muteIcon');
  const volIcon = document.getElementById('volumeIcon');
  const btn = document.getElementById('unmuteBtn');
  if (!vid) return;

  mobileVideoMuted = !mobileVideoMuted;
  vid.muted = mobileVideoMuted;
  muteIcon.style.display = mobileVideoMuted ? 'block' : 'none';
  volIcon.style.display = mobileVideoMuted ? 'none' : 'block';

  if (!mobileVideoMuted) {
    btn.style.animation = 'none';
    pulseKilled = true;
  }
}

/* ======================================================
   Desktop video controls
   ====================================================== */
let desktopVideoPlaying = false;
let desktopAudioOnly = false;

function desktopPlay() {
  const vid = document.getElementById('desktopHeroVideo');
  const wrap = document.getElementById('desktopVideoWrap');
  const btns = document.getElementById('heroMediaBtns');
  if (!vid || !wrap) return;

  wrap.style.display = 'flex';
  vid.muted = false;
  vid.play().catch(() => { vid.muted = true; vid.play(); });
  desktopVideoPlaying = true;
  if (btns) btns.style.display = 'none';

  vid.addEventListener('ended', () => {
    wrap.style.display = 'none';
    if (btns) btns.style.display = 'flex';
    desktopVideoPlaying = false;
  }, { once: true });
}

function desktopSound() {
  const vid = document.getElementById('desktopHeroVideo');
  const btn = document.getElementById('desktopSoundBtn');
  if (!vid) return;

  if (!desktopAudioOnly) {
    vid.muted = false;
    vid.play().catch(() => {});
    desktopAudioOnly = true;
    if (btn) btn.style.borderColor = 'rgba(122,158,126,0.8)';
  } else {
    vid.pause();
    vid.currentTime = 0;
    vid.muted = true;
    desktopAudioOnly = false;
    if (btn) btn.style.borderColor = '';
  }
}

/* ======================================================
   Desktop slideshow init (on DOMContentLoaded)
   ====================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth <= 768) return;

  const container = document.getElementById('desktopKeyframeSlideshow');
  const imgA = document.getElementById('dkfImgA');
  const imgB = document.getElementById('dkfImgB');
  if (container && imgA && imgB) makeSlideshow(container, imgA, imgB);
});

/* ======================================================
   Desktop nav — sticky on scroll past hero
   ====================================================== */
(function initDesktopStickyNav() {
  if (window.innerWidth <= 768) return;

  const nav = document.getElementById('heroDesktopNav');
  const hero = document.querySelector('.hero-video-zone');
  if (!nav || !hero) return;

  let isFixed = false;
  const navWave = document.getElementById('navWaveSvg');

  function update() {
    const heroRect = hero.getBoundingClientRect();
    const shouldFix = heroRect.bottom <= nav.offsetHeight;

    if (shouldFix && !isFixed) {
      nav.style.position = 'fixed';
      nav.style.top = '0';
      nav.style.bottom = 'auto';
      nav.style.zIndex = '9997';
      if (navWave) navWave.style.display = 'none';
      isFixed = true;
    } else if (!shouldFix && isFixed) {
      nav.style.position = 'absolute';
      nav.style.top = 'auto';
      nav.style.bottom = '0';
      nav.style.zIndex = '20';
      if (navWave) navWave.style.display = '';
      isFixed = false;
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ======================================================
   Mobile: video autoplay → keyframe slideshow fallback
   + scroll-driven video height shrink
   ====================================================== */
(function initMobileHero() {
  if (window.innerWidth > 768) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let slideshowStarted = false;
  let slideshowInterval = null;
  let fallbackTimeoutId = null;

  function startKeyframeSlideshow() {
    if (slideshowStarted) return;
    slideshowStarted = true;

    const vid = document.getElementById('mobileHeaderVideo');
    const container = document.getElementById('keyframeSlideshow');
    const imgA = document.getElementById('kfImgA');
    const imgB = document.getElementById('kfImgB');
    const unmuteBtn = document.getElementById('unmuteBtn');
    if (!container || !imgA || !imgB) return;

    if (vid) vid.style.opacity = '0';
    if (unmuteBtn) unmuteBtn.style.display = 'none';

    // Reuse the shared makeSlideshow function
    slideshowInterval = makeSlideshow(container, imgA, imgB);
  }

  // Teardown on resize to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && slideshowInterval) {
      clearInterval(slideshowInterval);
      slideshowInterval = null;
      const container = document.getElementById('keyframeSlideshow');
      if (container) container.style.display = 'none';
    }
  });

  // Autoplay video after 5 seconds
  const vid = document.getElementById('mobileHeaderVideo');
  const playOverlay = document.getElementById('playOverlay');
  const unmuteBtn = document.getElementById('unmuteBtn');

  if (vid) {
    unmuteBtn.style.display = 'none';

    setTimeout(() => {
      if (!reducedMotion) {
        vid.addEventListener('ended', () => {
          if (fallbackTimeoutId) clearTimeout(fallbackTimeoutId);
          startKeyframeSlideshow();
        });
      }

      vid.play().then(() => {
        vid.style.opacity = '1';
        if (playOverlay) playOverlay.style.display = 'none';
        unmuteBtn.style.display = 'flex';

        if (!reducedMotion) {
          const dur = isFinite(vid.duration) ? vid.duration * 1000 : 10000;
          fallbackTimeoutId = setTimeout(() => startKeyframeSlideshow(), dur + 2000);
        }
      }).catch(() => {
        if (!reducedMotion) startKeyframeSlideshow();
      });
    }, 5000);

    // Stop pulse on first scroll
    let scrolledOnce = false;
    window.addEventListener('scroll', () => {
      if (!scrolledOnce && !pulseKilled) {
        scrolledOnce = true;
        unmuteBtn.style.animation = 'none';
      }
    }, { passive: true });
  }

  // Scroll-driven video height shrink
  const videoEl = document.querySelector('.mobile-fixed-header .header-video');
  const wrapper = document.querySelector('.page-wrapper');
  if (!videoEl || !wrapper) return;

  const vw = window.innerWidth;
  const fullH = vw * 9 / 16;
  const minH = fullH * 0.78;
  const scrollRange = 150;

  videoEl.style.height = fullH + 'px';

  function updatePadding(h) {
    wrapper.style.paddingTop = (30 + h + 36) + 'px';
  }
  updatePadding(fullH);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const t = Math.min(window.scrollY / scrollRange, 1);
        const h = fullH - (fullH - minH) * t;
        videoEl.style.height = h + 'px';
        updatePadding(h);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ======================================================
   Alpine.js app component
   ====================================================== */
function mtpApp() {
  return {
    heroPlaying: false,
    heroMuted: true,
    mobileMenuOpen: false,

    services: [
      { title: 'Health & Safety Pruning', kicker: 'Biology + risk mitigation', desc: 'Science-based pruning to remove deadwood and improve structural balance.', image: 'images/morvin-removal.jpg' },
      { title: 'Aesthetic Pruning', kicker: 'Visual form and seasonal shape', desc: 'Pruning to improve natural form and curb appeal.', image: 'images/morvin-aesthetic.jpg' },
      { title: 'Structure Pruning', kicker: 'Young tree development', desc: 'Biomechanics-based approach for favorable structure.', image: 'images/morvin-structure.jpg' },
      { title: 'Clearance Pruning', kicker: 'Infrastructure protection', desc: 'Control canopy near homes and utility lines.', image: 'images/morvin-climber.jpg' },
      { title: 'Tree Removal', kicker: 'When removal is necessary', desc: 'Safe removals with risk-assessment-first mindset.', image: 'images/morvin-canopy.jpg' },
      { title: 'Tree Preservation', kicker: 'Decline-stage care', desc: 'Extend safe lifespan of trees in decline.', image: 'images/morvin-preservation.jpg' },
    ],

    allServices: [
      'C.A.S.H. Pruning', 'Structure Pruning', 'Health & Safety Pruning',
      'Aesthetic Pruning', 'Clearance Pruning', 'Bush & Shrub Trimming',
      'Tree Removal', 'Stump Grinding', 'Emergency Service', 'Storm Damage',
    ],
    selectedService: 'Health & Safety Pruning',
    lead: { name: '', phone: '', email: '' },

    testimonials: [
      { quote: 'Jack the owner was contacted with our concerns regarding our 4 Maples. We were not wanting them removed, but thinned out and shaped. He was prompt in submitting the detailed project. Jack showed up with his team of 5 and explained the project to them. They were professional and respectful. Clean up was impeccable.', who: 'Liz M. \u2014 Warminster, PA' },
      { quote: 'The team was straightforward about what needed immediate attention and what could wait. We got exactly the service we discussed \u2014 no surprise charges, no unnecessary upselling.', who: 'Homeowner \u2014 Jamison, PA' },
      { quote: 'We wanted informed decisions, not sales pressure. Morvin provided practical options, explained the science behind each recommendation, and followed through cleanly.', who: 'Homeowner \u2014 New Britain, PA' },
      { quote: 'After storm damage, Morvin handled emergency work quickly and safely. Communication stayed clear throughout the job. They truly care about the trees, not just the paycheck.', who: 'Property Manager \u2014 Warrington, PA' },
    ],

    /** Service area towns (used by Alpine template loop) */
    serviceAreas: [
      'Doylestown', 'Jamison', 'Warrington', 'Furlong', 'Chalfont',
      'New Britain', 'New Hope', 'Warminster', 'Huntingdon Valley', 'Southampton',
    ],

    scrollTo(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    submitForm() {
      alert('Thank you! We will be in touch within 24 hours.');
    },

    submitHeroForm(service) {
      alert('Thank you for your interest in ' + (service || 'our services') + '! We will be in touch within 24 hours.');
    },

    init() {},
  };
}

/* ======================================================
   GSAP scroll-triggered animations
   ====================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  // Consolidated reveal animations — one config per direction
  const revealConfig = {
    '.reveal-up':    { y: 0 },
    '.reveal-left':  { x: 0 },
    '.reveal-right': { x: 0 },
  };

  for (const [selector, props] of Object.entries(revealConfig)) {
    gsap.utils.toArray(selector).forEach(el => {
      gsap.to(el, {
        ...props,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });
  }

  // Reveal scale (staggered)
  gsap.utils.toArray('.reveal-scale').forEach((el, i) => {
    gsap.to(el, {
      scale: 1,
      opacity: 1,
      duration: 0.7,
      delay: i * 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
    });
  });

  // Parallax on canopy divider
  const canopyImg = document.querySelector('.canopy-divider img');
  if (canopyImg) {
    gsap.to(canopyImg, {
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: '.canopy-divider',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // Stat counter animation
  gsap.utils.toArray('.stat-number').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => { el.textContent = Math.round(obj.val); },
    });
  });
});
