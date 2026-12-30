import Shop, { Search } from "./Shop";
import banner from "../images/hero.webp";
export default function Home() {
  return (
    <>
      <section className="banner">
        <div className="container">
          <img src={banner} alt="" />
          <h1>Прокат фототехники</h1>
          <Search />
        </div>
      </section>
      <Shop home />
    </>
  );
}
