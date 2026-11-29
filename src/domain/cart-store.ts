import { PRODUCTS } from '../data/products';
import type { CartLine, CartTotals } from '../types';
import { CartStore } from './store';

/**
 * Единственная точка создания стора корзины.
 * Хранилище передаём сюда, в главный файл, — как договорились в ревью PR #21.
 */
const store = new CartStore(PRODUCTS, window.localStorage);

/**
 * Фасад под имена, которых ждут страницы.
 * Логику не дублирует: все вызовы уходят в CartStore.
 */
export const cartStore = {
  getLines: (): readonly CartLine[] => store.getState().lines,
  getTotals: (): CartTotals => store.getState().totals,
  getPromoCode: (): string => store.getState().promoCode,
  add: (productId: string): void => store.addItem(productId),
  remove: (productId: string): void => store.removeItem(productId),
  changeQuantity: (productId: string, quantity: number): void =>
    store.setQuantity(productId, quantity),
  clear: (): void => store.clear(),
  applyPromo: (code: string): void => store.applyPromoCode(code),
  subscribe: (listener: () => void): (() => void) =>
    store.subscribe(() => {
      listener();
    }),
};