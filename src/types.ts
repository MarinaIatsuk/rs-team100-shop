export type Category = 'lamps' | 'textile' | 'ceramics' | 'paper';

export interface Product {
  id: string;
  title: string;
  category: Category;
  price: number;
  rating: number;
  image: string;
  description: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartTotals {
  itemsCount: number;
  subtotal: number;
  discount: number;
  total: number;
  discountPercent: number;
}

export interface CatalogQuery {
  search: string;
  category: Category | 'all';
  sort: SortOption;
}

export type SortOption = 'popular' | 'price-asc' | 'price-desc';
