import Search from "../components/Search";
import Catalog from "./Catalog";

export default function Home() {
  return (
    <>
      <section className="banner">
        <div className="container">
          <img src="/photos/hero.webp" alt="" />
          <h1>Прокат фототехники</h1>
          <Search />
        </div>
      </section>
      <Catalog home />
    </>
  );
}
