import styles from "./page.module.css";
import Carousel from "./_components/carousel/carousel";
import Mission from "./_components/mission/mission";
import Location from "./_components/location/location";
import Menu from "./_components/menu/menu";
import { getPrincipal } from "@/lib/principal";

export default async function Home() {
  const { titulo, imagens, missao, visao, valores } = await getPrincipal();

  return (
    <div id="home" className={styles.page}>
      <Carousel titulo={titulo} imagens={imagens} />
      <Mission missao={missao} visao={visao} valores={valores} />
      <Location />
      <Menu />
    </div>
  );
}
