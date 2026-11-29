import { afterEach, describe, expect, it, vi } from 'vitest';
import { CartStore } from '../src/domain/store';

const products = [
  { id: 'mug', title: 'Mug', price: 100 },
  { id: 'lamp', title: 'Lamp', price: 250 },
];

function createStorage(initial: string | null = null) {
  let value = initial;
  return {
    getItem: vi.fn(() => value),
    setItem: vi.fn((_key: string, next: string) => { value = next; }),
  };
}

describe('CartStore', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads persisted items, calculates totals and saves changes', () => {
    const storage = createStorage('[{"productId":"mug","quantity":2}]');
    const store = new CartStore(products, storage);
    expect(store.getState().totals.total).toBe(200);
    store.addItem('lamp');
    expect(store.getState().totals.total).toBe(450);
    expect(JSON.parse(storage.setItem.mock.calls[0]?.[1] ?? '')).toEqual([
      { productId: 'mug', quantity: 2 },
      { productId: 'lamp', quantity: 1 },
    ]);
  });

  it('notifies subscribers and supports unsubscription', () => {
    const store = new CartStore(products, createStorage());
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.addItem('mug');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].lines).toEqual([{ productId: 'mug', quantity: 1 }]);
    unsubscribe();
    store.removeItem('mug');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('restores the latest saved cart in a new store', () => {
    const storage = createStorage();
    const store = new CartStore(products, storage);
    store.addItem('mug');
    store.setQuantity('mug', 3);
    store.addItem('lamp');
    store.removeItem('lamp');
    expect(new CartStore(products, storage).getState().lines)
      .toEqual([{ productId: 'mug', quantity: 3 }]);
    store.clear();
    expect(new CartStore(products, storage).getState().lines).toEqual([]);
  });

  it('continues with an empty cart when the saved JSON is corrupt', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = createStorage('{');
    const store = new CartStore(products, storage);
    expect(store.getState().lines).toEqual([]);
    store.addItem('mug');
    expect(new CartStore(products, storage).getState().lines)
      .toEqual([{ productId: 'mug', quantity: 1 }]);
    expect(warning).toHaveBeenCalled();
  });

  it('starts with the valid lines when stored data is partly invalid', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = new CartStore(products, createStorage(
      '[{"productId":"missing","quantity":1},{"productId":"mug","quantity":2}]',
    ));
    expect(store.getState().lines).toEqual([{ productId: 'mug', quantity: 2 }]);
    expect(warning).toHaveBeenCalled();
  });

  it('changes quantities, removes and clears items', () => {
    const store = new CartStore(products, createStorage());
    store.addItem('mug');
    store.setQuantity('mug', 2);
    expect(store.getState().totals.itemsCount).toBe(2);
    store.setQuantity('mug', 0);
    expect(store.getState().lines).toEqual([]);
    store.addItem('lamp');
    store.clear();
    expect(store.getState().lines).toEqual([]);
  });

  it('does not expose mutable state', () => {
    const store = new CartStore(products, createStorage());
    store.addItem('mug');
    const state = store.getState();
    state.lines[0]!.quantity = 50;
    state.lines.push({ productId: 'lamp', quantity: 1 });
    expect(store.getState().totals.itemsCount).toBe(1);
    expect(store.getState().lines).toEqual([{ productId: 'mug', quantity: 1 }]);
  });

  it('updates state and notifies subscribers even if saving fails', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = createStorage();
    storage.setItem.mockImplementation(() => { throw new Error('write failed'); });
    const store = new CartStore(products, storage);
    const listener = vi.fn();
    store.subscribe(listener);
    expect(() => store.addItem('mug')).not.toThrow();
    expect(store.getState().lines).toEqual([{ productId: 'mug', quantity: 1 }]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalled();
  });

  it('applies a normalized promo code and updates subscribers with discounted totals', () => {
    const store = new CartStore(products, createStorage());
    store.addItem('mug');
    const listener = vi.fn();
    store.subscribe(listener);
    store.applyPromoCode(' rs2026 ');
    expect(store.getState().promoCode).toBe('RS2026');
    expect(store.getState().totals.total).toBe(85);
    expect(listener).toHaveBeenCalledTimes(1);
    store.applyPromoCode(' ');
    expect(store.getState().promoCode).toBe('');
    expect(store.getState().totals.total).toBe(100);
  });

  it('ignores an unknown promo code without replacing the active one', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = new CartStore(products, createStorage());
    store.applyPromoCode('RS2026');
    const listener = vi.fn();
    store.subscribe(listener);
    store.applyPromoCode('unknown');
    expect(store.getState().promoCode).toBe('RS2026');
    expect(listener).not.toHaveBeenCalled();
    expect(warning).toHaveBeenCalledWith('Unknown promo code: UNKNOWN');
    warning.mockRestore();
  });
});
