import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Truck } from 'lucide-react'
import Card from '../components/Card'
import Status from '../components/Status'
import { catalog } from '../format'
import { useQuery } from '../requests'
import type { Product } from '../types'
import ui from '../App.module.css'
import s from './Home.module.css'

const slides = [
  { image: 'promo', label: 'Игровые компьютеры MSI', category: 'Компьютеры' },
  { image: 'gear', label: 'Аксессуары для игр', category: 'Аксессуары' },
  { image: 'lighting', label: 'Готовые сборки ПК', category: 'Сборки ПК' }
]
const sections = [
  { category: 'Сборки ПК', image: 'builds' },
  { category: 'Ноутбуки', image: 'laptops' },
  { category: 'Компьютеры', image: 'desktops' },
  { category: 'Мониторы', image: 'monitors' }
]
const tips = [
  ['gaming', 'Перед выбором клавиатуры проверьте, сколько места на столе останется для мыши.', 'Аксессуары'],
  ['workspace', 'Для двух мониторов проверьте количество видеовыходов на компьютере.', 'Компьютеры'],
  ['keys', 'Если часто работаете с таблицами, присмотритесь к клавиатурам с цифровым блоком.', 'Аксессуары'],
  ['case', 'Для игр сравните видеокарты и объём памяти у готовых сборок.', 'Сборки ПК'],
  ['desk', 'При выборе монитора учитывайте расстояние до экрана и ширину стола.', 'Мониторы'],
  ['mouse', 'Для беспроводной мыши проверьте, свободен ли разъём под USB-приёмник.', 'Аксессуары']
]

interface ArrowsProps {
  move: (step: number) => void
}

function Arrows({ move }: ArrowsProps) {
  return (
    <>
      <button className={s.prev} aria-label="Назад" onClick={() => move(-1)}><ChevronLeft size={17} /></button>
      <button className={s.next} aria-label="Вперёд" onClick={() => move(1)}><ChevronRight size={17} /></button>
    </>
  )
}

function Banner() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  return (
    <section className={s.hero} aria-label="Предложения магазина">
      <Link to={catalog(slide.category)}>
        <img src={'/images/' + slide.image + '.webp'} alt={slide.label} />
        {index > 0 && <div><h2>{slide.label}</h2><span>В каталог →</span></div>}
      </Link>
      <Arrows move={step => setIndex((index + step + slides.length) % slides.length)} />
    </section>
  )
}

export default function Home() {
  const { state, reload } = useQuery<Product[]>('/products')
  const [first, setFirst] = useState(0)
  const products = state.status === 'data' ? state.data : []

  return (
    <div className={ui.container}>
      <Banner />
      <div className={s.heading}><h1>Новинки</h1><Link to="/catalog">Все товары</Link></div>
      {state.status === 'error' ? <Status error={state.error} retry={reload} /> :
        state.status !== 'data' ? <Status /> : <>
          <section className={s.carousel} aria-label="Новые товары">
            <div className={s.row}>
              {products.slice(first).concat(products.slice(0, first)).slice(0, 6).map(p => <Card key={p.id} product={p} />)}
            </div>
            {products.length > 1 && <Arrows move={step => setFirst((first + step + products.length) % products.length)} />}
          </section>
          <Link className={s.strip} to="/faq"><Truck /> <b>Доставка</b><span>Бесплатно при заказе на любую сумму</span><u>Подробнее</u></Link>
          {sections.map(({ category, image }) => (
            <section key={category} className={s.group} aria-label={category}>
              <Link className={s.cover} to={catalog(category)}>
                <img loading="lazy" src={'/images/' + image + '.webp'} alt="" />
                <h2>{category}</h2><u>Все товары</u>
              </Link>
              <div className={s.products}>{products.filter(p => p.category === category).slice(0, 5).map(p => <Card key={p.id} product={p} />)}</div>
            </section>
          ))}
        </>}
      <div className={s.brands}>{['roccat', 'msi', 'razer', 'thermaltake', 'adata', 'hp', 'gigabyte'].map(brand =>
        <img loading="lazy" key={brand} src={'/images/' + brand + '.webp'} alt={brand} />)}</div>
      <h2>Как выбрать технику</h2>
      <div className={s.tips}>
        {tips.map(([image, text, category]) => (
          <Link key={image} to={catalog(category)}>
            <img loading="lazy" src={'/images/' + image + '.webp'} alt="" />
            <p>{text}</p><small>{category} →</small>
          </Link>
        ))}
      </div>
    </div>
  )
}
