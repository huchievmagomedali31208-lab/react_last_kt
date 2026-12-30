import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "./store/store";
import { api } from "./api";
import Header from "./components/Header";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Kit from "./pages/Kit";
import Item from "./pages/Item";
import Auth from "./pages/Auth";
import Editor from "./pages/Editor";
import Categories from "./pages/Categories";

function Private({ children }) {
  const user = useSelector(state => state.user);
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [checking, setChecking] = useState(!!localStorage.getItem("token"));
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      api("user/me")
        .then(user => dispatch(setUser(user)))
        .catch(() => dispatch(setUser(null)))
        .finally(() => setChecking(false));
    }
  }, [dispatch]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (checking) return <p className="notice">Загрузка…</p>;

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Catalog />} />
          <Route path="/kit" element={<Kit />} />
          <Route path="/item/:id" element={<Item />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth register />} />
          <Route path="/category" element={<Private><Categories /></Private>} />
          <Route path="/add" element={<Private><Editor /></Private>} />
          <Route path="/edit/:id" element={<Private><Editor /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
