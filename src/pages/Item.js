import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { photo, price, useLoad } from "../api";
import KitButton from "../components/KitButton";
import Manage from "../components/Manage";

export default function Item() {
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
