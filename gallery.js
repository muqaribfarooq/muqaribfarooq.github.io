const viewer = document.querySelector('dialog');
const slides = Array.from(document.querySelectorAll('[data-view]'));

if (viewer && typeof viewer.showModal === 'function' && slides.length) {
  const title = viewer.querySelector('h2');
  const image = viewer.querySelector('img');
  const original = viewer.querySelector('.original');
  let current = 0;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    title.textContent = slide.dataset.view;
    image.src = slide.href;
    image.alt = slide.querySelector('img').alt;
    original.href = slide.href;
  }

  slides.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showSlide(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('.close-viewer').addEventListener('click', () => viewer.close());
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showSlide(current + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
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
