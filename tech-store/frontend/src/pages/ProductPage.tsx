import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Minus, Plus, Star, ZoomIn, X } from 'lucide-react'
import { useQuery } from '../requests'
import { useCart } from '../store'
import { catalog, money } from '../format'
import Status from '../components/Status'
import { Favorite } from '../components/Card'
import type { Product } from '../types'
import ui from '../App.module.css'
import s from './Product.module.css'

interface DetailsProps {
  product: Product
}

function Details({ product }: DetailsProps) {
  const [tab, setTab] = useState('О товаре')
  const [image, setImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [zoom, setZoom] = useState(false)
  const { items, add } = useCart()
  const inCart = items.some(item => item.product.id === product.id)
  const specs = Object.entries(product.specs)
  return (
    <>
      <div className={ui.container + ' ' + s.top}>
        <nav>
          {['О товаре', 'Детали', 'Характеристики'].map(label =>
            <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>{label}</button>)}
        </nav>
        <div className={s.buy}>
          <strong>{money(product.price * quantity)}</strong>
          {inCart ? <Link to="/cart" className={ui.button}>Перейти в корзину</Link> : <>
            <div className={s.amount}>
              <button aria-label="Уменьшить" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}><Minus size={15} /></button>
              {quantity}
              <button aria-label="Увеличить" disabled={quantity >= 10} onClick={() => setQuantity(quantity + 1)}><Plus size={15} /></button>
            </div>
            <button className={ui.button} onClick={() => add(product, quantity)}>В корзину</button>
          </>}
        </div>
      </div>
      <div className={s.panel}>
        <div className={ui.container + ' ' + s.details}>
          <div className={s.description}>
            <nav className={ui.crumbs}><Link to="/">Главная</Link><Link to="/catalog">Каталог</Link>
              <Link to={catalog(product.category)}>{product.category}</Link>{product.brand}</nav>
            <h1>{product.title}</h1>
            <div className={s.rating}><Star size={16} fill="#ffb800" stroke="none" />{product.rating} · Отзывы ({product.reviews})</div>
            {tab === 'О товаре' && <p>{product.description}</p>}
            {tab === 'Детали' && <ul>
              <li>Бренд — {product.brand}</li><li>Цвет — {product.specs['Цвет']}</li>
              <li>В наличии, до 10 штук в одном заказе</li>
              <li>Бесплатная доставка, оплата при получении</li>
            </ul>}
            {tab === 'Характеристики' && <table><tbody>{specs.map(([name, value]) =>
              <tr key={name}><th>{name}</th><td>{value}</td></tr>)}</tbody></table>}
            <div className={s.more}><Link to="/contact">Задать вопрос</Link>Артикул TS-{String(product.id).padStart(4, '0')}</div>
          </div>
          <div className={s.gallery}>
            <Favorite product={product} />
            <button className={s.photo} aria-label="Увеличить фото" onClick={() => setZoom(true)}>
              <img src={product.images[image]} alt={product.title} /><ZoomIn size={20} />
            </button>
            {product.images.length > 1 && <div className={s.dots}>
              {product.images.map((src, i) => <button key={src} aria-label={'Фото ' + (i + 1)} aria-pressed={image === i} onClick={() => setImage(i)} />)}
            </div>}
          </div>
        </div>
      </div>
      {zoom && <button className={s.zoom} autoFocus onClick={() => setZoom(false)} aria-label="Закрыть фото"
        onKeyDown={e => { if (e.key === 'Escape') setZoom(false) }}><X /><img src={product.images[image]} alt={product.title} /></button>}
      <section className={s.feature}>
        <div className={ui.container}>
          <h2>{specs[0][0]}</h2><p>{specs[0][1]}</p>
          <Link to={catalog(product.category)}>Другие товары категории <ArrowRight size={18} /></Link>
        </div>
      </section>
      <section className={s.help}>
        <div><Link to="/contact">Связаться с нами <ArrowRight /></Link>
          <Link to="/faq">Вопросы и ответы <ArrowRight /></Link></div>
        <img src="/images/support.webp" alt="" loading="lazy" />
      </section>
    </>
  )
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const { state, reload } = useQuery<Product>('/products/' + (id && /^\d+$/.test(id) ? id : 0))
  if (state.status === 'error') return <><Status error={state.error} retry={reload} />
    <div className={ui.status}><Link className={ui.button} to="/catalog">В каталог</Link></div></>
  if (state.status !== 'data') return <Status />
  return <Details key={id} product={state.data} />
}
