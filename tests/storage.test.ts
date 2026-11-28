import { afterEach, describe, expect, it, vi } from 'vitest';
import { CART_STORAGE_KEY, loadCart, parseCart, saveCart } from '../src/domain/storage';

const products = [{ id: 'mug' }, { id: 'lamp' }];
const lines = [{ productId: 'mug', quantity: 2 }];

describe('cart storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves and restores the cart', () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify(lines)),
      setItem: vi.fn(),
    };

    saveCart(storage, lines, products);
    expect(CART_STORAGE_KEY).toBe('team-shop-cart');
    expect(storage.setItem).toHaveBeenCalledWith('team-shop-cart', JSON.stringify(lines));
    expect(loadCart(storage, products)).toEqual(lines);
    expect(storage.getItem).toHaveBeenCalledWith(CART_STORAGE_KEY);
  });

  it('restores an empty cart for missing or empty saved data', () => {
    expect(parseCart(null, products)).toEqual([]);
    expect(parseCart('[]', products)).toEqual([]);
  });

  it('restores an empty cart for corrupt JSON and invalid cart shapes', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseCart('{', products)).toEqual([]);
    expect(parseCart('{}', products)).toEqual([]);
    expect(warning).toHaveBeenCalledTimes(2);
  });

  it('retains valid entries and discards malformed, unknown and duplicate entries', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const raw = JSON.stringify([
      null, { productId: 'mug', quantity: 0 },
      { productId: 'unknown', quantity: 1 }, ...lines, ...lines,
      { productId: 'lamp', quantity: 99 },
    ]);

    expect(parseCart(raw, products)).toEqual([
      ...lines, { productId: 'lamp', quantity: 99 },
    ]);
    expect(warning).toHaveBeenCalled();
  });

  it.each([0, -1, 1.5, 100, '2', null])('discards invalid quantity %s', (quantity) => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseCart(JSON.stringify([{ productId: 'mug', quantity }]), products)).toEqual([]);
    expect(warning).toHaveBeenCalled();
  });

  it('saves only validated entries', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = { getItem: vi.fn(() => null), setItem: vi.fn() };
    saveCart(storage, [...lines, { productId: 'missing', quantity: 1 }], products);
    expect(storage.setItem).toHaveBeenCalledWith('team-shop-cart', JSON.stringify(lines));
    expect(warning).toHaveBeenCalled();
  });

  it('continues after storage errors and reports them', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = {
      getItem: vi.fn(() => { throw new Error('read failed'); }),
      setItem: vi.fn(() => { throw new Error('write failed'); }),
    };
    expect(loadCart(storage, products)).toEqual([]);
    expect(() => saveCart(storage, lines, products)).not.toThrow();
    expect(warning).toHaveBeenCalledTimes(2);
  });
});
