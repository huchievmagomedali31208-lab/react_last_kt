import { Link } from 'react-router-dom'
import { CheckCircle2, Heart, ShoppingCart, Star } from 'lucide-react'
import { money } from '../format'
import { useCart, useFavorites } from '../store'
import type { Product } from '../types'
import s from './Card.module.css'

interface CardProps {
  product: Product
  list?: boolean
}

export function Favorite({ product }: CardProps) {
  const { ids, toggle } = useFavorites()
  const liked = ids.includes(product.id)
  return (
    <button className={s.heart} aria-pressed={liked} onClick={() => toggle(product.id)}
      aria-label={(liked ? 'Убрать из избранного ' : 'В избранное ') + product.title}>
      <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
    </button>
  )
}

export default function Card({ product, list }: CardProps) {
  const { items, add } = useCart()
  const inCart = items.some(item => item.product.id === product.id)
  return (
    <article className={list ? s.list : s.card}>
      <span className={s.stock}><CheckCircle2 size={12} /> В наличии</span>
      <Favorite product={product} />
      <Link to={'/product/' + product.id} className={s.item}>
        <img src={product.images[0]} alt="" loading="lazy" />
        <div>
          <div className={s.rating} aria-label={'Оценка ' + product.rating}>
            {[1, 2, 3, 4, 5].map(n => <Star key={n} size={14} fill={n <= Math.round(product.rating) ? '#ffb800' : '#c9cbd1'} stroke="none" />)}
            <span>Отзывы ({product.reviews})</span>
          </div>
          <h3>{product.title}</h3>
          {list && <p>{product.description}</p>}
          <div className={s.cost}>{product.oldPrice && <del>{money(product.oldPrice)}</del>}<strong>{money(product.price)}</strong></div>
        </div>
      </Link>
      {inCart ?
        <Link to="/cart" className={s.added}><ShoppingCart size={17} />В корзине</Link> :
        <button className={s.add} onClick={() => add(product)}><ShoppingCart size={17} />В корзину</button>}
    </article>
  )
}
