import type { CartLine } from './cart';

export const CART_STORAGE_KEY = 'team-shop-cart';

export type CartStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function parseCart(
  raw: string | null,
  products: readonly { id: string }[],
): CartLine[] {
  if (raw === null) return [];

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.warn('Invalid cart data: malformed JSON', error);
      return [];
    }
    throw error;
  }

  if (!Array.isArray(data)) {
    console.warn('Invalid cart data: expected an array');
    return [];
  }

  const ids = new Set(products.map((product) => product.id));
  const seen = new Set<string>();
  const lines: CartLine[] = [];
  for (const item of data as unknown[]) {
    if (typeof item !== 'object' || item === null || !('productId' in item) ||
        typeof item.productId !== 'string' || !ids.has(item.productId) ||
        seen.has(item.productId) || !('quantity' in item) ||
        typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > 99) {
      console.warn('Invalid cart data: discarded an invalid or duplicate item');
      continue;
    }
    seen.add(item.productId);
    lines.push({ productId: item.productId, quantity: item.quantity });
  }
  return lines;
}

export function loadCart(storage: CartStorage, products: readonly { id: string }[]): CartLine[] {
  let raw: string | null;
  try {
    raw = storage.getItem(CART_STORAGE_KEY);
  } catch (error) {
    console.warn('Could not read cart from storage', error);
    return [];
  }
  return parseCart(raw, products);
}

export function saveCart(
  storage: CartStorage,
  lines: readonly CartLine[],
  products: readonly { id: string }[],
): void {
  const raw = JSON.stringify(parseCart(JSON.stringify(lines), products));
  try {
    storage.setItem(CART_STORAGE_KEY, raw);
  } catch (error) {
    console.warn('Could not save cart to storage', error);
  }
}
