import React, { lazy, Suspense } from "react";
import Header from "../components/Layout/Header";
import Hero from "../components/Route/Hero/Hero";

const Categories = lazy(() => import("../components/Route/Categories/Categories"));
const BestDeals = lazy(() => import("../components/Route/BestDeals/BestDeals"));
const Events = lazy(() => import("../components/Events/Events"));
const FeaturedProduct = lazy(() =>
  import("../components/Route/FeaturedProduct/FeaturedProduct")
);
const Sponsored = lazy(() => import("../components/Route/Sponsored"));
const Footer = lazy(() => import("../components/Layout/Footer"));

const HomePage = () => {
  return (
    <div>
      <Header activeHeading={1} />
      <Hero />
      <Suspense fallback={null}>
        <Categories />
        <BestDeals />
        <Events />
        <FeaturedProduct />
        <Sponsored />
        <Footer />
      </Suspense>
    </div>
  );
};

export default HomePage;