import logo from "../images/logo.svg";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { BriefcaseBusiness, LogOut, UserRound } from "lucide-react";
import { setUser } from "../features/authSlice";

export default function Header() {
  const count = useSelector(state => state.books.saved.length);
  const user = useSelector(state => state.auth.user);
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
        <Link to="/" className="wordmark"><img src={logo} alt="" />ЗАТВОР</Link>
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
