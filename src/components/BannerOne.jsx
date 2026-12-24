"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Slider from "react-slick";
import { BannerWebListApi } from "@/services/Banner/bannerService";

// Static fallback
const FALLBACK_SLIDES = [
  {
    id: "fallback-1",
    title: "India's Leading Bio Fertilizer & Micronutrient Manufacturer",
    bgImage:
      "/assets/images/bg/43b3e2ec46906235ac97fae2949516011a62c987.jpg",
    ctaText: "Explore Shop",
    ctaIcon: "ph-shopping-cart-simple",
  },
];

const BannerOne = () => {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const { data } = await BannerWebListApi({
          pageNo: 0,
          pageSize: 100,
        });

        if (data) {
          const list = Array.isArray(data.responseData?.data)
            ? data.responseData.data
            : [];

          const active = list.filter((b) => b.Status === 1);

          if (active.length > 0) {
            setSlides(
              active.map((b) => ({
                id: b.BannerKeyID,
                title: b.BannerTitle?.trim() ?? "",
                bgImage: b.BannerImage,
                ctaText: b.CTALabel?.trim() || "Explore Shop",
                ctaIcon: "ph-shopping-cart-simple",
              }))
            );
          }
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchBanners();
  }, []);

  const settings = {
    dots: false,
    arrows: false,
    infinite: slides.length > 1,
    autoplay: slides.length > 1,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    speed: 1000,
    cssEase: "ease-in-out",
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: false,
    variableWidth: false,
    beforeChange: (_, next) => setCurrentSlide(next),
  };

  return (
    <div className="banner">
      <style>{`
        /* Reduce banner height — .banner-item is only used in this component */
        .banner .banner-item {
          padding-block-start: clamp(2rem, -0.5rem + 6vw, 5rem);
          padding-block-end: clamp(3rem, -5rem + 16vw, 10.5rem);
        }
      `}</style>
      <div className="container container-lg">
        {/* KEEPING ORIGINAL CLASS */}
        <div className="banner-item rounded-24 overflow-hidden position-relative arrow-center">

          {/* Scroll Down */}
          <a
            href="#featureSection"
            className="scroll-down w-84 h-84 text-center flex-center bg-main-600 rounded-circle border border-5 text-white border-white position-absolute start-50 translate-middle-x bottom-0 hover-bg-main-800 z-2"
          >
            <span className="icon line-height-0">
              <i className="ph ph-caret-double-down" />
            </span>
          </a>

          {/* Background */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              backgroundImage: `url(${slides[currentSlide]?.bgImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              transition: "background-image .5s ease",
            }}
          />

          {/* Overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(90deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,.15) 45%, rgba(0,0,0,0) 100%)",
              zIndex: 0,
            }}
          />

          <div className="flex-align"></div>

          <div
            className="banner-slider"
            style={{
              position: "relative",
              zIndex: 1,
            }}
          >
            <Slider {...settings}>
              {slides.map((slide) => (
                <div key={slide.id} className="banner-slider__item">
                  <div className="banner-slider__inner flex-between position-relative">

                    <div
                      className="banner-item__content d-flex flex-column"
                      style={{
                        maxWidth: "560px",
                      }}
                    >
                      {/* Heading */}
                      <div>
                        <h1
                          className="banner-item__title bounce"
                          style={{
                            color: "#fff",
                            textShadow: "0 2px 10px rgba(0,0,0,.35)",
                          }}
                        >
                          {slide.title}
                        </h1>
                      </div>

                      {/* CTA */}
                      <div
                        style={{
                          marginTop: "28px",
                        }}
                      >
                        <Link
                          href="/products"
                          className="btn btn-main rounded-pill d-inline-flex align-items-center gap-8"
                          style={{
                            padding: "14px 28px",
                            fontWeight: "600",
                          }}
                        >
                          {slide.ctaText}

                          <span className="icon text-xl d-flex">
                            <i className={`ph ${slide.ctaIcon}`} />
                          </span>
                        </Link>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </Slider>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BannerOne;