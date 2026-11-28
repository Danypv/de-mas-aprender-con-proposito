(() => {
  const stage = document.querySelector('#inicio [data-portada]');
  if (!stage) return;
  const root = stage.closest('#inicio');
  const slides = [...stage.querySelectorAll('[data-portada-foto]')];
  if (!slides.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = Math.max(5000, Math.min(60000, Number(stage.dataset.intervalo) || 10000));
  let current = 0, timer = null, visible = true, busy = false;
  const running = () => slides.length > 1 && !reduced.matches && !document.hidden && visible;

  // Cover can need a much wider bitmap than the phone viewport. Account for
  // the frame's height and each photo's aspect ratio before choosing srcset.
  function sizeImages() {
    const box = root.getBoundingClientRect();
    for (const slide of slides) for (const node of slide.querySelectorAll('[data-aspecto]')) {
      const sizes = Math.ceil(Math.max(box.width, box.height * Number(node.dataset.aspecto))) + 'px';
      if (node.getAttribute('sizes') !== sizes) node.setAttribute('sizes', sizes);
    }
  }
  sizeImages();
  if ('ResizeObserver' in window) new window.ResizeObserver(sizeImages).observe(root);
  else window.addEventListener('resize', sizeImages);

  function load(slide) {
    if (slide.dataset.failed === 'true') return Promise.resolve(false);
    const image = slide.querySelector('img');
    return new Promise(resolve => {
      let timeout, done = false;
      const finish = success => {
        if (done) return;
        done = true;
        window.clearTimeout(timeout);
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', failed);
        if (!success) slide.dataset.failed = 'true';
        resolve(success);
      };
      const loaded = () => finish(image.naturalWidth > 0);
      const failed = () => finish(false);
      image.addEventListener('load', loaded);
      image.addEventListener('error', failed);
      timeout = window.setTimeout(failed, 15000);
      for (const node of slide.querySelectorAll('[data-srcset]')) {
        node.setAttribute('srcset', node.dataset.srcset);
        node.removeAttribute('data-srcset');
      }
      if (image.dataset.src) { image.setAttribute('src', image.dataset.src); image.removeAttribute('data-src'); }
      if (image.complete && image.naturalWidth > 0) loaded();
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = null;
    if (running() && !busy) timer = window.setTimeout(advance, interval);
  }

  async function advance() {
    timer = null;
    if (!running() || busy) return;
    busy = true;
    try {
      for (let step = 1; step < slides.length; step++) {
        const next = (current + step) % slides.length;
        if (!(await load(slides[next]))) continue;
        if (!running()) return;
        slides[next].dataset.activa = 'true';
        slides[current].dataset.activa = 'false';
        current = next;
        break;
      }
    } finally { busy = false; schedule(); }
  }

  // A failed first download leaves the brand background visible; never
  // resurrect a photograph that the editor has removed.
  const first = slides[0].querySelector('img');
  first.addEventListener('error', () => { first.style.visibility = 'hidden'; });
  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) new window.IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: 0 }).observe(root);
  schedule();
})();
