import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Aperture, Camera, LayoutGrid, Scan, Sun, Box } from "lucide-react";
import { useLoad } from "../api";
import Card from "../components/Card";
import Search from "../components/Search";

const icons = { Камеры: Camera, Объективы: Aperture, Свет: Sun, Стабилизаторы: Scan };

export default function Catalog({ home }) {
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
            {items.map(item => <Card key={item._id} item={item} />)}
          </div>
        ) : <p>Подходящей техники нет. Измените запрос или выберите другую категорию.</p>}
      </div>
    </section>
  );
}
