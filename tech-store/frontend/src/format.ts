export const categories = ['Ноутбуки', 'Компьютеры', 'Сборки ПК', 'Мониторы', 'Аксессуары']

export function catalog(category: string) {
  return '/catalog?category=' + encodeURIComponent(category)
}

export function money(amount: number) {
  return amount.toLocaleString('ru-RU') + ' ₽'
}
