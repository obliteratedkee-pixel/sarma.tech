/* Раскрытый раздел закрывается сам, когда следующий за ним заголовок
   ушёл под шапку. Сам по себе скрипт ничего не открывает. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const items = [...document.querySelectorAll('.service, .works__item')];
  const heads = [...document.querySelectorAll('main summary')];

  // Следующий заголовок после раздела, не считая вложенных в него
  const nextHead = new Map(items.map(item => [item, heads.find(head =>
    !item.contains(head) &&
    item.compareDocumentPosition(head) & Node.DOCUMENT_POSITION_FOLLOWING)]));

  const closePassed = () => {
    const line = header.getBoundingClientRect().bottom;
    const passed = items.filter(item => {
      const outer = item.parentElement.closest('details');
      return item.open && (!outer || outer.open) &&
        !item.querySelector('.request[open]') &&  // не прячем форму, пока её заполняют
        nextHead.get(item)?.getBoundingClientRect().bottom <= line;
    });
    if (!passed.length) return;

    // Закрываем без анимации и сдвигаем прокрутку, чтобы текст на экране не прыгнул
    const anchor = nextHead.get(passed[0]);
    root.classList.add('is-closing');
    const before = anchor.getBoundingClientRect().top;
    passed.forEach(item => { item.open = false; });
    const shift = anchor.getBoundingClientRect().top - before;
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-closing')));
  };

  // Ждём паузы в прокрутке: так не сбиваются инерция на телефоне и переходы из меню
  let timer;
  window.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(closePassed, 120);
  }, { passive: true });
})();
