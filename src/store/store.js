import { configureStore, createSlice } from "@reduxjs/toolkit";

const account = createSlice({
  name: "account",
  initialState: {
    user: null,
    saved: JSON.parse(localStorage.getItem("saved") || "[]")
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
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

export const { setUser, toggleSaved } = account.actions;
export const store = configureStore({ reducer: account.reducer });
store.subscribe(() => {
  localStorage.setItem("saved", JSON.stringify(store.getState().saved));
});
