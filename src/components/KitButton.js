import { Check, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleSaved } from "../store/store";

export default function KitButton({ item, large }) {
  const inKit = useSelector(state => state.saved.includes(item._id));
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
