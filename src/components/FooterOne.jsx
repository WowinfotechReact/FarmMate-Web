"use client";
import React from "react";
import Link from "next/link";

const FooterOne = () => {
  return (
    <>
      <footer className="agri-footer">
        <div className="container">
          <div className="row g-4 justify-content-between align-items-start">
            {/* Column 1: Logo and Mission */}
            <div className="col-xl-4 col-lg-4 col-md-12">
              <div className="footer-logo-box">
                <Link href="/">
                  <img
                    src="/assets/images/logo/agri_logo.webp"
                    alt="Agri Search"
                  />
                </Link>
              </div>
              <p className="footer-desc-text">
                Farm-Mate was established in the year 2000,
                and Mrigdhara Agro (India) Pvt. Ltd. in 2012 in Nashik. To
                enhance yield and promote sustainable production.
              </p>
              <ul className="footer-social-icons">
                <li>
                  <a
                    href="https://www.facebook.com/share/1DF1Go1PpN"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                  >
                    <i className="ph-fill ph-facebook-logo" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/agrisearchkerala?igsh=MXdreTY0OGhnY2R6OQ=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                  >
                    <i className="ph-fill ph-instagram-logo" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://youtube.com/@agrisearchkerala?si=k4iTMZpFQ5diCh8e"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                  >
                    <i className="ph-fill ph-youtube-logo" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: Information */}
            <div className="col-xl-2 col-lg-2 col-md-4 col-6">
              <h6>Information</h6>
              <ul className="agri-footer-menu">
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/about-us">About Us</Link>
                </li>
                <li>
                  <Link href="/products">Products</Link>
                </li>
                <li>
                  <Link href="/blog">Blogs</Link>
                </li>
                <li>
                  <Link href="/contact">Contact Us</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Policies & Legal */}
            <div className="col-xl-2 col-lg-2 col-md-4 col-6">
              <h6>Policies &amp; Legal</h6>
              <ul className="agri-footer-menu">
                <li>
                  <Link href="/privacy-policy">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/terms-conditions">Terms &amp; Conditions</Link>
                </li>
                <li>
                  <Link href="/shipping-policy">Shipping Policy</Link>
                </li>
                <li>
                  <Link href="/return-policy">Return Policy</Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact Us */}
            <div className="col-xl-3 col-lg-4 col-md-6 col-12">
              <h6 style={{ whiteSpace: "nowrap" }}>Contact Us</h6>
              <div className="contact-info-block">
                {/* Phone */}
                <div
                  className="contact-row-node"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <i
                    className="ph-fill ph-phone-call"
                    style={{
                      fontSize: "1.1rem",
                      width: "1.1rem",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  />
                  <a href="tel:+919207168006" style={{ whiteSpace: "nowrap" }}>
                    +91-9207168006
                  </a>
                </div>

                {/* Email */}
                <div
                  className="contact-row-node"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <i
                    className="ph-fill ph-envelope"
                    style={{
                      fontSize: "1.1rem",
                      width: "1.1rem",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  />
                  <a
                    href="mailto:agrisearchkerala@gmail.com"
                    style={{ wordBreak: "break-all" }}
                  >
                    agrisearchkerala@gmail.com
                  </a>
                </div>

                {/* Address */}
                <div
                  className="contact-row-node"
                  style={{ display: "flex", alignItems: "flex-start", gap: 10 }}
                >
                  <i
                    className="ph-fill ph-map-pin"
                    style={{
                      fontSize: "1.1rem",
                      width: "1.1rem",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  />
                  <span style={{ lineHeight: 1.6 }}>
                    Farmmate Agri Solution, 7th Mile, Opp. ICICI Bank, Anakkara, Kerala 685512
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="row footer-bottom-line">
            <div className="col-12 text-center">
              <p className="mb-0 footerr">
                Copyright &copy; 2026 FARMMATE AGRI SOLUTION. All Rights
                Reserved. agrisearchkerala.com - owned by FARMMATE AGRI SOLUTION
              </p>
            </div>
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/919207168006"
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
      >
        <i className="ph-fill ph-whatsapp-logo"></i>
      </a>
    </>
  );
};

export default FooterOne;
