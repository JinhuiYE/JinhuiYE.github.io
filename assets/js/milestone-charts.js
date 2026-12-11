// Decorative chart animations. All data and complete charts remain in the HTML.
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...document.querySelectorAll('[data-milestone-chart]')].flatMap(chart =>
    chart.dataset.milestoneChart === 'ranking' ? [...chart.children] : [chart]
  );
  if (!targets.length || preference.matches || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.chartState = 'revealed';
      observer.unobserve(entry.target);
    }
  }, { threshold: .12, rootMargin: '0px 0px -32px 0px' });

  for (const target of targets) {
    if (target.dataset.chartState) continue;
    target.dataset.chartState = 'pending';
    observer.observe(target);
  }

  // A preference change finishes every chart immediately, without replaying it.
  preference.addEventListener?.('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    for (const target of targets) target.dataset.chartState = 'static';
  });
})();
