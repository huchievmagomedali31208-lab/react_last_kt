import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Check, CircleCheck } from 'lucide-react'
import { useCart, useAccount } from '../store'
import { useAction } from '../requests'
import { createOrder } from '../api'
import { money } from '../format'
import type { Order, OrderForm } from '../types'
import ui from '../App.module.css'
import s from './Order.module.css'

export default function Checkout() {
  const user = useAccount(state => state.user)
  const { items, clear } = useCart()
  const { state, run } = useAction<Order>()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [warning, setWarning] = useState('')
  const loading = state.status === 'loading'
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2) return setWarning('Укажите имя получателя, минимум 2 символа.')
    const digits = phone.replace(/[\s()-]/g, '')
    if (!/^\+?\d{10,15}$/.test(digits)) return setWarning('Укажите телефон из 10–15 цифр.')
    if (address.trim().length < 5) return setWarning('Укажите город, улицу и дом.')
    setWarning('')
    const form: OrderForm = {
      name: name.trim(), phone: digits, address: address.trim(),
      items: items.map(item => ({ productId: item.product.id, quantity: item.quantity }))
    }
    const order = await run(() => createOrder(form))
    if (order) {
      clear()
      window.scrollTo(0, 0)
    }
  }

  if (state.status === 'data') {
    return (
      <div className={ui.container}>
        <section className={s.empty} role="status">
          <CircleCheck size={56} />
          <h1 className={ui.title}>Заказ №{state.data.id} оформлен</h1>
          <p>К оплате при получении {money(state.data.total)}</p>
          <Link className={ui.button} to="/account">Мои заказы</Link>
        </section>
      </div>
    )
  }

  if (!items.length && !loading) return <Navigate to="/cart" replace />

  return (
    <div className={ui.container}>
      <nav className={ui.crumbs}>
        <Link to="/">Главная</Link> <Link to="/cart">Корзина</Link> Оформление заказа
      </nav>
      <div className={s.heading}>
        <h1 className={ui.title}>Оформление заказа</h1>
        <div className={s.steps}>
          <span><b><Check size={16} /></b>Корзина</span>
          <span aria-current="step"><b>2</b>Доставка</span>
        </div>
      </div>
      <div className={s.columns}>
        <form className={s.form} onSubmit={submit} noValidate>
          <h2>Данные для доставки</h2>
          <label>Имя получателя
            <input autoComplete="name" value={name} onChange={e => setName(e.target.value)}
              maxLength={80} required disabled={loading} />
          </label>
          <label>Телефон
            <input type="tel" autoComplete="tel" placeholder="+7 (900) 000-00-00"
              value={phone} onChange={e => setPhone(e.target.value)} maxLength={30} required disabled={loading} />
          </label>
          <label>Адрес доставки
            <input autoComplete="street-address" placeholder="Город, улица, дом, квартира"
              value={address} onChange={e => setAddress(e.target.value)} maxLength={240} required disabled={loading} />
          </label>
          <p>Это учебный магазин. Введите вымышленные данные. Деньги не спишутся, заказ останется в личном кабинете.</p>
          {warning && <p role="alert" className={ui.error}>{warning}</p>}
          {!warning && state.status === 'error' && <p role="alert" className={ui.error}>{state.error}</p>}
          <button className={ui.button} disabled={loading}>
            {loading ? 'Оформляем…' : 'Подтвердить заказ'}
          </button>
        </form>
        <aside className={s.summary}>
          <h2>Ваш заказ</h2>
          {items.map(({ product, quantity }) => (
            <div className={s.item} key={product.id}>
              <img src={product.images[0]} alt="" />
              <div>{product.title}<strong>{quantity} × {money(product.price)}</strong></div>
            </div>
          ))}
          <p>Доставка <span>Бесплатно</span></p>
          <div className={s.total}>При получении <strong>{money(total)}</strong></div>
          <Link className={ui.outline} to="/cart">Изменить корзину</Link>
        </aside>
      </div>
    </div>
  )
}
