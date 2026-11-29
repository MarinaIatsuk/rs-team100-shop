import { cartStore } from '../domain/cart-store';
import { countItems } from '../domain/cart';
import { navigate, type RouteName } from '../router';
import { el } from './element';

const NAV: ReadonlyArray<{ name: RouteName; label: string }> = [
  { name: 'about', label: 'О нас' },
  { name: 'catalog', label: 'Каталог' },
  { name: 'cart', label: 'Корзина' },
];

export function renderHeader(current: RouteName): HTMLElement {
  const nav = el('nav', { className: 'nav' });

  for (const item of NAV) {
    const link = el('a', {
      className: item.name === current ? 'nav-link is-active' : 'nav-link',
      text: item.label,
      attrs: { href: item.name === 'about' ? '#/' : `#/${item.name}` },
    });
    if (item.name === 'cart') {
      const badge = el('span', {
        className: 'cart-badge',
        text: String(countItems(cartStore.getLines())),
        attrs: { 'data-cart-count': '' },
      });
      link.append(badge);
    }
    link.addEventListener('click', (event) => {
      event.preventDefault();
      navigate(item.name);
    });
    nav.append(link);
  }

  return el(
    'header',
    { className: 'header' },
    el(
      'a',
      { className: 'logo', attrs: { href: '#/' } },
      el('span', { className: 'logo-mark', text: '◈' }),
      el('span', { text: 'Полка' }),
    ),
    nav,
  );
}

export function updateCartBadge(): void {
  const badge = document.querySelector<HTMLElement>('[data-cart-count]');
  if (badge) badge.textContent = String(countItems(cartStore.getLines()));
}
