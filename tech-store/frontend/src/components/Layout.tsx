import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { ChevronDown, Heart, Headphones, Tag, LogOut, Menu, Search, ShoppingCart, UserRound, X } from 'lucide-react'
import { useCart, useAccount } from '../store'
import { clearSession, logout } from '../api'
import { useAction } from '../requests'
import type { Message } from '../types'
import { catalog, categories, money } from '../format'
import ui from '../App.module.css'
import s from './Layout.module.css'

type Panel = 'menu' | 'cart' | 'account' | 'search' | 'hours' | null

function Header() {
  const [panel, setPanel] = useState<Panel>(null)
  const navigate = useNavigate()
  const { items } = useCart()
  const user = useAccount(store => store.user)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const exit = useAction<Message>()
  const location = useLocation()
  const term = new URLSearchParams(location.search).get('q') || ''

  function toggle(name: Panel) {
    setPanel(panel === name ? null : name)
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('q')?.toString().trim()
    navigate(value ? '/catalog?q=' + encodeURIComponent(value) : '/catalog')
    setPanel(null)
  }

  async function signOut() {
    await exit.run(logout)
    setPanel(null)
    clearSession()
    navigate('/', { replace: true })
  }

  return (
    <header className={s.header} onKeyDown={e => { if (e.key === 'Escape') setPanel(null) }}
      onClick={e => { if (e.target instanceof Element && e.target.closest('a')) setPanel(null) }}>
      {panel && <button className={s.backdrop} aria-label="Закрыть панель" onClick={() => setPanel(null)} />}
      <div className={s.bar}>
        <div className={ui.container + ' ' + s.info}>
          <button onClick={() => toggle('hours')}><span>Пн–Пт</span> 9:00 – 18:00 <ChevronDown size={14} /></button>
          <div>Бесплатная доставка заказов по России　<Link to="/contact">Связаться с нами</Link></div>
          <Link to="/about">О магазине</Link>
          <Link to="/contact" className={s.contact}>Контакты</Link>
          {panel === 'hours' && <div className={s.hours}>
            <strong>Часы работы</strong><p>Пн–Пт　9:00 – 18:00</p><p>Сб–Вс　10:00 – 16:00</p>
          </div>}
        </div>
      </div>
      <div className={ui.container + ' ' + s.row}>
        <Link className={s.logo} to="/" aria-label="Tech Store — главная"><img src="/logo.svg" alt="" /></Link>
        <button className={s.mobile} aria-label="Меню" onClick={() => toggle('menu')}><Menu /></button>
        <nav className={panel === 'menu' ? s.expanded : ''}>
          <Link to="/catalog">Каталог</Link>
          {categories.map(category => <Link key={category} to={catalog(category)}>{category}</Link>)}
          <Link to="/catalog?sale=1" className={s.deals}>Скидки</Link>
          <Link className={s.mobile} to="/favorites">Избранное</Link>
          <Link className={s.mobile} to="/about">О магазине</Link>
        </nav>
        <form key={term + (panel === 'search' ? 'open' : '')} onSubmit={search} className={panel === 'search' ? s.searchOpen : s.search}>
          <button aria-label="Найти"><Search size={20} /></button>
          <input type="search" name="q" defaultValue={term} autoFocus={panel === 'search'} placeholder="Найти товар" aria-label="Поиск товаров" />
        </form>
        <button className={s.desktop} aria-label="Поиск" onClick={() => toggle('search')}>
          {panel === 'search' ? <X /> : <Search />}
        </button>
        <Link className={s.desktop} to="/favorites" aria-label="Избранное"><Heart /></Link>
        <button className={s.cart} onClick={() => toggle('cart')} aria-label="Корзина"><ShoppingCart />{count > 0 && <b>{count}</b>}</button>
        <button className={s.profile} aria-label="Профиль" onClick={() => toggle('account')}>
          {user ? user.name[0].toUpperCase() : <UserRound size={20} />}
        </button>
        {panel === 'account' &&
          <div className={s.pop}>
            {user ? <>
              <strong>{user.name}</strong>
              <Link to="/account">Мои заказы</Link>
              <button onClick={signOut} disabled={exit.state.status === 'loading'}>
                <LogOut size={15} />{exit.state.status === 'loading' ? 'Выходим…' : 'Выйти'}
              </button>
            </> : <>
              <Link to="/login">Войти</Link>
              <Link to="/register">Создать аккаунт</Link>
            </>}
            <Link to="/favorites">Избранное</Link>
          </div>}
        {panel === 'cart' &&
          <div className={s.pop + ' ' + s.mini}>
            <strong>{count ? 'Моя корзина' : 'Корзина пуста'}</strong>
            {items.map(({ product, quantity }) => (
              <Link key={product.id} to={'/product/' + product.id}>
                {quantity} × <img src={product.images[0]} alt="" />{product.title}
              </Link>
            ))}
            {count > 0 && <b>Итого　{money(total)}</b>}
            <Link className={ui.outline} to={count ? '/cart' : '/catalog'}>{count ? 'Открыть корзину' : 'Перейти в каталог'}</Link>
            {count > 0 && <Link className={ui.button} to="/checkout">Оформить заказ</Link>}
          </div>}
      </div>
      {exit.state.status === 'error' && !user && <p className={ui.error} role="alert">Вы вышли на этом устройстве. {exit.state.error}</p>}
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className={s.benefits}>
        <Link to="/contact"><Headphones /><strong>Помощь с выбором</strong>Задайте вопрос о товаре</Link>
        <Link to="/account"><UserRound /><strong>Личный кабинет</strong>Все ваши заказы в одном месте</Link>
        <Link to="/catalog?sale=1"><Tag /><strong>Специальные цены</strong>Посмотрите товары со скидкой</Link>
      </div>
      <div className={s.footer}>
        <div className={ui.container}>
          <div className={s.call}><h2>Остались вопросы?</h2><Link to="/contact" className={ui.button}>Написать нам</Link></div>
          <div className={s.links}>
            <div><h3>Магазин</h3><Link to="/about">О нас</Link><Link to="/contact">Контакты</Link><Link to="/faq">Частые вопросы</Link></div>
            <div><h3>Каталог</h3>{categories.map(c => <Link key={c} to={catalog(c)}>{c}</Link>)}</div>
            <div><h3>Покупателям</h3><Link to="/account">Мои заказы</Link><Link to="/favorites">Избранное</Link><Link to="/cart">Корзина</Link></div>
            <div><h3>Часы работы</h3><p>Пн–Пт　9:00 – 18:00</p><p>Сб–Вс　10:00 – 16:00</p></div>
          </div>
          <small>© Tech Store　·　Учебный магазин. Заказы и оплата демонстрационные.</small>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  return <><Header /><main><Outlet /></main><Footer /></>
}
