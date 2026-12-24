import Breadcrumb from "@/components/Breadcrumb";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import FreeConsultation from "@/components/FreeConsultation";

import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";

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
      {/* ScrollToTop */}
            <ScrollToTopInit color='#299E60' />

      {/* Preloader */}
      <Preloader />

       {/* HeaderOne */}
      <HeaderOne category={true}/>

      {/* <HeaderTwo category={true} /> */}

      {/* Breadcrumb */}
      <Breadcrumb title={"Free Consultation"} />

      {/* login */}
      <FreeConsultation />

     

      {/* FooterTwo */}
      <FooterOne />
    </>
  );
};

export default page;
