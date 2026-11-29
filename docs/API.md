# API проекта

Описание публичного API модулей: что можно вызвать, что оно делает и что вернёт.
Документ описывает состояние `main` вместе с PR #23 (интерфейс и фасад стора).

Правило проекта: слой `src/domain` не знает про DOM. Хранилище передаётся
аргументом, поэтому вся логика тестируется в Node без браузера.

```text
src/
  types.ts              общие типы домена
  data/products.ts      каталог товаров (локальные данные)
  domain/catalog.ts     поиск, фильтр, сортировка
  domain/cart.ts        операции с корзиной, суммы и скидки
  domain/storage.ts     сохранение корзины в localStorage
  domain/store.ts       CartStore: состояние, подписка, сохранение
  domain/cart-store.ts  единственный экземпляр стора + фасад под имена UI
  router.ts             hash-роутер
  ui/**                 страницы и компоненты
  main.ts               точка входа
tests/                  тесты корзины, хранилища и стора
```

---

## 1. Общие типы — `src/types.ts`

```ts
export type Category = 'lamps' | 'textile' | 'ceramics' | 'paper';
export type SortOption = 'popular' | 'price-asc' | 'price-desc';

export interface Product {
  id: string;
  title: string;
  category: Category;
  price: number;      // в рублях
  rating: number;     // 0–5
  emoji: string;      // обложка вместо картинки: данные лежат в проекте
  description: string;
}

export interface CartLine {
  productId: string;
  quantity: number;   // целое, 1–99
}

export interface CartTotals {
  itemsCount: number;      // сумма всех quantity
  subtotal: number;        // сумма без скидки
  discount: number;        // скидка в рублях
  total: number;           // subtotal − discount, не меньше 0
  discountPercent: number; // применённый процент: 0, 5, 10 или 15
}

export interface CatalogQuery {
  search: string;
  category: Category | 'all';
  sort: SortOption;
}
```

Данные товаров — `src/data/products.ts`:

```ts
PRODUCTS: Product[]                              // 8 товаров
PRODUCTS_BY_ID: ReadonlyMap<string, Product>     // поиск товара по id
```

---

## 2. Каталог — `src/domain/catalog.ts`

```ts
CATEGORY_LABELS: Readonly<Record<Category, string>>
SORT_LABELS: Readonly<Record<SortOption, string>>

searchProducts(products: readonly Product[], query: string): Product[]
filterByCategory(products: readonly Product[], category: Category | 'all'): Product[]
sortProducts(products: readonly Product[], sort: SortOption): Product[]
selectProducts(products: readonly Product[], query: CatalogQuery): Product[]
```

Все функции чистые: возвращают новый массив, входной не меняют.
`selectProducts` выполняет поиск → фильтр → сортировку. Пустой поиск возвращает всё,
поиск идёт без учёта регистра по названию и описанию.

---

## 3. Корзина — `src/domain/cart.ts`

Чистые функции над массивом строк корзины.

```ts
addItem(lines, productId, products): CartLine[]
removeItem(lines, productId): CartLine[]
setQuantity(lines, productId, quantity): CartLine[]
countItems(lines): number
calculateTotals(lines, products, promoCode?): CartTotals
getDiscountPercent(promoCode?): number
```

Поведение:

| Ситуация | Результат |
|---|---|
| `addItem` с товаром, который уже в корзине | количество +1 |
| `addItem` с неизвестным `productId` | `Error('Unknown product: …')` |
| `setQuantity(…, 0)` | позиция удаляется |
| `setQuantity` с дробным или отрицательным числом | `RangeError` |
| количество больше 99 | обрезается до 99 |
| в строке корзины неизвестный товар | `calculateTotals` бросает `Error` |
| цена отрицательная или `NaN` | `RangeError` |

Денежные правила (`calculateTotals`):

| Условие | Скидка |
|---|---|
| `subtotal ≥ 8000` | 10% |
| `subtotal ≥ 4000` | 5% |
| промокод `RS2026` | 15% |
| скидка по сумме и промокод вместе | берётся больший процент, не сумма |
| неизвестный промокод | 0%, в консоль уходит предупреждение |

Промокод не зависит от регистра и пробелов. `discount` округляется до рубля,
`total = max(0, subtotal − discount)`. Пустая корзина даёт нули.

---

## 4. Хранилище — `src/domain/storage.ts`

```ts
CART_STORAGE_KEY = 'team-shop-cart'
type CartStorage = Pick<Storage, 'getItem' | 'setItem'>

parseCart(raw: string | null, products): CartLine[]
loadCart(storage: CartStorage, products): CartLine[]
saveCart(storage: CartStorage, lines, products): void
```

- в `localStorage` лежит JSON-массив `[{ "productId": "lamp-arc", "quantity": 2 }]`;
- битый JSON, не-массив, неизвестный товар, дубликат, количество вне 1–99 —
  такая строка отбрасывается, остальные остаются, страница не падает;
- ошибки самого `localStorage` (приватный режим, переполнение) перехватываются:
  чтение даёт пустую корзину, запись просто не сохраняется;
- `saveCart` перед записью прогоняет данные через `parseCart`, поэтому
  невалидное состояние в хранилище не попадает;
- промокод в `localStorage` не сохраняется — это известное ограничение.

Хранилище параметризовано (`CartStorage`), поэтому в тестах подставляется
фейковый объект без браузера.

---

## 5. Состояние — `src/domain/store.ts`

```ts
interface CartProduct { id: string; price: number }

interface CartState {
  lines: CartLine[];
  promoCode: string;
  totals: CartTotals;
}

class CartStore {
  constructor(products: readonly CartProduct[], storage: CartStorage)
  getState(): CartState
  subscribe(listener: (state: CartState) => void): () => void
  addItem(productId: string): void
  removeItem(productId: string): void
  setQuantity(productId: string, quantity: number): void
  clear(): void
  applyPromoCode(promoCode: string): void
}
```

- в конструкторе корзина восстанавливается из `storage`;
- любое изменение пересчитывает итоги, пишет их в `storage` и уведомляет подписчиков;
- `getState()` отдаёт копии строк, внешний код не может испортить состояние;
- `subscribe` возвращает функцию отписки;
- `applyPromoCode` нормализует строку (`trim` + верхний регистр),
  неизвестный код игнорирует.

---

## 6. Фасад для интерфейса — `src/domain/cart-store.ts`

Единственное место создания стора. Здесь же передаётся хранилище:

```ts
const store = new CartStore(PRODUCTS, window.localStorage);

export const cartStore = { /* методы ниже */ };
```

| Метод | Что делает |
|---|---|
| `getLines(): readonly CartLine[]` | строки корзины |
| `getTotals(): CartTotals` | итоги и процент скидки |
| `getPromoCode(): string` | текущий промокод |
| `add(productId): void` | добавить товар |
| `remove(productId): void` | удалить позицию |
| `changeQuantity(productId, quantity): void` | изменить количество |
| `clear(): void` | очистить корзину |
| `applyPromo(code): void` | применить промокод |
| `subscribe(listener): () => void` | подписка на изменения |

Зачем нужен фасад: страницы написаны против этих имён, а класс `CartStore`
называет методы иначе (`getState`, `addItem`, `setQuantity`). Фасад переводит
одни имена в другие и **не дублирует логику** — все вызовы уходят в `CartStore`.

Хранилище создаётся в одном месте. Если создать стор второй раз (например,
внутри компонента), появятся два независимых состояния, и добавленные товары
«исчезнут» при переходе между страницами.

---

## 7. Роутер — `src/router.ts`

```ts
type RouteName = 'about' | 'catalog' | 'cart';
interface Route { name: RouteName }

parseRoute(hash: string): Route
routeToHash(name: RouteName): string
navigate(name: RouteName): void
```

Маршруты: `#/` и `#/about` → «О нас», `#/catalog` → каталог, `#/cart` → корзина.
Всё неизвестное ведёт на «О нас». Поиск идёт через `Object.hasOwn`, поэтому
`#toString`, `#constructor` и `#__proto__` не достают методы из `Object.prototype`
и тоже ведут на «О нас».

---

## 8. Что вызывает интерфейс

| Файл | Обращается к |
|---|---|
| `src/ui/header.ts` | `cartStore.getLines()`, `countItems()`, `navigate()` |
| `src/ui/product-card.ts` | `cartStore.add(productId)` |
| `src/ui/pages/catalog.ts` | `selectProducts()`, `cartStore.getTotals()` |
| `src/ui/pages/cart.ts` | `cartStore.getLines/getTotals/getPromoCode/add/changeQuantity/remove/clear/applyPromo` |
| `src/main.ts` | `parseRoute()`, `cartStore.subscribe()`, рендер страниц |

Страница корзины показывает строки «Товары», «Скидка N%» и «Итого».
Кнопка «Оформить заказ» очищает корзину и показывает сообщение — оплата
не проводится, это учебный проект.

---

## 9. Примеры

```ts
// добавить товар и узнать итоги
import { cartStore } from './domain/cart-store';

cartStore.add('lamp-arc');
cartStore.changeQuantity('lamp-arc', 3);
const { itemsCount, total, discountPercent } = cartStore.getTotals();

// перерисовать счётчик в шапке при изменении корзины
const unsubscribe = cartStore.subscribe(() => updateCartBadge());
```

```ts
// чистая логика каталога без DOM
import { PRODUCTS } from './data/products';
import { selectProducts } from './domain/catalog';

const visible = selectProducts(PRODUCTS, {
  search: 'лампа',
  category: 'all',
  sort: 'price-asc',
});
```

```ts
// корзина в тестах: своё хранилище вместо localStorage
const storage = new Map<string, string>();
const store = new CartStore(PRODUCTS, {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
});
```

---

## 10. Тесты

```bash
npm test
```

| Файл | Что покрыто |
|---|---|
| `src/domain/catalog.test.ts` | поиск, фильтр, сортировка, пустой результат, отсутствие мутации |
| `src/router.test.ts` | три маршрута, пустой hash, неизвестные маршруты, защита от `Object.prototype` |
| `tests/cart.test.ts` | добавление, удаление, лимит 99, нулевое количество, скидки, промокод |
| `tests/storage.test.ts` | чтение, запись, битый JSON, дубликаты, ошибки хранилища |
| `tests/store.test.ts` | состояние, подписка, отписка, сохранение изменений |

Всего 60 тестов.
