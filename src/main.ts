import './styles.css';
import { cartStore } from './domain/cart-store';
import { parseRoute, type Route } from './router';
import { el } from './ui/element';
import { renderHeader, updateCartBadge } from './ui/header';
import { renderAboutPage } from './ui/pages/about';
import { renderCatalogPage } from './ui/pages/catalog';
import { renderCartPage } from './ui/pages/cart';

const container = document.querySelector<HTMLDivElement>('#app');
if (!container) throw new Error('Не найден контейнер #app');
const root: HTMLDivElement = container;

function renderPage(route: Route): HTMLElement {
  switch (route.name) {
    case 'catalog':
      return renderCatalogPage();
    case 'cart':
      return renderCartPage();
    default:
      return renderAboutPage();
  }
}

function render(): void {
  const route = parseRoute(window.location.hash);
  root.replaceChildren(renderHeader(route.name), renderPage(route), renderFooter());
}

function renderFooter(): HTMLElement {
  return el(
    'footer',
    { className: 'footer' },
    el('span', { text: 'Учебный проект команды RS School · данные хранятся в браузере' }),
  );
}

// Перерисовываем только то, что зависит от корзины.
cartStore.subscribe(() => {
  updateCartBadge();
  if (parseRoute(window.location.hash).name === 'cart') render();
});

window.addEventListener('hashchange', render);
render();
