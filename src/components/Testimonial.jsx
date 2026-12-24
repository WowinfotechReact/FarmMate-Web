"use client";
import React, { useRef, useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { TestimonialWebListApi } from "@/services/Testimonial/testimonialService";

// Force all slick slides in testimonial section to equal height
const testimonialSlickFix = `
  .testimonial-slider-container .slick-track {
    display: flex !important;
    align-items: stretch !important;
  }
  .testimonial-slider-container .slick-slide {
    height: inherit !important;
    display: flex !important;
  }
  .testimonial-slider-container .slick-slide > div {
    width: 100%;
    height: 100%;
  }
`;

const Testimonial = () => {
  const sliderRef = useRef(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      const { data, error } = await TestimonialWebListApi({ pageNo: 0, pageSize: 100 });
      if (data) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        // Only show active testimonials on frontend
        setReviews(list.filter(r => r.Status === 1));
      }
      setLoading(false);
    };
    fetchTestimonials();
  }, []);

  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 3,
    slidesToScroll: 1,
    arrows: false,
    cssEase: "cubic-bezier(0.16, 1, 0.3, 1)",
    adaptiveHeight: false,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2, slidesToScroll: 1 } },
      { breakpoint: 768, settings: { slidesToShow: 1, slidesToScroll: 1 } }
    ]
  };

  // Truncate testimonial text to a fixed character limit so every card lines up
  const truncateText = (text, limit = 200) => {
    if (!text) return "";
    return text.length > limit ? `${text.slice(0, limit).trim()}...` : text;
  };

  // Render stars — Rating comes as string e.g. "4.7"
  const renderStars = (rating) => {
    const numRating = parseFloat(rating) || 0;
    const fullStars = Math.floor(numRating);
    return [...Array(5)].map((_, index) => (
      <i
        key={index}
        className={`ph-fill ph-star ${index >= fullStars ? "inactive" : ""}`}
      />
    ));
  };

  // Skeleton cards while loading
  if (loading) {
    return (
      <section className="testimonial-section w-100">
        <div className="container">
          <div className="testimonial-header">
            <h2 className="testimonial-title">What our customers say</h2>
          </div>
          <div className="row g-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="col-lg-4 col-md-6">
                <div className="testimonial-card" style={{ minHeight: 180, background: "#f3f7f3", borderRadius: 12, animation: "shimmer 1.2s infinite" }} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!reviews.length) return null;

  return (
    <section className="testimonial-section w-100">
      <style>{testimonialSlickFix}</style>
      <div className="container">

        {/* Header */}
        <div className="testimonial-header">
          <h2 className="testimonial-title">What our customers say</h2>
          <div className="testimonial-nav">
            <button
              className="nav-btn"
              onClick={() => sliderRef.current.slickPrev()}
              aria-label="Previous slide"
            >
              <i className="ph ph-caret-left" />
            </button>
            <button
              className="nav-btn"
              onClick={() => sliderRef.current.slickNext()}
              aria-label="Next slide"
            >
              <i className="ph ph-caret-right" />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div className="testimonial-slider-container">
          <Slider ref={sliderRef} {...settings}>
            {reviews.map((review) => (
              <div key={review.TestimonialKeyID} style={{ padding: "0 10px" }}>
                <div className="testimonial-card" style={{
                  display: "flex",
                  flexDirection: "column",
                  height: "320px",
                  overflow: "hidden",
                }}>
                  <div>
                    {/* Quote + Stars row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                      <div className="star-rating" style={{ display: "flex", gap: 2 }}>
                        {renderStars(review.Rating)}
                      </div>
                      <div className="quote-icon-wrapper" style={{ fontSize: "2rem", opacity: 0.3, lineHeight: 1 }}>"</div>
                    </div>

                    {/* Testimonial text — capped at 200 characters, clamped to 4 lines so height stays uniform at any width */}
                    <p className="testimonial-text" style={{
                      margin: 0,
                      display: "-webkit-box",
                      WebkitLineClamp: 4,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}>
                      "{truncateText(review.Testimonial, 200)}"
                    </p>
                  </div>

                  {/* User info always at bottom */}
                  <div className="user-meta-block" style={{ marginTop: "auto", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.12)", flexShrink: 0 }}>
                    <div>
                      <span className="user-name" style={{ display: "block", marginBottom: "4px" }}>
                        {(review.CustomerName || "").replace(/,\s*$/, "")}
                      </span>
                      <span className="user-designation" style={{ display: "block" }}>{review.Designation}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>

      </div>
    </section>
  );
};

export default Testimonial;