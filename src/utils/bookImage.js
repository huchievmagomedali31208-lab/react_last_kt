import logo from "../images/logo.svg";
import image1 from "../images/0.webp";
import image2 from "../images/1.webp";
import image3 from "../images/2.webp";
import image4 from "../images/3.webp";
import image5 from "../images/4.webp";
import image6 from "../images/5.webp";

export const API_URL = "http://localhost:5000";

export function photo(item) {
  if (!item.image) return logo;
  if (item.image.startsWith("/uploads/")) return API_URL + item.image;
  return item.image;
}

export function price(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export const products = [
  {
    _id: "sony-a7",
    title: "Sony Alpha 7 IV", author: "Sony",
    category: { name: "Камеры" }, price: 2800, quantity: 3, image: image1,
    description: "Полнокадровая беззеркальная камера для репортажей и видео. В комплекте штатный объектив, два аккумулятора, зарядное устройство и ремень."
  },
  {
    _id: "nikkor50",
    title: "Nikkor 50mm f/1.4G", author: "Nikon",
    category: { name: "Объективы" }, price: 900, quantity: 2, image: image2,
    description: "Светосильный портретный объектив с фиксированным фокусным расстоянием. Байонет Nikon F. В комплекте бленда, чехол и обе крышки."
  },
  {
    _id: "fuji-xt5",
    title: "Fujifilm X-T5", author: "Fujifilm",
    category: { name: "Камеры" }, price: 2200, quantity: 1, image: image3,
    description: "Компактная камера с ручными дисками управления. Подойдёт для уличной фотографии и поездок. В комплекте объектив, аккумулятор и зарядка."
  },
  {
    _id: "godox",
    title: "Godox SL100D", author: "Godox",
    category: { name: "Свет" }, price: 750, quantity: 4, image: image4,
    description: "Источник постоянного света для интервью и предметной съёмки. В комплекте рефлектор и кабель питания. Стойка в комплект не входит."
  },
  {
    _id: "dji-rs3",
    title: "DJI RS 3 Mini", author: "DJI",
    category: { name: "Стабилизаторы" }, price: 1200, quantity: 2, image: image5,
    description: "Ручной трёхосевой стабилизатор для съёмки в движении. Выдаётся с площадкой для камеры, мини-штативом и кабелем зарядки."
  },
  {
    _id: "canon70",
    title: "Canon EF 70–200mm", author: "Canon",
    category: { name: "Объективы" }, price: 1600, quantity: 2, image: image6,
    description: "Телеобъектив для событий и спорта. Байонет Canon EF. В комплекте бленда, штативное кольцо, передняя и задняя крышки."
  }
];
