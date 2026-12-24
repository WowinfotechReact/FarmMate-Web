"use client";
import { useEffect } from "react";
import ScrollToTop from "react-scroll-to-top";

export default function BootstrapInit() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      require("bootstrap/dist/js/bootstrap.bundle.min.js");
    } catch (e) {
      console.warn("Bootstrap init:", e?.message);
    }
    try {
      require("select2/dist/js/select2.min.js");
    } catch (e) {
      console.warn("Select2 init:", e?.message);
    }
  }, []);

  return <ScrollToTop smooth color="#B94BF0" />;
}