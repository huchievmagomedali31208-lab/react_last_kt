import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { api, canEdit } from "../api";
import { toggleSaved } from "../store/store";

export default function Manage({ item }) {
  const user = useSelector(state => state.user);
  const saved = useSelector(state => state.saved);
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
