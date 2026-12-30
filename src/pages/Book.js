import { KitButton } from "../components/BookCard";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useLoad, toggleSaved } from "../features/bookSlice";
import { photo, price } from "../utils/bookImage";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api, canEdit } from "../features/authSlice";

export default function Book() {
  const { id } = useParams();
  const { data: item, error } = useLoad("book/" + id);
  if (!item) return <p className="notice">{error || "Загрузка…"}</p>;

  return (
    <section className="container">
      <Link className="back" to="/shop"><ArrowLeft size={18} /> Каталог</Link>
      <div className="equipment">
        <img src={photo(item)} alt={item.title} />
        <div>
          <span>{item.category?.name} / {item.author}</span>
          <h1>{item.title}</h1>
          <p>{item.description}</p>
          <p>{item.quantity ? "Доступно — " + item.quantity + " шт." : "Нет в наличии"}</p>
          <div className="rate"><strong>{price(item.price)}</strong> / сутки</div>
          <div className="actions">
            <KitButton item={item} large />
            <Link to="/kit">Мой комплект →</Link>
          </div>
          <Manage item={item} />
        </div>
      </div>
    </section>
  );
}

function Manage({ item }) {
  const user = useSelector(state => state.auth.user);
  const saved = useSelector(state => state.books.saved);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  async function remove() {
    if (!window.confirm("Удалить «" + item.title + "» из каталога?")) return;
    try {
      await api("book/delete/" + item._id, "DELETE");
      if (saved.includes(item._id)) dispatch(toggleSaved(item._id));
      navigate("/shop", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  if (!canEdit(user, item)) return null;
  return (
    <div className="actions manage">
      <Link to={"/edit/" + item._id}>Изменить</Link>
      <button onClick={remove}>Удалить</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
