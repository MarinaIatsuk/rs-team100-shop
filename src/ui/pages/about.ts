import { el } from '../element';

interface Member {
  name: string;
  role: string;
  contribution: string;
  github: string;
}

const MEMBERS: readonly Member[] = [
  {
    name: 'Марина Яцук',
    role: 'каталог и интерфейс',
   contribution:
  'Каркас на Vite и TypeScript, общие типы и каталог товаров, hash-роутер с тестами, '
  + 'логика каталога (поиск, фильтр, сортировка) и 9 тестов к ней, страницы «О нас», '
  + 'стили, фасад стора корзины, документация API и деплой на GitHub Pages.',
  github: '@MarinaIatsuk',
  },
  {
    name: 'Роман',
    role: 'корзина и данные',
    contribution:
       'Бизнес-логика корзины: количество, скидки по сумме и промокод, сохранение в localStorage '
    + 'с валидацией данных, класс CartStore с подпиской, 42 теста.',
    github: '@qkiws',
  },
];

export function renderAboutPage(): HTMLElement {
  return el(
    'section',
    { className: 'page' },
    el('p', { className: 'eyebrow', text: 'Командный проект RS School' }),
    el('h1', { className: 'title', text: 'Полка — предметы для дома' }),
    el('p', {
      className: 'lead',
      text: 'Небольшой магазин: каталог предметов для дома, корзина с подсчётом суммы и скидка по размеру заказа. Проект сделан командой из двух человек.',
    }),
    el('h2', { className: 'section-title', text: 'Команда' }),
    el(
      'div',
      { className: 'team' },
      ...MEMBERS.map((member) =>
        el(
          'article',
          { className: 'member' },
          el('span', { className: 'member-avatar', text: member.name.charAt(0) }),
          el('h3', { className: 'member-name', text: member.name }),
          el('p', { className: 'member-role', text: member.role }),
          el('p', { className: 'member-copy', text: member.contribution }),
          el('span', { className: 'member-github', text: member.github }),
        ),
      ),
    ),
    el(
      'div',
      { className: 'about-actions' },
      el('a', {
        className: 'button button-primary',
        text: 'Перейти в каталог',
        attrs: { href: '#/catalog' },
      }),
    ),
  );
}
