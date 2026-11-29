import { cartStore } from '../domain/cart-store';
import { CATEGORY_LABELS } from '../domain/catalog';
import type { Product } from '../types';
import { el, formatPrice } from './element';

function showProductDetails(product: Product, card: HTMLElement): void {
  const titleId = `product-details-${product.id}`;
  const close = el('button', {
    className: 'product-dialog-close',
    text: '×',
    attrs: { type: 'button', 'aria-label': 'Закрыть', autofocus: '' },
  });
  const dialog = el(
    'dialog',
    { className: 'product-dialog', attrs: { 'aria-labelledby': titleId } },
    close,
    el('img', {
      className: 'product-dialog-image',
      attrs: { src: product.image, alt: product.title },
    }),
    el(
      'div',
      { className: 'product-dialog-content' },
      el('span', { className: 'product-dialog-category', text: CATEGORY_LABELS[product.category] }),
      el('h2', { className: 'product-dialog-title', text: product.title, attrs: { id: titleId } }),
      el('p', { className: 'product-dialog-description', text: product.description }),
      el('span', { className: 'product-dialog-price', text: formatPrice(product.price) }),
    ),
  );
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => dialog.remove());
  card.append(dialog);
  dialog.showModal();
}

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

  const imageButton = el(
    'button',
    {
      className: 'card-media',
      attrs: { type: 'button', 'aria-label': `Подробнее о товаре «${product.title}»` },
    },
    el('img', {
      className: 'card-image',
      attrs: { src: product.image, alt: '', loading: 'lazy' },
    }),
  );

  const card = el(
    'article',
    { className: 'card' },
    imageButton,
    el(
      'div',
      { className: 'card-body' },
      el('span', { className: 'tag', text: CATEGORY_LABELS[product.category] }),
      el('h3', { className: 'card-title', text: product.title }),
      el(
        'div',
        { className: 'card-description' },
        el('p', { className: 'card-copy', text: product.description }),
      ),
      el(
        'div',
        { className: 'card-footer' },
        el('span', { className: 'price', text: formatPrice(product.price) }),
        el('span', { className: 'rating', text: `★ ${product.rating.toFixed(1)}` }),
      ),
      button,
    ),
  );
  imageButton.addEventListener('click', () => showProductDetails(product, card));
  return card;
}
