import { createMilestoneScene } from './milestone-scene.js';

const SLIDES = [
  {
    id: 'citations',
    theme: 'citations',
    barTitle: '1,000 Citations',
    caption: 'A milestone, made together',
    href: 'events/1000-citations/',
    ariaLabel: 'Celebrate 1,000 citations with Jinhui. View the milestone story.',
  },
  {
    id: 'dream',
    theme: 'dream',
    barTitle: 'Academic Dream',
    subtitle: 'Make knowledge move',
    caption: 'Perception → memory → action',
    href: 'events/1000-citations/',
    ariaLabel: 'Realizing an academic dream. View the 1,000-citation milestone story.',
  },
];

const ROTATE_MS = 3000;

const card = document.querySelector('[data-celebration]');
if (card) {
  const canvas = card.querySelector('canvas');
  const link = card.querySelector('.milestone-card-link');
  const barTitle = card.querySelector('[data-card-title]');
  const captionText = card.querySelector('[data-card-caption]');
  const button = card.querySelector('.milestone-motion-toggle');
  const switcher = card.querySelector('.milestone-slide-dots');
  const dotButtons = [...card.querySelectorAll('[data-slide-index]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let manuallyPaused = reducedMotion.matches;
  let inView = false;
  let activeIndex = 0;
  let rotateTimer = null;
  let scene;

  try {
    scene = createMilestoneScene(canvas, {
      mode: 'card',
      theme: SLIDES[0].theme,
      autoplay: false,
      quiet: reducedMotion.matches,
    });
    if (scene) {
      card.dataset.ready = '';
      if (button) button.hidden = false;
      if (switcher) switcher.hidden = false;
    }
  } catch (error) {
    console.warn('Celebration preview unavailable.', error);
  }

  if (scene) {
    const applySlide = (index) => {
      activeIndex = (index + SLIDES.length) % SLIDES.length;
      const slide = SLIDES[activeIndex];
      scene.setTheme(slide.theme, slide.subtitle);
      if (barTitle) barTitle.textContent = slide.barTitle;
      if (captionText) captionText.textContent = slide.caption;
      if (link) {
        link.setAttribute('href', slide.href);
        link.setAttribute('aria-label', slide.ariaLabel);
      }
      dotButtons.forEach((dot, i) => {
        const selected = i === activeIndex;
        dot.setAttribute('aria-pressed', String(selected));
        dot.dataset.active = String(selected);
      });
    };

    const stopRotation = () => {
      if (rotateTimer !== null) {
        clearInterval(rotateTimer);
        rotateTimer = null;
      }
    };

    const syncRotation = () => {
      stopRotation();
      const canRotate = inView && !document.hidden && !manuallyPaused && !reducedMotion.matches && SLIDES.length > 1;
      if (canRotate) {
        rotateTimer = setInterval(() => applySlide(activeIndex + 1), ROTATE_MS);
      }
    };

    const sync = () => {
      const running = inView && !document.hidden && !manuallyPaused;
      running ? scene.play() : scene.pause();
      card.dataset.motion = running ? 'running' : 'paused';
      if (button) {
        button.setAttribute('aria-pressed', String(manuallyPaused));
        button.setAttribute('aria-label', manuallyPaused ? 'Play celebration animation' : 'Pause celebration animation');
        button.title = manuallyPaused ? 'Play celebration' : 'Pause celebration';
        button.firstElementChild.textContent = manuallyPaused ? '▷' : 'Ⅱ';
      }
      syncRotation();
    };

    button?.addEventListener('click', () => {
      manuallyPaused = !manuallyPaused;
      if (!manuallyPaused) scene.setQuiet(false);
      sync();
    });

    dotButtons.forEach((dot) => {
      dot.addEventListener('click', () => {
        const index = Number(dot.dataset.slideIndex);
        if (!Number.isNaN(index)) {
          applySlide(index);
          syncRotation();
        }
      });
    });

    reducedMotion.addEventListener('change', () => {
      manuallyPaused = reducedMotion.matches;
      scene.setQuiet(reducedMotion.matches);
      sync();
    });
    document.addEventListener('visibilitychange', sync);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      }, { threshold: 0.12 }).observe(card);
    } else {
      inView = true;
    }

    applySlide(0);
    sync();
  }
}
