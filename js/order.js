/* Кнопка «Заказать» в каждом пакете. Форма на странице одна: она переезжает
   под нажатую кнопку, а введённые данные сохраняются. */
(() => {
  const root = document.documentElement;
  const main = document.querySelector('#request');
  const form = main.querySelector('.request__body');
  const select = form.querySelector('select[name="package"]');
  const requests = [main];

  document.querySelectorAll('.service--package').forEach(item => {
    const request = document.createElement('details');
    request.className = 'request';
    request.dataset.package = item.querySelector('.service__title').textContent.replace(/\s+/g, ' ').trim();
    request.innerHTML = '<summary class="button"><span class="request__open">Заказать</span><span class="request__close">Свернуть</span></summary>';
    item.querySelector('.service__body').append(request);
    requests.push(request);
  });

  requests.forEach(request => {
    const button = request.querySelector('summary');
    button.addEventListener('click', () => {
      if (request.open) return;
      const other = requests.find(item => item.open);
      const before = button.getBoundingClientRect().top;
      if (other) {
        root.classList.add('is-closing');
        other.open = false;
      }
      request.append(form);
      if (request.dataset.package) select.value = request.dataset.package;
      if (!other) return;
      // Прежняя форма закрылась: удерживаем нажатую кнопку на месте
      const shift = button.getBoundingClientRect().top - before;
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-closing')));
    });
  });
})();
