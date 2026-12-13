const viewer = document.querySelector('dialog');
const slides = [...document.querySelectorAll('[data-view]')];
if (viewer && typeof viewer.showModal === 'function' && slides.length) {
  const title = viewer.querySelector('h2');
  const image = viewer.querySelector('img');
  const original = viewer.querySelector('.original');
  const position = viewer.querySelector('#viewer-position');
  const arrows = [...viewer.querySelectorAll('[data-step]')];
  let queue = [];
  let current = 0;
  let opener;

  function showSlide(index) {
    current = (index + queue.length) % queue.length;
    const slide = queue[current];
    title.textContent = slide.dataset.view;
    image.src = slide.href;
    image.alt = slide.querySelector('img').alt;
    original.href = slide.href;
    position.textContent = `${current + 1} / ${queue.length}`;
  }
  function open(slide, group, link) {
    queue = group;
    opener = link;
    arrows.forEach(button => { button.hidden = queue.length < 2; });
    showSlide(queue.indexOf(slide));
    viewer.showModal();
  }
  function modified(event) {
    return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  }
  for (const slide of slides) {
    slide.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      const group = slide.closest('.tiles')
        ? slides.filter(item => item.closest('.tiles') && !item.closest('[hidden]'))
        : [slide];
      open(slide, group, slide);
    });
  }
  const preview = document.querySelector('[data-run-preview]');
  preview?.addEventListener('click', event => {
    if (modified(event)) return;
    const group = slides.filter(slide => slide.closest('figure')?.dataset.kind === 'runs');
    const imageLink = group.find(slide => slide.href === preview.href);
    if (!imageLink) return;
    event.preventDefault();
    open(imageLink, group, preview);
  });
  viewer.querySelector('.close-viewer').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus({preventScroll:true}));
  arrows.forEach(button => button.addEventListener('click', () => showSlide(current + Number(button.dataset.step))));
  viewer.addEventListener('keydown', event => {
    if (queue.length > 1 && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
}

// Keep the real results in the HTML for screen readers and no-JS visitors.
const results = document.querySelector('.metrics');

if (results && 'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  function ordinal(n) {
    const lastTwo = n % 100;
    if (lastTwo >= 11 && lastTwo <= 13) return n + 'th';
    return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  }

  const resultsObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.35)) return;
    resultsObserver.disconnect();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const counters = Array.from(results.querySelectorAll('dd')).flatMap(cell => {
      const final = cell.textContent.trim();
      const parts = /^(\d+)(?:\.(\d+)|(st|nd|rd|th))?$/.exec(final);
      if (!parts) return [];

      const decimals = parts[2]?.length ?? 0;
      const scale = 10 ** decimals;
      const units = Number(parts[1] + (parts[2] || ''));
      const label = document.createElement('span');
      label.textContent = final;
      label.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0';
      const display = document.createElement('span');
      display.setAttribute('aria-hidden', 'true');
      display.textContent = decimals ? (0).toFixed(decimals) : '0';
      cell.replaceChildren(label, display);
      return [{ display, final, decimals, scale, units, isRank: Boolean(parts[3]) }];
    });

    if (!counters.length) return;
    let start;
    const duration = 1300;
    function count(now) {
      start ??= now;
      const progress = Math.min((now - start) / duration, 1);
      const done = progress >= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const { display, final, decimals, scale, units, isRank } of counters) {
        const eased = isRank ? progress : 1 - (1 - progress) ** 2;
        const value = Math.min(Math.floor(units * eased), units - 1);
        display.textContent = done ? final : isRank
          ? (value > 0 ? ordinal(value) : '0')
          : (Math.max(0, value) / scale).toFixed(decimals);
      }
      if (!done) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }, { threshold: 0.35 });

  resultsObserver.observe(results);
}


// A short, one-time reveal that never hides content when motion is disabled.
if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nameHeading = document.querySelector('#name');
  const about = document.querySelector('#about');
  const activeReveals = new Set();

  motion.addEventListener?.('change', event => {
    if (event.matches) {
      activeReveals.forEach(reveal => reveal.cancel());
      activeReveals.clear();
    }
  });

  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.2) continue;
      revealObserver.unobserve(entry.target);
      if (motion.matches) continue;
      const parts = entry.target === about ? [...about.children] : [entry.target];
      parts.forEach((part, index) => {
        const reveal = part.animate(
          [{ opacity: 0.55, transform: 'translateY(8px)' },
           { opacity: 1, transform: 'translateY(0)' }],
          { duration: 420, delay: index * 70, easing: 'ease-out', fill: 'backwards' }
        );
        activeReveals.add(reveal);
        reveal.addEventListener('finish', () => activeReveals.delete(reveal), { once: true });
      });
    }
  }, { threshold: 0.2 });

  const supportingSections = document.querySelectorAll(
    '.project-head, .translation-pair, .tiles figure, .contact-panel'
  );
  [nameHeading, about, ...supportingSections].filter(Boolean)
    .forEach(target => revealObserver.observe(target));
}
