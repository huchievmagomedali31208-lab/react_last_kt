import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Grid2X2, List, SlidersHorizontal, X } from 'lucide-react'
import { useFavorites } from '../store'
import { useQuery } from '../requests'
import { categories, catalog } from '../format'
import type { Product } from '../types'
import Card from '../components/Card'
import Status from '../components/Status'
import ui from '../App.module.css'
import s from './Catalog.module.css'

interface CatalogProps {
  favorites?: boolean
}

export default function Catalog({ favorites = false }: CatalogProps) {
  const { state, reload } = useQuery<Product[]>('/products')
  const [params, setParams] = useSearchParams()
  const [list, setList] = useState(false)
  const [open, setOpen] = useState(false)
  const ids = useFavorites(store => store.ids)
  const category = params.get('category')
  const brand = params.get('brand')
  const query = params.get('q') || ''
  const sale = params.has('sale')
  const sort = params.get('sort') || ''
  const max = params.get('max') || ''
  const title = favorites ? 'Избранное' : category || (sale ? 'Товары со скидкой' : 'Каталог')

  function update(key: string, value: string) {
    if (value) params.set(key, value)
    else params.delete(key)
    setParams(params, { replace: true })
  }

  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />

  const products = state.data.filter(p => !favorites || ids.includes(p.id))
  const brands = [...new Set(products.map(p => p.brand))]
  const results = products.filter(p =>
    (!sale || p.oldPrice) &&
    (!category || p.category === category) &&
    (!brand || p.brand === brand) &&
    (!max || p.price <= Number(max)) &&
    (p.title + ' ' + p.category + ' ' + p.brand).toLowerCase().includes(query.toLowerCase())
  )
  if (sort === 'asc') results.sort((a, b) => a.price - b.price)
  if (sort === 'desc') results.sort((a, b) => b.price - a.price)
  if (sort === 'rating') results.sort((a, b) => b.rating - a.rating)

  return (
    <div className={ui.container}>
      {!favorites && <Link to={catalog('Ноутбуки')}><img className={s.banner} src="/images/asus.webp" alt="Игровые ноутбуки" /></Link>}
      <nav className={ui.crumbs}><Link to="/">Главная</Link>{title}</nav>
      <h1 className={ui.title}>{title} ({results.length})</h1>
      {favorites && !products.length ? (
        <div className={ui.status}><p>Нажмите на сердечко у товара, чтобы добавить его в избранное.</p>
          <Link className={ui.button} to="/catalog">Перейти в каталог</Link></div>
      ) : <div className={s.layout}>
        <button className={s.toggle} aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal size={17} />Фильтры</button>
        <aside className={open ? s.open : ''}>
          <h2>Фильтры</h2>
          <button className={ui.outline} onClick={() => setParams({})}>Сбросить всё</button>
          <h3>Категория</h3>
          {categories.map(c =>
            <button key={c} aria-pressed={category === c} onClick={() => update('category', c === category ? '' : c)}>
              {c}<span>{products.filter(p => p.category === c).length}</span>
            </button>)}
          <h3>Цена до, ₽</h3>
          <input type="number" aria-label="Цена до" min="0" value={max} placeholder="Без ограничений"
            onChange={e => update('max', e.target.value)} />
          <h3>Бренд</h3>
          {brands.map(b => <button key={b} aria-pressed={brand === b} onClick={() => update('brand', brand === b ? '' : b)}>
            {b}<span>{products.filter(p => p.brand === b).length}</span></button>)}
          <label><input type="checkbox" checked={sale} onChange={() => update('sale', sale ? '' : '1')} /> Со скидкой</label>
          <button className={ui.button + ' ' + s.apply} onClick={() => setOpen(false)}>Показать ({results.length})</button>
        </aside>
        <section>
          <div className={s.tools}>
            <span>Найдено товаров　{results.length}</span>
            <select aria-label="Сортировка" value={sort} onChange={e => update('sort', e.target.value)}>
              <option value="">По умолчанию</option><option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option><option value="rating">По рейтингу</option>
            </select>
            <button aria-pressed={!list} aria-label="Плитка" onClick={() => setList(false)}><Grid2X2 /></button>
            <button aria-pressed={list} aria-label="Список" onClick={() => setList(true)}><List /></button>
          </div>
          <div className={s.filters}>
            {[...params].map(([key, value]) => key !== 'sort' && <button key={key} onClick={() => update(key, '')}>
              {key === 'sale' ? 'Со скидкой' : key === 'max' ? 'До ' + value + ' ₽' : value}<X size={14} /></button>)}
          </div>
          {results.length === 0 && <div className={ui.status}><p>По вашему запросу ничего не найдено</p>
            <button className={ui.outline} onClick={() => setParams({})}>Сбросить фильтры</button></div>}
          <div className={list ? s.list : s.grid}>{results.map(p => <Card key={p.id} product={p} list={list} />)}</div>
        </section>
      </div>}
    </div>
  )
}
