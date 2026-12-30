import { Link } from "react-router-dom";
import { photo, price } from "../utils/bookImage";
import { Check, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleSaved } from "../features/bookSlice";

export default function BookCard({ item }) {
  return (
    <article className="card">
      <Link to={"/book/" + item._id}>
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

export function KitButton({ item, large }) {
  const inKit = useSelector(state => state.books.saved.includes(item._id));
  const dispatch = useDispatch();
  const label = inKit ? "Убрать из комплекта" : "В комплект";
  return (
    <button className={large ? "primary" : "add"} aria-label={label}
      title={label} aria-pressed={inKit} disabled={!item.quantity && !inKit}
      onClick={() => dispatch(toggleSaved(item._id))}>
      {inKit ? <Check size={20} /> : <Plus size={20} />}
      {large && label}
    </button>
  );
}
