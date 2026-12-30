import { Link } from "react-router-dom";
import { photo, price } from "../api";
import KitButton from "./KitButton";

export default function Card({ item }) {
  return (
    <article className="card">
      <Link to={"/item/" + item._id}>
        <img src={photo(item)} alt={item.title} />
        <h3>{item.title}</h3>
      </Link>
      <div className="rate">
        <strong>{item.quantity ? price(item.price) : "Нет в наличии"}</strong>
        {item.quantity > 0 && <span>/ сутки</span>}
        <KitButton item={item} />
      </div>
    </article>
  );
}
