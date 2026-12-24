import BannerOne from "@/components/BannerOne";
import Blog from "@/components/Blog";

import BrandOne from "@/components/BrandOne";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import HotDealsOne from "@/components/HotDealsOne";
import NewArrivalOne from "@/components/NewArrivalOne";
import OfferOne from "@/components/OfferOne";
import PromotionalOne from "@/components/PromotionalOne";
// import ShippingOne from "@/components/ShippingOne";
import Counter from "@/components/Counter";
import Testimonial from "@/components/Testimonial";
import ContactUs from "@/components/ContactUs";
import Faq from "@/components/Faq";

import ColorInit from "@/helper/ColorInit";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";
import BestSellerSlider from "@/components/OrganicOne";


export const metadata = {
  title: "Welcome To Agri Search (India) Pvt. Ltd. || Bio Fertilisers, Bio Fungicides, Bio Pesticides",
  description:
    "Agri Search (India) Pvt. Limited., is a Nashik based research company, established in the year 2000",
  icons: {
    icon: "/assets/images/logo/favicon.png",
  },
};

const page = () => {
  return (
    <>
      {/* Preloader */}
      <Preloader />

      {/* ScrollToTop */}
      <ScrollToTopInit color='#299E60' />

      {/* ColorInit */}
      <ColorInit color={false} />

      {/* HeaderOne */}
      <HeaderOne />

      {/* BannerOne */}
      <BannerOne />

      {/* BrandOne */}
      <BrandOne />

      {/* PromotionalOne */}
      <PromotionalOne />

      {/* OrganicOne */}
      <BestSellerSlider />

      {/* OfferOne */}
      <OfferOne />

       {/* HotDealsOne */}
      <HotDealsOne />

         {/* ShippingOne */}
      {/* <ShippingOne /> */}
        {/* Counter */}
      <Counter />
     
      {/* NewArrivalOne */}
      <NewArrivalOne />

      {/* Blog */}
      <Blog />
      
    

       {/* Testimonial */}
      <Testimonial />

       {/* ContactUs */}
      <ContactUs />

      {/* Faq */}
      <Faq />

      {/* FooterOne */}
      <FooterOne />

     
    </>
  );
};

export default page;
