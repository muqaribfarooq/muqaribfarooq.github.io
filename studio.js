(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const setTheme = (mode) => {
    root.dataset.theme = mode;
    const isLight = mode === 'light';
    theme.textContent = isLight ? 'Dark mode' : 'Light mode';
    document.querySelector('meta[name=theme-color]').content = isLight ? '#f0f4f1' : '#0c1419';
  };
  setTheme(root.dataset.theme);
  theme.hidden = false;
  theme.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('mf-theme', root.dataset.theme); } catch {}
  });
  const hero = document.querySelector('.hero');
  const role = document.querySelector('#hero-role');
  const motionToggle = document.querySelector('#hero-role-toggle');
  const roles = [...document.querySelectorAll('.hero-role-measure')].map(el => el.textContent.trim());
  let phrase = 0, count = roles[0].length, deleting = true, timer, paused = false;

  function tick() {
    if (paused || reduced.matches) return;
    if (document.hidden || hero.getBoundingClientRect().bottom < 60) {
      timer = setTimeout(tick, 350);
      return;
    }
    let delay;
    const current = roles[phrase];
    if (deleting) {
      count -= 1;
      role.textContent = current.slice(0, count);
      delay = 28;
      if (count === 0) {
        deleting = false;
        phrase = (phrase + 1) % roles.length;
        delay = 240;
      }
    } else {
      count += 1;
      role.textContent = current.slice(0, count);
      delay = 47;
      if (count === current.length) {
        deleting = true;
        delay = 2100;
      }
    }
    timer = setTimeout(tick, delay);
  }

  const syncMotion = () => {
    clearTimeout(timer);
    role.textContent = roles[0];
    phrase = 0;
    count = roles[0].length;
    deleting = true;
    motionToggle.hidden = reduced.matches;
    if (!reduced.matches && !paused) timer = setTimeout(tick, 2100);
  };
  motionToggle.addEventListener('click', () => {
    paused = !paused;
    clearTimeout(timer);
    motionToggle.textContent = paused ? 'Resume text animation' : 'Pause text animation';
    if (!paused && !reduced.matches) timer = setTimeout(tick, 350);
  });
  syncMotion();
  reduced.addEventListener?.('change', syncMotion);
  if (matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      if (reduced.matches || event.pointerType !== 'mouse') return;
      const box = hero.getBoundingClientRect();
      hero.style.setProperty('--hero-x', ((event.clientX - box.left) / box.width - .5) * 18 + 'px');
      hero.style.setProperty('--hero-y', ((event.clientY - box.top) / box.height - .5) * 10 + 'px');
    });
    hero.addEventListener('pointerleave', () => { hero.style.removeProperty('--hero-x'); hero.style.removeProperty('--hero-y'); });
  }
  const links = [...document.querySelectorAll('.site-nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let queued = false;
  const updateScroll = () => {
    queued = false;
    const available = root.scrollHeight - innerHeight;
    root.style.setProperty('--read', available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0);
    let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .38);
    if (available - scrollY <= 3 && available > 0) active = sections.length - 1;
    links.forEach((link, i) => i === active ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
  };
  const scheduleScroll = () => {
    if (!queued) { queued = true; requestAnimationFrame(updateScroll); }
  };
  addEventListener('scroll', scheduleScroll, {passive:true});
  addEventListener('resize', scheduleScroll);
  updateScroll();

  const options = document.querySelector('.run-options');
  const runs = [
    ['BPCC-only run', 'IndicTrans2 1B trained with DistributedDataParallel on BPCC. Submitted by Suhaib Fida.', 'assets/kaggle-896.webp'],
    ['Combined-data run', 'IndicTrans2 1B used BPCC and SMUQamar with DistributedDataParallel and a beam width of five. Submitted by Muqarib Farooq.', 'assets/kaggle-966.webp'],
    ['Best Kaggle run', 'Sarvam-Translate 4B with QLoRA: one epoch, beam width six and a 232-token generation limit.', 'assets/submission.png']
  ];
  options.hidden = false;
  options.addEventListener('click', (event) => {
    const button = event.target.closest('[data-run]');
    if (!button) return;
    const [title, body, href] = runs[Number(button.dataset.run)];
    options.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    document.querySelectorAll('[data-bar]').forEach(bar => bar.classList.toggle('on', bar.dataset.bar === button.dataset.run));
    document.querySelector('#run-title').textContent = title;
    document.querySelector('#run-body').textContent = body;
    document.querySelector('#run-proof').href = href;
  });
  const filters = document.querySelector('.filter-row');
  filters.hidden = false;
  const filterStatus = document.querySelector('#filter-status');
  filterStatus.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    filters.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    let count = 0;
    document.querySelectorAll('.tiles figure[data-kind]').forEach(tile => {
      tile.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== tile.dataset.kind;
      if (!tile.hidden) count++;
    });
    filterStatus.textContent = count + ' gallery items';
  });
  const copyButton = document.querySelector('#copy-email');
  if (copyButton && typeof navigator.clipboard?.writeText === 'function') {
    copyButton.closest('.copy-row').hidden = false;
    const email = document.querySelector('.contact-actions a[href^="mailto:"]').getAttribute('href').slice(7);
    const status = document.querySelector('#copy-status');
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = 'Email copied';
      } catch {
        status.textContent = email;
      }
    });
  }
})();

(() => {
  const next = document.querySelector('#next-tech-quote');
  const output = document.querySelector('#tech-quote-text');
  if (!next || !output) return;
  const quotes = [
    "Good code makes the next change easier.",
    "A useful test fails for a reason you can explain.",
    "The best bug report shows what happened, not just what broke.",
    "Name the problem before you name the framework.",
    "Fast is useful. Predictably fast is better.",
    "Version control lets you be bold without losing your way back.",
    "Measure first. Optimize the part that actually costs you time.",
    "A clever shortcut is expensive if every teammate has to rediscover it.",
    "An empty state is part of the product, not an edge case.",
    "The best data pipeline makes missing data hard to mistake for zero.",
    "A model score tells you where to look. An example tells you what to fix.",
    "Better examples can teach a model more than another hour of training.",
    "A translation can get the words right and still miss the meaning.",
    "If the AI is guessing, the interface should say so.",
    "Make the easy path safe and the unusual path possible.",
    "Documentation is a note to the next person, including future you."
  ];
  let last = 0;
  let queue = [];

  function shuffle(excludeFirstCycleQuote = false) {
    queue = quotes.map((_, i) => i).filter(i => !excludeFirstCycleQuote || i !== last);
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    if (queue[0] === last) [queue[0], queue[1]] = [queue[1], queue[0]];
  }
  shuffle(true);
  next.hidden = false;
  next.addEventListener('click', () => {
    if (!queue.length) shuffle();
    last = queue.shift();
    output.textContent = quotes[last];
  });
})();
