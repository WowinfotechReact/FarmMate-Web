import Breadcrumb from "@/components/Breadcrumb";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import Profile from "@/components/Profile";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";

export const metadata = {
  title: "My Account || Agri Search (India) Pvt. Ltd.",
  description: "Agri Search (India) Pvt. Limited., is a Nashik based research company, established in the year 2000",
  icons: { icon: "/assets/images/logo/favicon.png" },
};

const page = () => {
  return (
    <>
      <ScrollToTopInit color='#299E60' />
      <Preloader />
      <HeaderOne category={true} />
      <Breadcrumb title={"Account"} />
      <Profile />
      <FooterOne />
    </>
  );
};

export default page;