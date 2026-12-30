import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class EmailForm(BaseModel):
    email: str = Field(max_length=254)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value):
        email = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            raise ValueError("Введите адрес электронной почты")
        return email


class Login(EmailForm):
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def check_length(cls, value):
        if len(value.encode()) > 72:
            raise ValueError("Пароль длиннее 72 байт")
        return value


class Registration(Login):
    name: str = Field(min_length=1, max_length=80)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value):
        if not value.strip():
            raise ValueError("Введите имя")
        return value.strip()


class User(BaseModel):
    id: int
    name: str
    email: str


class Session(BaseModel):
    user: User
    token: str


class Message(BaseModel):
    message: str


class Product(BaseModel):
    id: int
    title: str
    brand: str
    category: str
    price: int
    oldPrice: int | None
    images: list[str]
    description: str
    specs: dict[str, str]
    rating: float
    reviews: int


class CartItem(BaseModel):
    product: Product
    quantity: int


class OrderItem(BaseModel):
    productId: int = Field(strict=True, gt=0)
    quantity: int = Field(strict=True, ge=1, le=10)


class OrderForm(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(max_length=40)
    address: str = Field(min_length=5, max_length=240)
    items: list[OrderItem] = Field(min_length=1)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, value):
        digits = re.sub(r"[^0-9]", "", value)
        if not re.fullmatch(r"\+?[0-9 ()-]+", value) or not 10 <= len(digits) <= 15:
            raise ValueError("В номере должно быть от 10 до 15 цифр")
        return value


class Order(BaseModel):
    id: int
    createdAt: datetime
    total: int
    name: str
    phone: str
    address: str
    items: list[CartItem]


class ContactForm(EmailForm):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=80)
    message: str = Field(min_length=10, max_length=1200)
