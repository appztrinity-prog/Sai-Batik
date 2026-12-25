import Hero from '../components/Hero';
import Features from '../components/Features';
import FeaturedProducts from '../components/FeaturedProducts';
import Promotions from '../components/Promotions';
import About from '../components/About';
import Reviews from '../components/Reviews';
import { BatikFloatingArtifacts, BatikHeritageRibbon } from '../components/BatikAnimatedArtifacts';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page">
      <BatikFloatingArtifacts />
      <Hero />
      <Features />
      <BatikHeritageRibbon />
      <FeaturedProducts />
      <Promotions />
      <About />
      <Reviews />
    </div>
  );
};

export default Home;
