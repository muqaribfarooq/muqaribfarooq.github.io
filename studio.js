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
  const roles = ['Full-stack development', 'Applied AI', 'Kashmiri NLP'];
  let roleIndex = 0;
  let interval = 0;
  const syncMotion = () => {
    clearInterval(interval);
    roleIndex = 0;
    role.textContent = roles[0];
    if (reduced.matches) return;
    interval = setInterval(() => {
      if (document.hidden || hero.getBoundingClientRect().bottom < 60) return;
      roleIndex += 1;
      if (roleIndex === roles.length - 1) clearInterval(interval);
      role.textContent = roles[roleIndex];
      role.animate?.([{opacity: .4, transform:'translateY(5px)'}, {opacity:1, transform:'none'}], {duration:280});
    }, 2200);
  };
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
