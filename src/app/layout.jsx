import BootstrapInit from "@/helper/BootstrapInit";
import RouteScrollToTop from "@/helper/RouteScrollToTop";
import "./font.css";
import "./globals.scss";

import PhosphorIconInit from "@/helper/PhosphorIconInit";

export const metadata = {
  title: "Welcome To Agri Search (India) Pvt. Ltd. || Bio Fertilisers, Bio Fungicides, Bio Pesticides",
  description:
    "Agri Search (India) Pvt. Limited., is a Nashik based research company, established in the year 2000",
    icons: {
    icon: "/assets/images/logo/favicon.png",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <head>
        <link rel="stylesheet" href="/assets/css/main.css" />
      </head>
      <body suppressHydrationWarning={true}>
        
        <BootstrapInit />
        <PhosphorIconInit />
        <RouteScrollToTop />
        {children}
      </body>
    </html>
  );
}
