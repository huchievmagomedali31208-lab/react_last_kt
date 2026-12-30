import { useEffect, useState } from 'react'
import { Routes, Route, useLocation, Link } from 'react-router-dom'
import { useAccount } from './store'
import { useQuery } from './requests'
import type { User } from './types'
import Status from './components/Status'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Account from './pages/Account'
import Auth from './pages/Auth'
import { About, Contact, Faq } from './pages/Info'
import ui from './App.module.css'

interface RestoreProps {
  done: () => void
}

function Restore({ done }: RestoreProps) {
  const { state, reload } = useQuery<User>('/auth/me')
  const setUser = useAccount(s => s.setUser)

  useEffect(() => {
    if (state.status === 'data') {
      setUser(state.data)
      done()
    }
    if (state.status === 'error' && !localStorage.getItem('tech-token')) done()
  }, [state, setUser, done])

  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  return <Status />
}

function NotFound() {
  return (
    <div className={ui.status}>
      <h1>404</h1>
      <p>Такой страницы нет</p>
      <Link to="/" className={ui.button}>На главную</Link>
    </div>
  )
}

export default function App() {
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('tech-token')))
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname, location.search])

  if (checking) return <Restore done={() => setChecking(false)} />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/favorites" element={<Catalog favorites />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route element={<PrivateRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/account" element={<Account />} />
        </Route>
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/register" element={<Auth key="register" register />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
