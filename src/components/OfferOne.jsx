"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { GetActiveOfferApi } from "@/services/OfferSection/offerSectionService";

const OfferOne = () => {
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffer = async () => {
      setLoading(true);
      const { data } = await GetActiveOfferApi();
      if (data && data.statusCode === 200) {
        const d = data.responseData?.data ?? data.responseData ?? {};
        if (d.offerSectionKeyID) {
          // Normalize Windows backslash paths to forward slashes
          const normalize = (url) => url ? url.replace(/\\/g, "/") : null;
          setOffer({
            image1:    normalize(d.offerSectionImage1),
            image2:    normalize(d.offerSectionImage2),
            image3:    normalize(d.offerSectionImage3),
            cta:       d.cta       ?? "Shop Now",
            amount:    d.offerAmount ? `₹${Number(d.offerAmount).toLocaleString("en-IN")}` : null,
            title:     d.offerTitle ?? "",
          });
        }
      }
      setLoading(false);
    };
    fetchOffer();
  }, []);

  // Skeleton while loading
  if (loading) {
    return (
      <section className="promo-banner-section py-80">
        <div className="container">
          <div className="row gy-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={i === 3 ? "col-lg-4 col-sm-12" : "col-lg-4 col-sm-6"}>
                <div style={{ height: 200, borderRadius: 16, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "offerShimmer 1.2s infinite" }} />
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes offerShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      </section>
    );
  }

  // No active offer — hide the section entirely
  if (!offer) {
    return null;
  }

  return (
    <section className="promo-banner-section py-80">
      <div className="container">

        {/* Section Heading */}
        <div className="section-heading mb-24">
          <div className="flex-between flex-wrap gap-8">
            <h5 className="mb-0">Special Offers</h5>
          </div>
        </div>

        <div className="row gy-4">

          {/* Banner 1 */}
          <div className="col-lg-4 col-sm-6">
            <Link href="/products" className="promo-banner-card img-only-card">
              {offer.image1 ? (
                <img src={offer.image1} alt={offer.title} className="promo-banner-img"
                  onError={e => { e.target.src = "assets/images/thumbs/98803368a9404b49aa347e8d7b0ef86d2f56e522 (1).png"; }} />
              ) : (
                <img src="assets/images/thumbs/98803368a9404b49aa347e8d7b0ef86d2f56e522 (1).png" alt="Banner 1" className="promo-banner-img" />
              )}
            </Link>
          </div>

          {/* Banner 2 */}
          <div className="col-lg-4 col-sm-6">
            <Link href="/products" className="promo-banner-card img-only-card">
              {offer.image2 ? (
                <img src={offer.image2} alt={offer.title} className="promo-banner-img"
                  onError={e => { e.target.src = "assets/images/thumbs/98803368a9404b49aa347e8d7b0ef86d2f56e522 (2).png"; }} />
              ) : (
                <img src="assets/images/thumbs/98803368a9404b49aa347e8d7b0ef86d2f56e522 (2).png" alt="Banner 2" className="promo-banner-img" />
              )}
            </Link>
          </div>

          {/* Banner 3 — Hybrid with offer details */}
          <div className="col-lg-4 col-sm-12">
            <div className="promo-banner-card hybrid-card">
              <div className="hybrid-card-content">
                <h3 className="hybrid-card-title">{offer.title || "Special Offer"}</h3>
                {offer.amount && (
                  <p className="hybrid-card-price-label">
                    Starting at <span className="hybrid-card-price">{offer.amount}</span>
                  </p>
                )}
                <Link href="/products" className="hybrid-card-btn">{offer.cta}</Link>
              </div>
              <div className="hybrid-card-thumb">
                {offer.image3 ? (
                  <img src={offer.image3} alt={offer.title} className="hybrid-thumb-img"
                    onError={e => { e.target.src = "assets/images/thumbs/23.png"; }} />
                ) : (
                  <img src="assets/images/thumbs/23.png" alt="Product" className="hybrid-thumb-img" />
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default OfferOne;