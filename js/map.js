/* Карта плавно приближается к выделенным регионам при прокрутке вниз
   и отдаляется при прокрутке вверх */
(() => {
  const box = document.querySelector('.map__box');
  const svg = box.querySelector('.map__svg');
  const zoom = parseFloat(getComputedStyle(svg).getPropertyValue('--map-zoom'));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const START = 0.72;    // верх карты на этой доле высоты экрана: зум начинается
  const END = 0.08;      // здесь карта приближена полностью
  const INERTIA = 170;   // мс: насколько мягко карта догоняет прокрутку

  let current = null;
  let last = 0;
  let frame = 0;

  const target = () => {
    if (calm.matches) return 0;
    const top = box.getBoundingClientRect().top / window.innerHeight;
    const t = Math.min(1, Math.max(0, (START - top) / (START - END)));
    return t * t * (3 - 2 * t);
  };

  const step = now => {
    const goal = target();
    current += (goal - current) * (1 - Math.exp(-Math.min(now - last, 50) / INERTIA));
    last = now;
    const done = Math.abs(goal - current) < 0.0005;
    if (done) current = goal;
    // Степень, а не сложение: так скорость приближения на глаз равномерная
    svg.style.transform = `scale(${zoom ** (current - 1)})`;
    frame = done ? 0 : requestAnimationFrame(step);
  };

  const update = () => {
    if (current === null) current = target();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  calm.addEventListener('change', update);
  update();
})();
