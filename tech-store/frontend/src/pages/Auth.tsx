import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { login, register as createAccount } from '../api'
import { useAction } from '../requests'
import { useAccount } from '../store'
import type { User, Session } from '../types'
import ui from '../App.module.css'
import s from './Forms.module.css'

interface AuthLocation {
  from?: string
  email?: string
}

interface AuthProps {
  register?: boolean
}

export default function Auth({ register = false }: AuthProps) {
  const navigate = useNavigate()
  const previous: AuthLocation | null = useLocation().state
  const from = previous?.from === '/checkout' ? '/checkout' : '/account'
  const { user, setUser } = useAccount()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(previous?.email || '')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [warning, setWarning] = useState('')
  const signup = useAction<User>()
  const signin = useAction<Session>()
  const state = register ? signup.state : signin.state
  const title = register ? 'Создать аккаунт' : 'Вход в аккаунт'

  if (user) return <Navigate to={from} replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (register && !name.trim()) return setWarning('Укажите имя')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setWarning('Введите почту в формате name@example.com')
    if (password.length < 8) return setWarning('Пароль должен содержать минимум 8 символов')
    if (new TextEncoder().encode(password).length > 72) return setWarning('Пароль длиннее 72 байт. Сократите его.')
    setWarning('')
    if (register) {
      const account = await signup.run(() => createAccount({ name, email, password }))
      if (account) navigate('/login', { state: { email: account.email, from }, replace: true })
    } else {
      const session = await signin.run(() => login({ email, password }))
      if (session) {
        localStorage.setItem('tech-token', session.token)
        setUser(session.user)
      }
    }
  }

  return (
    <div className={ui.container}>
      <nav className={ui.crumbs}><Link to="/">Главная</Link>{title}</nav>
      <h1 className={ui.title}>{title}</h1>
      <div className={s.auth}>
        <form onSubmit={submit} noValidate>
          <h2>{register ? 'Регистрация' : 'Для покупателей'}</h2>
          {!register && previous?.email ? <p role="status">Аккаунт создан. Введите пароль для входа.</p> :
            <p>{register ? 'Укажите имя, почту и придумайте пароль.' : 'Введите почту и пароль от вашего аккаунта.'}</p>}
          {register && <label>Имя<input value={name} onChange={e => setName(e.target.value)} maxLength={80} autoComplete="name" required /></label>}
          <label>Электронная почта<input type="email" placeholder="name@example.com" value={email}
            onChange={e => setEmail(e.target.value)} maxLength={254} autoComplete="email" required /></label>
          <div className={s.password}>
            <label htmlFor="password">Пароль</label>
            <input id="password" type={visible ? 'text' : 'password'} placeholder="Минимум 8 символов"
              autoComplete={register ? 'new-password' : 'current-password'} value={password}
              onChange={e => setPassword(e.target.value)} minLength={8} required />
            <button type="button" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {warning && <p className={ui.error} role="alert">{warning}</p>}
          {!warning && state.status === 'error' && <p className={ui.error} role="alert">{state.error}</p>}
          <button className={ui.button} disabled={state.status === 'loading'}>
            {state.status === 'loading' ? 'Отправляем…' : register ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>
        <aside>
          <h2>{register ? 'Уже есть аккаунт?' : 'Вы здесь впервые?'}</h2>
          <p>В личном кабинете можно</p>
          <ul><li>Посмотреть свои заказы</li><li>Проверить адрес и сумму покупки</li><li>Отменить заказ</li></ul>
          <Link className={ui.button} to={register ? '/login' : '/register'} state={{ from }}>{register ? 'Войти' : 'Создать аккаунт'}</Link>
        </aside>
      </div>
    </div>
  )
}
