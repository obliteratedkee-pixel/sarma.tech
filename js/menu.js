/* Подменю в шапке: при наведении под пунктом плавно раскрывается плашка.
   Скрипт открывает и закрывает её, сама анимация описана в CSS. */
(() => {
  const header = document.querySelector('.header');
  const items = [...header.querySelectorAll('.nav__item')];
  const wide = matchMedia('(min-width: 48rem)');
  const linkOf = item => item.querySelector('.nav__link');
  const menuOf = item => item.querySelector('.submenu');
  let current = null;
  let timer;
  let touch = false;

  const show = item => {
    clearTimeout(timer);
    if (item && (!wide.matches || !menuOf(item))) item = null;
    if (item === current) return;
    if (current) {
      current.classList.remove('is-open');
      linkOf(current).setAttribute('aria-expanded', 'false');
    }
    current = item;
    if (!item) return;
    item.classList.add('is-open');
    linkOf(item).setAttribute('aria-expanded', 'true');
  };
  const later = (item, delay) => {
    clearTimeout(timer);
    timer = setTimeout(show, delay, item);
  };

  items.forEach(item => {
    const link = linkOf(item);
    if (menuOf(item)) {
      link.setAttribute('aria-expanded', 'false');
      [...menuOf(item).children].forEach((li, i) => li.style.setProperty('--i', i));
    }
    link.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') later(item, menuOf(item) ? 60 : 120);
    });
    link.addEventListener('pointerleave', () => { if (!current) clearTimeout(timer); });
    // На планшете первое касание раскрывает список, второе ведёт к разделу
    link.addEventListener('click', e => {
      if (touch && wide.matches && menuOf(item) && current !== item) {
        e.preventDefault();
        show(item);
      } else show(null);
    });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible') && !touch) show(item); });
    menuOf(item)?.addEventListener('pointerenter', () => clearTimeout(timer));
    menuOf(item)?.addEventListener('click', e => { if (e.target.closest('a')) show(null); });
  });

  header.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') later(null, 120); });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) show(null);
  });
  document.addEventListener('pointerdown', e => {
    touch = e.pointerType === 'touch';
    if (!header.contains(e.target)) show(null);
  });
  document.addEventListener('keydown', e => {
    touch = false;
    if (e.key !== 'Escape' || !current) return;
    if (menuOf(current).contains(document.activeElement)) linkOf(current).focus();
    show(null);
  });
  addEventListener('resize', () => show(null));

  // Ссылка на пакет сразу раскрывает его
  const openPackage = hash => {
    const target = hash.startsWith('#package-') && document.getElementById(hash.slice(1));
    if (target) target.open = true;
  };
  header.addEventListener('click', e => {
    const link = e.target.closest('.submenu__link');
    if (link) openPackage(link.hash);
  });
  openPackage(location.hash);
})();
