import ContactUs from "@/components/ContactUs";
import Breadcrumb from "@/components/Breadcrumb";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";

export const metadata = {
  title: "Welcome To Agri Search (India) Pvt. Ltd. || Bio Fertilisers, Bio Fungicides, Bio Pesticides",
  description: "Agri Search (India) Pvt. Limited., is a Nashik based research company, established in the year 2000",
  icons: { icon: "/assets/images/logo/favicon.png" },
};

const page = () => {
  return (
    <>
      <ScrollToTopInit color='#299E60' />
      <Preloader />
      <HeaderOne />
      <Breadcrumb title={"Contact Us"} />
      {/* Same ContactUs component — auto-detects /contact and shows info cards + map */}
      <ContactUs />
      <FooterOne />
    </>
  );
};

export default page;