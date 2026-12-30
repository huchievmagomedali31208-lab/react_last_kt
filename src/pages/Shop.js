import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Aperture, Camera, LayoutGrid, Scan, Sun, Box, Search as SearchIcon, Minus, Plus, Trash2 } from "lucide-react";
import { useLoad, toggleSaved } from "../features/bookSlice";
import BookCard from "../components/BookCard";
import { useDispatch, useSelector } from "react-redux";
import { photo, price } from "../utils/bookImage";

const icons = { Камеры: Camera, Объективы: Aperture, Свет: Sun, Стабилизаторы: Scan };

export default function Shop({ home }) {
  const { data, error } = useLoad("book");
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const [category, setCategory] = useState("");
  const [available, setAvailable] = useState(false);
  const [order, setOrder] = useState("");

  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  const groups = [...new Set(data.map(item => item.category?.name).filter(Boolean))];
  const items = data.filter(item => {
    const text = [item.title, item.author, item.category?.name].join(" ");
    if (category && item.category?.name !== category) return false;
    if (available && !item.quantity) return false;
    return text.toLowerCase().includes(query.trim().toLowerCase());
  });
  if (order === "cheap") items.sort((a, b) => a.price - b.price);
  if (order === "expensive") items.sort((a, b) => b.price - a.price);

  return (
    <section className="container catalog">
      {!home && <Search initial={query} />}
      {query && <p className="result">Поиск по запросу «{query}» <Link to="/shop">Сбросить</Link></p>}
      <div className="catalog-heading">
        {home ? <h2>Каталог</h2> : <h1>Каталог</h1>}
        <span>{items.length}</span>
        <select value={order} aria-label="Сортировка" onChange={event => setOrder(event.target.value)}>
          <option value="">По умолчанию</option>
          <option value="cheap">Сначала дешевле</option>
          <option value="expensive">Сначала дороже</option>
        </select>
      </div>
      <div className="catalog-body">
        <aside>
          <button aria-pressed={!category} onClick={() => setCategory("")}>
            <LayoutGrid size={19} />Вся техника
          </button>
          {groups.map(name => {
            const Icon = icons[name] || Box;
            return (
              <button key={name} onClick={() => setCategory(name)} aria-pressed={category === name}>
                <Icon size={19} />{name}
              </button>
            );
          })}
          <label>
            <input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />
            Только в наличии
          </label>
        </aside>
        {items.length > 0 ? (
          <div className="grid">
            {items.map(item => <BookCard key={item._id} item={item} />)}
          </div>
        ) : <p>Подходящей техники нет. Измените запрос или выберите другую категорию.</p>}
      </div>
    </section>
  );
}

export function Search({ initial = "" }) {
  return (
    <form className="search" action="/shop" role="search">
      <input type="search" name="q" defaultValue={initial} aria-label="Поиск техники"
        placeholder="Камера, объектив или бренд" />
      <button type="submit" aria-label="Найти"><SearchIcon size={22} /></button>
    </form>
  );
}

export function Kit() {
  const { data, error } = useLoad("book");
  const saved = useSelector(state => state.books.saved);
  const dispatch = useDispatch();
  const [days, setDays] = useState(1);

  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  const items = data.filter(item => saved.includes(item._id));
  const daily = items.reduce((sum, item) => item.quantity ? sum + item.price : sum, 0);

  return (
    <section className="container kit-page">
      <h1>Мой комплект</h1>
      {!items.length ? (
        <p>Комплект пуст. Добавьте технику из <Link to="/shop">каталога</Link>.</p>
      ) : (
        <div className="kit">
          <div>
            {items.map(item => (
              <article key={item._id}>
                <Link to={"/book/" + item._id}>
                  <img src={photo(item)} alt="" />{item.title}
                </Link>
                <span>{item.quantity ? price(item.price * days) : "Недоступно"}</span>
                <button aria-label={"Убрать " + item.title} onClick={() => dispatch(toggleSaved(item._id))}>
                  <Trash2 size={19} />
                </button>
              </article>
            ))}
            <Link to="/shop">Добавить технику из каталога →</Link>
          </div>
          <section className="total">
            <h2>Расчёт аренды</h2>
            <div className="counter">
              Суток
              <button aria-label="На сутки меньше" disabled={days === 1} onClick={() => setDays(days - 1)}><Minus size={17} /></button>
              {days}
              <button aria-label="На сутки больше" onClick={() => setDays(days + 1)}><Plus size={17} /></button>
            </div>
            <p>За сутки <b>{price(daily)}</b></p>
            <p>Итого <strong>{price(daily * days)}</strong></p>
            <small>Расчёт не бронирует технику.</small>
          </section>
        </div>
      )}
    </section>
  );
}
