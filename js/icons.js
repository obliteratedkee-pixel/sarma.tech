/* Иконки пакетов: выкатываются, когда пакет открыт и место иконки видно на экране.
   Ожидание нужно для перехода из шапки: иначе анимация прошла бы до прокрутки. */
(() => {
  document.querySelectorAll('.service:has(.service__icon)').forEach(item => {
    const head = item.querySelector('summary');
    const icon = item.querySelector('.service__icon');
    let seen;

    const update = () => {
      seen?.disconnect();
      if (!item.open) return item.classList.remove('is-rolled');
      // offsetTop — центр иконки. Ждём, пока покажется её верхняя четверть
      const center = icon.offsetTop;
      const quarter = Math.max(0, Math.round(center - icon.offsetHeight / 4));
      seen = new IntersectionObserver(([entry], self) => {
        if (!entry.isIntersecting) return;
        self.disconnect();
        item.classList.add('is-rolled');
      }, { rootMargin: `${center}px 0px -${quarter}px 0px` });
      seen.observe(head);
    };
    item.addEventListener('toggle', update);
    update();
  });
})();
