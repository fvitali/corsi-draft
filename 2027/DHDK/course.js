(() => {
  // Retain links to the course index when opened locally as well as over HTTP.
  const index = new URL('../index.html', document.baseURI);
  for (const link of document.querySelectorAll('.deck-logo, .unibo-signature')) {
    link.href = index;
    link.setAttribute('aria-label', 'Return to the course index');
  }

  // A state that replaces another needs a separate page in the handout.
  // Build print copies only during printing, never in the presentation array.
  const stage = document.querySelector('.slide-deck');
  const originals = [...stage.querySelectorAll(':scope > .slide')];
  let printing = false;

  function preparePrint() {
    if (printing) return;
    printing = true;
    // In a PDF the institutional signature links to the handout's own contents.
    document.querySelectorAll('.unibo-signature').forEach(link => {
      link.setAttribute('href', '#introduction');
    });
    for (const page of originals) {
      const states = page.querySelectorAll('.states > .state');
      const count = Number(page.dataset.printStages) || states.length;
      if (!count) continue;
      const number = page.querySelector('.footer-page-number').textContent;
      let previous = page;
      for (let i = 0; i < count; i++) {
        const view = i ? page.cloneNode(true) : page;
        if (i) {
          view.dataset.printCopy = '';
          view.id = page.id + '-print-' + i;
          previous.after(view);
        }
        view.dataset.printStage = i;
        view.querySelectorAll('.states > .state').forEach((state, j) => {
          state.classList.toggle('print-state', i === j);
        });
        view.querySelector('.footer-page-number').textContent =
          number + ' · ' + (i + 1) + '/' + count;
        previous = view;
      }
    }
  }

  function restoreScreen() {
    stage.querySelectorAll('[data-print-copy]').forEach(view => view.remove());
    for (const page of originals) {
      if (!page.hasAttribute('data-print-stage')) continue;
      delete page.dataset.printStage;
      const label = page.querySelector('.footer-page-number');
      label.textContent = label.textContent.split(' · ')[0];
      page.querySelectorAll('.print-state').forEach(s => s.classList.remove('print-state'));
    }
    document.querySelectorAll('.unibo-signature').forEach(link => {
      link.href = index;
    });
    printing = false;
  }
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', restoreScreen);
})();
