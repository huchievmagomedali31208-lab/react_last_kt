import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toggleSaved } from "../store/store";
import { photo, price, useLoad } from "../api";

export default function Kit() {
  const { data, error } = useLoad("book");
  const saved = useSelector(state => state.saved);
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
                <Link to={"/item/" + item._id}>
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
