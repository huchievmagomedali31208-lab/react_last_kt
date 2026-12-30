import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../store'
import { useQuery, useAction } from '../requests'
import { cancelOrder } from '../api'
import { money } from '../format'
import Status from '../components/Status'
import type { Order, Message } from '../types'
import ui from '../App.module.css'
import s from './Order.module.css'

export default function Account() {
  const user = useAccount(state => state.user)
  const { state, reload } = useQuery<Order[]>('/orders')
  const cancel = useAction<Message>()
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const loading = cancel.state.status === 'loading'

  async function remove(id: number) {
    setSubmitted(true)
    const result = await cancel.run(() => cancelOrder(id))
    if (result) {
      setSelected(null)
      reload()
    }
  }

  return (
    <div className={ui.container}>
      <nav className={ui.crumbs}><Link to="/">Главная</Link> Личный кабинет</nav>
      <h1 className={ui.title}>Личный кабинет</h1>
      <div className={s.account}>
        <nav className={s.menu} aria-label="Разделы кабинета">
          <a href="#profile">Личные данные</a>
          <a href="#orders">Мои заказы</a>
          <Link to="/cart">Корзина</Link>
          <Link to="/catalog">Каталог</Link>
        </nav>
        <div>
          <h2 id="profile">Личные данные</h2>
          <div className={s.contacts}>
            <p><strong>Имя</strong>{user?.name}</p>
            <p><strong>Электронная почта</strong>{user?.email}</p>
          </div>
          <h2 id="orders">Мои заказы</h2>
          {submitted && cancel.state.status === 'data' && <p role="status">{cancel.state.data.message}</p>}
          {state.status === 'loading' && <Status />}
          {state.status === 'error' && <Status error={state.error} retry={reload} />}
          {state.status === 'data' && !state.data.length && (
            <div className={s.empty}>
              <p>У вас пока нет заказов.</p>
              <Link className={ui.button} to="/catalog">Перейти в каталог</Link>
            </div>
          )}
          {state.status === 'data' && state.data.map(order => (
            <article key={order.id} className={s.order}>
              <h3>Заказ №{order.id} от {new Date(order.createdAt).toLocaleDateString('ru-RU')}</h3>
              <p>{order.name} · {order.phone}</p>
              <p>{order.address}</p>
              {order.items.map(({ product, quantity }) => (
                <Link to={'/product/' + product.id} className={s.item} key={product.id}>
                  <img src={product.images[0]} alt="" />
                  <div>{product.title}<strong>{quantity} × {money(product.price)}</strong></div>
                </Link>
              ))}
              <div className={s.total}>При получении <strong>{money(order.total)}</strong></div>
              {selected === order.id ? (
                <>
                  <p>Отменить заказ №{order.id}?</p>
                  <div className={s.actions}>
                    <button className={ui.outline} disabled={loading} onClick={() => setSelected(null)}>
                      Оставить заказ
                    </button>
                    <button disabled={loading} onClick={() => remove(order.id)}>
                      {loading ? 'Отменяем…' : 'Да, отменить'}
                    </button>
                  </div>
                  {submitted && cancel.state.status === 'error' && <p className={ui.error} role="alert">{cancel.state.error}</p>}
                </>
              ) : (
                <button className={ui.outline} disabled={loading} onClick={() => {
                  setSubmitted(false)
                  setSelected(order.id)
                }}>
                  Отменить заказ
                </button>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
