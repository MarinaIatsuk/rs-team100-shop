import { cartStore } from '../domain/cart-store';
import { CATEGORY_LABELS } from '../domain/catalog';
import type { Product } from '../types';
import { el, formatPrice } from './element';

export function renderProductCard(product: Product): HTMLElement {
  const button = el('button', {
    className: 'button button-primary',
    text: 'В корзину',
    attrs: { type: 'button', 'aria-label': `Добавить «${product.title}» в корзину` },
  });

  button.addEventListener('click', () => {
    cartStore.add(product.id);
    button.textContent = 'Добавлено';
    button.classList.add('is-added');
    window.setTimeout(() => {
      button.textContent = 'В корзину';
      button.classList.remove('is-added');
    }, 900);
  });

  return el(
    'article',
    { className: 'card' },
    el(
      'div',
      { className: 'card-media' },
      el('img', {
        className: 'card-image',
        attrs: { src: product.image, alt: '', loading: 'lazy', 'aria-hidden': 'true' },
      }),
    ),
    el(
      'div',
      { className: 'card-body' },
      el('span', { className: 'tag', text: CATEGORY_LABELS[product.category] }),
      el('h3', { className: 'card-title', text: product.title }),
      el('p', { className: 'card-copy', text: product.description }),
      el(
        'div',
        { className: 'card-footer' },
        el('span', { className: 'price', text: formatPrice(product.price) }),
        el('span', { className: 'rating', text: `★ ${product.rating.toFixed(1)}` }),
      ),
      button,
    ),
  );
}
