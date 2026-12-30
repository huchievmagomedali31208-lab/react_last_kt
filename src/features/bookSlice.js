import { createSlice } from "@reduxjs/toolkit";
import { useState, useEffect } from "react";
import { api } from "./authSlice";
import { products } from "../utils/bookImage";

const bookSlice = createSlice({
  name: "books",
  initialState: {
    saved: JSON.parse(localStorage.getItem("zatvor-saved") || "[]")
  },
  reducers: {
    toggleSaved(state, action) {
      const id = action.payload;
      if (state.saved.includes(id)) {
        state.saved = state.saved.filter(value => value !== id);
      } else {
        state.saved.push(id);
      }
    }
  }
});

export const { toggleSaved } = bookSlice.actions;
export default bookSlice.reducer;

async function load(path) {
  if (path === "book") {
    const data = await api(path);
    const added = data.filter(item => item.user);
    return [...products, ...added];
  }
  const product = products.find(item => path === "book/" + item._id);
  return product || api(path);
}

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    let active = true;
    setError("");
    setData(null);
    load(path)
      .then(result => { if (active) setData(result); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [path]);
  return { data, error, setData };
}
