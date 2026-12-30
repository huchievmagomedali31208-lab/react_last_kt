import { Search as SearchIcon } from "lucide-react";

export default function Search({ initial = "" }) {
  return (
    <form className="search" action="/shop" role="search">
      <input type="search" name="q" defaultValue={initial} aria-label="Поиск техники"
        placeholder="Камера, объектив или бренд" />
      <button type="submit" aria-label="Найти"><SearchIcon size={22} /></button>
    </form>
  );
}
