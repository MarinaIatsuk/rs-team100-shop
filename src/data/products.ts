import type { Product } from '../types';
import ceramicsMug from '../pictures/ceramics-mug.jpg';
import ceramicsVase from '../pictures/ceramics-vase.jpg';
import lampArc from '../pictures/lamp-arc.jpg';
import lampPillar from '../pictures/lamp-pillar.jpg';
import paperNotebook from '../pictures/paper-notebook.jpg';
import paperPoster from '../pictures/paper-poster.jpg';
import textileCushion from '../pictures/textile-cushion.jpg';
import textilePlaid from '../pictures/textile-plaid.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'lamp-arc',
    title: 'Лампа «Дуга»',
    category: 'lamps',
    price: 4900,
    rating: 4.8,
    image: lampArc,
    description: 'Тёплый свет для вечернего чтения, регулируемая высота.',
  },
  {
    id: 'lamp-pillar',
    title: 'Торшер «Колонна»',
    category: 'lamps',
    price: 7200,
    rating: 4.4,
    image: lampPillar,
    description: 'Высокий торшер с льняным абажуром и диммером.',
  },
  {
    id: 'textile-plaid',
    title: 'Плед «Утро»',
    category: 'textile',
    price: 3100,
    rating: 4.9,
    image: textilePlaid,
    description: 'Плотный хлопковый плед, не скатывается после стирки.',
  },
  {
    id: 'textile-cushion',
    title: 'Подушка «Волна»',
    category: 'textile',
    price: 1800,
    rating: 4.2,
    image: textileCushion,
    description: 'Декоративная подушка с фактурной вышивкой.',
  },
  {
    id: 'ceramics-mug',
    title: 'Кружка «Глина»',
    category: 'ceramics',
    price: 1200,
    rating: 4.7,
    image: ceramicsMug,
    description: 'Керамика ручной работы, глазурь цвета овсянки.',
  },
  {
    id: 'ceramics-vase',
    title: 'Ваза «Облако»',
    category: 'ceramics',
    price: 2600,
    rating: 4.5,
    image: ceramicsVase,
    description: 'Матовая ваза для сухоцветов и одиночных стеблей.',
  },
  {
    id: 'paper-notebook',
    title: 'Блокнот «Поле»',
    category: 'paper',
    price: 900,
    rating: 4.1,
    image: paperNotebook,
    description: 'Точечная сетка, обложка из переработанного картона.',
  },
  {
    id: 'paper-poster',
    title: 'Постер «Тишина»',
    category: 'paper',
    price: 1500,
    rating: 4.6,
    image: paperPoster,
    description: 'Печать на плотной бумаге, формат A3 без рамки.',
  },
];

export const PRODUCTS_BY_ID: ReadonlyMap<string, Product> = new Map(
  PRODUCTS.map((product) => [product.id, product]),
);
