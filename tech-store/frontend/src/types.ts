export interface Login {
  email: string
  password: string
}

export interface Registration extends Login {
  name: string
}

export interface User {
  id: number
  name: string
  email: string
}

export interface Session {
  user: User
  token: string
}

export interface Message {
  message: string
}

export interface ContactForm {
  name: string
  email: string
  message: string
}

export interface Product {
  id: number
  title: string
  brand: string
  category: string
  price: number
  oldPrice: number | null
  images: string[]
  description: string
  specs: Record<string, string>
  rating: number
  reviews: number
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderItem {
  productId: number
  quantity: number
}

interface Delivery {
  name: string
  phone: string
  address: string
}

export interface OrderForm extends Delivery {
  items: OrderItem[]
}

export interface Order extends Delivery {
  id: number
  createdAt: string
  total: number
  items: CartItem[]
}

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error', error: string }
  | { status: 'data', data: T }
