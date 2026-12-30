import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { useCart } from '../store'
import { money } from '../format'
import ui from '../App.module.css'
import s from './Order.module.css'

export default function Cart() {
  const { items, setQuantity, remove, clear } = useCart()
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <div className={ui.container}>
      <nav className={ui.crumbs}><Link to="/">Главная</Link> Корзина</nav>
      <h1 className={ui.title}>Корзина</h1>
      {items.length === 0 ? (
        <div className={s.empty}>
          <h2>Корзина пуста</h2>
          <Link className={ui.button} to="/catalog">Перейти в каталог</Link>
        </div>
      ) : (
        <div className={s.columns}>
          <section aria-label="Товары в корзине">
            <div className={s.head}>
              <span>Товар</span><span>Цена</span><span>Кол-во</span><span>Сумма</span>
            </div>
            {items.map(({ product, quantity }) => (
              <article className={s.row} key={product.id}>
                <Link className={s.product} to={'/product/' + product.id}>
                  <img src={product.images[0]} alt="" />
                  {product.title}
                </Link>
                <div><small>Цена</small>{money(product.price)}</div>
                <div>
                  <small>Кол-во</small>
                  <div className={s.quantity}>
                    <output>{quantity}</output>
                    <button aria-label={'Увеличить количество ' + product.title} disabled={quantity >= 10}
                      onClick={() => setQuantity(product.id, quantity + 1)}>
                      <ChevronUp size={16} />
                    </button>
                    <button aria-label={'Уменьшить количество ' + product.title} disabled={quantity <= 1}
                      onClick={() => setQuantity(product.id, quantity - 1)}>
                      <ChevronDown size={16} />
                    </button>
                  </div>
                </div>
                <div><small>Сумма</small>{money(product.price * quantity)}</div>
                <button className={s.remove} aria-label={'Удалить из корзины ' + product.title}
                  onClick={() => remove(product.id)}>
                  <X size={16} />
                </button>
              </article>
            ))}
            <div className={s.actions}>
              <Link className={ui.outline} to="/catalog">Продолжить покупки</Link>
              <button onClick={clear}>Очистить корзину</button>
            </div>
          </section>
          <aside className={s.summary}>
            <h2>Ваш заказ</h2>
            <p>Товары ({count}) <span>{money(total)}</span></p>
            <p>Доставка <span>Бесплатно</span></p>
            <p>Оплата <span>При получении</span></p>
            <div className={s.total} aria-live="polite">Итого <strong>{money(total)}</strong></div>
            <Link className={ui.button} to="/checkout">Оформить заказ</Link>
          </aside>
        </div>
      )}
    </div>
  )
}
