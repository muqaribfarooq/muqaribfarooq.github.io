const viewer = document.querySelector('dialog');
const title = viewer.querySelector('h2');
const image = viewer.querySelector('img');
const original = viewer.querySelector('.original');
if (typeof viewer.showModal === 'function') {
  document.querySelectorAll('[data-view]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.dataset.view;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      original.href = link.href;
      viewer.showModal();
    });
  });
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
}
