import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { BriefcaseBusiness, LogOut, UserRound } from "lucide-react";
import { setUser } from "../store/store";

export default function Header() {
  const count = useSelector(state => state.saved.length);
  const user = useSelector(state => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    dispatch(setUser(null));
    navigate("/");
  }

  return (
    <header>
      <div className="container bar">
        <Link to="/" className="wordmark"><img src="/mark.svg" alt="" />ЗАТВОР</Link>
        <nav>
          <Link to="/shop">Каталог</Link>
          {user && <Link to="/add">Добавить технику</Link>}
          {user && <Link to="/category">Категории</Link>}
        </nav>
        <Link className="kit-link" to="/kit" aria-label="Мой комплект">
          <BriefcaseBusiness size={20} /><span>Мой комплект</span><b>{count}</b>
        </Link>
        {user ? (
          <button onClick={logout} title={user.email}><LogOut size={18} />Выйти</button>
        ) : (
          <Link to="/login" className="sign-in"><UserRound size={19} />Войти</Link>
        )}
      </div>
    </header>
  );
}
