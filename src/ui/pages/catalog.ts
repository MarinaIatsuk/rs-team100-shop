import { CATEGORY_LABELS, SORT_LABELS, selectProducts } from '../../domain/catalog';
import { PRODUCTS } from '../../data/products';
import { cartStore } from '../../domain/cart-store';
import type { CatalogQuery, Category, SortOption } from '../../types';
import { el } from '../element';
import { renderProductCard } from '../product-card';

/** Состояние фильтров живёт в модуле, чтобы не сбрасываться при перерисовке. */
const query: CatalogQuery = { search: '', category: 'all', sort: 'popular' };

export function renderCatalogPage(): HTMLElement {
  const grid = el('div', { className: 'grid' });
  const empty = el('p', {
    className: 'empty',
    text: 'Ничего не нашлось. Попробуйте другой запрос или сбросьте фильтры.',
  });
  empty.hidden = true;

  const renderGrid = (): void => {
    const products = selectProducts(PRODUCTS, query);
    grid.replaceChildren(...products.map(renderProductCard));
    empty.hidden = products.length > 0;
  };

  const search = el('input', {
    className: 'input',
    attrs: {
      type: 'search',
      placeholder: 'Найти предмет…',
      'aria-label': 'Поиск по каталогу',
      value: query.search,
    },
  });
  search.value = query.search;
  search.addEventListener('input', () => {
    query.search = search.value;
    renderGrid();
  });

  const categories = el('div', { className: 'chips', attrs: { role: 'group', 'aria-label': 'Категории' } });
  const categoryOptions: Array<{ value: Category | 'all'; label: string }> = [
    { value: 'all', label: 'Все' },
    ...(Object.keys(CATEGORY_LABELS) as Category[]).map((value) => ({
      value,
      label: CATEGORY_LABELS[value],
    })),
  ];

  for (const option of categoryOptions) {
    const chip = el('button', {
      className: query.category === option.value ? 'chip is-active' : 'chip',
      text: option.label,
      attrs: { type: 'button' },
    });
    chip.addEventListener('click', () => {
      query.category = option.value;
      for (const sibling of categories.children) sibling.classList.remove('is-active');
      chip.classList.add('is-active');
      renderGrid();
    });
    categories.append(chip);
  }

  const sort = el('select', { className: 'input select', attrs: { 'aria-label': 'Сортировка' } });
  for (const [value, label] of Object.entries(SORT_LABELS)) {
    const option = el('option', { text: label, attrs: { value } });
    if (value === query.sort) option.selected = true;
    sort.append(option);
  }
  sort.addEventListener('change', () => {
    query.sort = sort.value as SortOption;
    renderGrid();
  });

  renderGrid();

  return el(
    'section',
    { className: 'page' },
    el('p', { className: 'eyebrow', text: 'Каталог' }),
    el('h1', { className: 'title', text: 'Предметы для дома' }),
    el('div', { className: 'toolbar' }, search, sort),
    categories,
    grid,
    empty,
    el(
      'p',
      { className: 'hint' },
      el('span', { text: `В корзине: ${cartStore.getTotals().itemsCount} шт.` }),
    ),
  );
}
