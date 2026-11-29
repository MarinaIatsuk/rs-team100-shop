import { PRODUCTS_BY_ID } from '../../data/products';
import { cartStore } from '../../domain/cart-store';
import { el, formatPrice } from '../element';
import { navigate } from '../../router';

export function renderCartPage(): HTMLElement {
  const lines = cartStore.getLines();
  const totals = cartStore.getTotals();

  if (lines.length === 0) {
    return el(
      'section',
      { className: 'page' },
      el('p', { className: 'eyebrow', text: 'Корзина' }),
      el('h1', { className: 'title', text: 'Пока пусто' }),
      el('p', { className: 'lead', text: 'Добавьте что-нибудь из каталога — здесь появятся позиции и итоговая сумма.' }),
      el('a', { className: 'button button-primary', text: 'В каталог', attrs: { href: '#/catalog' } }),
    );
  }

  const list = el('ul', { className: 'cart-list' });

  for (const line of lines) {
    const product = PRODUCTS_BY_ID.get(line.productId);
    if (!product) continue;

    const decrease = el('button', {
      className: 'qty-button',
      text: '−',
      attrs: { type: 'button', 'aria-label': `Уменьшить количество «${product.title}»` },
    });
    const increase = el('button', {
      className: 'qty-button',
      text: '+',
      attrs: { type: 'button', 'aria-label': `Увеличить количество «${product.title}»` },
    });
    const remove = el('button', {
      className: 'link-button',
      text: 'Удалить',
      attrs: { type: 'button' },
    });

    decrease.addEventListener('click', () => cartStore.changeQuantity(product.id, line.quantity - 1));
    increase.addEventListener('click', () => cartStore.changeQuantity(product.id, line.quantity + 1));
    remove.addEventListener('click', () => cartStore.remove(product.id));

    list.append(
      el(
        'li',
        { className: 'cart-line' },
        el(
        'span',
        { className: 'cart-emoji' },
        el('img', {
          className: 'cart-thumb',
          attrs: { src: product.image, alt: '', loading: 'lazy', 'aria-hidden': 'true' },
        }),
      ),
        el(
          'div',
          { className: 'cart-info' },
          el('h3', { className: 'cart-title', text: product.title }),
          el('span', { className: 'cart-price', text: `${formatPrice(product.price)} × ${line.quantity}` }),
        ),
        el('div', { className: 'qty' }, decrease, el('span', { className: 'qty-value', text: String(line.quantity) }), increase),
        el('span', { className: 'cart-sum', text: formatPrice(product.price * line.quantity) }),
        remove,
      ),
    );
  }

  const promoInput = el('input', {
    className: 'input',
    attrs: { type: 'text', placeholder: 'Промокод, например RS2026', 'aria-label': 'Промокод' },
  });
  promoInput.value = cartStore.getPromoCode();

  const applyPromo = el('button', { className: 'button', text: 'Применить', attrs: { type: 'button' } });
  applyPromo.addEventListener('click', () => cartStore.applyPromo(promoInput.value));

  const clear = el('button', { className: 'button button-ghost', text: 'Очистить корзину', attrs: { type: 'button' } });
  clear.addEventListener('click', () => cartStore.clear());

  const checkout = el('button', { className: 'button button-primary', text: 'Оформить заказ', attrs: { type: 'button' } });
  checkout.addEventListener('click', () => {
    cartStore.clear();
    navigate('catalog');
    window.alert('Заказ оформлен. Спасибо!');
  });

  return el(
    'section',
    { className: 'page' },
    el('p', { className: 'eyebrow', text: 'Корзина' }),
    el('h1', { className: 'title', text: 'Ваш заказ' }),
    list,
    el('div', { className: 'promo' }, promoInput, applyPromo),
    el(
      'div',
      { className: 'totals' },
      el('div', { className: 'totals-row' }, el('span', { text: 'Товары' }), el('span', { text: formatPrice(totals.subtotal) })),
      el(
        'div',
        { className: 'totals-row' },
        el('span', { text: `Скидка ${totals.discountPercent}%` }),
        el('span', { text: `− ${formatPrice(totals.discount)}` }),
      ),
      el(
        'div',
        { className: 'totals-row totals-final' },
        el('span', { text: 'Итого' }),
        el('span', { text: formatPrice(totals.total) }),
      ),
    ),
    el('div', { className: 'cart-actions' }, clear, checkout),
  );
}
