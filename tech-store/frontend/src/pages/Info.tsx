import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, ShoppingBag } from 'lucide-react'
import { useAction } from '../requests'
import { sendMessage } from '../api'
import { useAccount } from '../store'
import type { Message } from '../types'
import ui from '../App.module.css'
import s from './Forms.module.css'

const answers = [
  ['Как оформить заказ?', 'Добавьте товары в корзину, выберите количество и нажмите «Оформить заказ». После входа укажите имя, телефон и адрес доставки. На последнем шаге проверьте сумму и подтвердите заказ.'],
  ['Сколько стоит доставка?', 'Доставка бесплатная для всех товаров. В итоговой сумме учитывается только стоимость выбранных товаров.'],
  ['Нужно ли вводить номер карты?', 'Нет. Выбран способ «Оплата при получении». Это учебный магазин. Заказы сохраняются локально, деньги не списываются и товар не отправляется.'],
  ['Как отменить заказ?', 'Откройте «Мои заказы» в меню профиля. Найдите нужный заказ, нажмите «Отменить заказ» и подтвердите действие.'],
  ['Где найти избранное?', 'Нажмите на сердечко в меню или откройте «Избранное» через профиль. Список товаров и корзина сохраняются в этом браузере.'],
  ['Как связаться с магазином?', 'Заполните форму на странице «Контакты». В учебной версии сообщение сохраняется в базе данных магазина. Отправки по электронной почте нет.']
]

interface HeadingProps {
  title: string
}

function Heading({ title }: HeadingProps) {
  return <div className={ui.container}>
    <nav className={ui.crumbs}><Link to="/">Главная</Link>{title}</nav><h1 className={ui.title}>{title}</h1>
  </div>
}

export function Faq() {
  return (
    <>
      <Heading title="Частые вопросы" />
      <div className={ui.container + ' ' + s.faq}>
        {answers.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
        <Link to="/contact" className={ui.outline}>Задать вопрос</Link>
      </div>
    </>
  )
}

export function About() {
  return (
    <>
      <Heading title="О магазине" />
      <section className={s.about}>
        <div><h2>Tech Store</h2><p>Здесь можно собрать рабочее место для учёбы, работы с графикой или игр. Начните с ноутбука или готового компьютера, затем подберите монитор и аксессуары.</p>
          <Link to="/catalog" className={ui.button}>Перейти в каталог</Link></div>
        <img src="/images/store.webp" alt="Витрина магазина техники" />
      </section>
      <section className={s.about}>
        <img src="/images/workshop.webp" alt="Сборка компьютера в мастерской" />
        <div><h2>Как выбрать компьютер</h2><p>Сравните процессоры, объём памяти и видеокарты во вкладке «Характеристики». Сохраните подходящие модели в избранное, чтобы вернуться к ним позже.</p>
          <Link to="/contact" className={ui.outline}>Задать вопрос</Link></div>
      </section>
    </>
  )
}

export function Contact() {
  const user = useAccount(store => store.user)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [message, setMessage] = useState('')
  const { state, run } = useAction<Message>()

  async function submit(event: FormEvent) {
    event.preventDefault()
    const result = await run(() => sendMessage({ name, email, message }))
    if (result) setMessage('')
  }

  return (
    <>
      <Heading title="Контакты" />
      <div className={ui.container + ' ' + s.contact}>
        <form onSubmit={submit}>
          <p>Напишите, какой товар вас интересует. Укажите модель или артикул из карточки товара.</p>
          <label>Имя<input value={name} minLength={2} maxLength={80} required onChange={e => setName(e.target.value)} /></label>
          <label>Электронная почта<input type="email" value={email} required maxLength={254} onChange={e => setEmail(e.target.value)} /></label>
          <label>Сообщение<textarea value={message} minLength={10} maxLength={1200} required placeholder="Ваш вопрос, от 10 символов" onChange={e => setMessage(e.target.value)} /></label>
          {state.status === 'error' && <p className={ui.error} role="alert">{state.error}</p>}
          {state.status === 'data' && !message && <p role="status">{state.data.message}</p>}
          <button className={ui.button} disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Отправляем…' : 'Отправить'}</button>
        </form>
        <aside>
          <h2><ShoppingBag /> Tech Store</h2><p>Магазин компьютеров и аксессуаров</p>
          <h2><Clock /> Часы работы</h2><p>Пн–Пт　9:00 – 18:00<br />Сб–Вс　10:00 – 16:00</p>
          <h2><Mail /> Обратная связь</h2><p>В учебной версии сообщения сохраняются только в локальной базе. Используйте вымышленные данные.</p>
          <Link to="/faq">Частые вопросы →</Link>
        </aside>
      </div>
    </>
  )
}
