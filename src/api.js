import { useEffect, useState } from "react";
import { store, setUser } from "./store/store";

const server = process.env.REACT_APP_API;

export function photo(item) {
  if (!item.image) return "/mark.svg";
  if (item.image.startsWith("/uploads/")) return server + item.image;
  return item.image;
}

export function price(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export function canEdit(user, item) {
  return user && (user.role === "admin" || user.id === item.user?._id);
}

export async function api(path, method = "GET", body) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(server + "/api/" + path, { method, headers, body });
  } catch {
    throw new Error("Нет связи с сервером. Проверьте подключение и повторите попытку.");
  }

  if (response.status === 401) {
    localStorage.removeItem("token");
    store.dispatch(setUser(null));
    throw new Error("Войдите в аккаунт ещё раз.");
  }
  if (response.status === 404) throw new Error("Эта позиция больше не доступна.");
  if (response.status >= 500) throw new Error("Сервер не смог обработать запрос.");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    let active = true;
    setError("");
    setData(null);
    api(path)
      .then(result => { if (active) setData(result); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [path]);
  return { data, error, setData };
}
