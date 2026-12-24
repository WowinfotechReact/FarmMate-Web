import { Suspense } from "react";
import ProductDetailsOne from "@/components/ProductDetailsOne";
import Breadcrumb from "@/components/Breadcrumb";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";

export const metadata = {
  title: "Product Details || Agri Search (India) Pvt. Ltd.",
  description: "Agri Search (India) Pvt. Limited., is a Nashik based research company, established in the year 2000",
  icons: { icon: "/assets/images/logo/favicon.png" },
};

export default function ProductDetailsPage() {
  return (
    <>
      <ScrollToTopInit color="#299E60" />
      <Preloader />
      <HeaderOne />
      <Breadcrumb title={"Product Details"} />
      {/* Suspense required because ProductDetailsOne uses useSearchParams() */}
      <Suspense fallback={<div style={{ minHeight: 400 }} />}>
        <ProductDetailsOne />
      </Suspense>
      <FooterOne />
    </>
  );
}