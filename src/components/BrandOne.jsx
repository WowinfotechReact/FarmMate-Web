"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Slider from "react-slick";
import { CropWebListApi } from "@/services/Crop/cropService";

const BrandOne = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCrops = async () => {
      setLoading(true);
      const { data } = await CropWebListApi({ pageNo: 0, pageSize: 50 });
      if (data) {
        const list = Array.isArray(data.responseData?.data)
          ? data.responseData.data
          : Array.isArray(data.responseData)
          ? data.responseData
          : [];
        const activeList = list.filter(
          (c) => (c.Status ?? c.status) === 1
        );
        setCrops(activeList.slice(0, 5));
      }
      setLoading(false);
    };
    fetchCrops();
  }, []);

  const settings = {
    dots: false,
    arrows: false,
    infinite: crops.length > 1,
    autoplay: crops.length > 1,
    autoplaySpeed: 2500,
    pauseOnHover: true,
    speed: 1000,
    cssEase: "ease-in-out",
    slidesToShow: 5,
    slidesToScroll: 1,
    initialSlide: 0,
    responsive: [
      { breakpoint: 1399, settings: { slidesToShow: 4 } },
      { breakpoint: 992,  settings: { slidesToShow: 3 } },
      { breakpoint: 575,  settings: { slidesToShow: 2 } },
      { breakpoint: 424,  settings: { slidesToShow: 1 } },
    ],
  };

  // Skeleton loader
  if (loading) {
    return (
      <div className='brand py-10'>
        <div className='container'>
          <div className='brand-inner rounded-16'>
            <div className='section-heading mb-24'>
              <h5 className='mb-0'>Shop by Crop</h5>
            </div>
            <div className='brand-slider arrow-style-two'>
              <div className="d-flex gap-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="px-8" style={{ flex: "0 0 20%" }}>
                    <div className="brand-item bg-white p-24 text-center rounded-24 shadow-sm border border-transparent d-flex flex-column align-items-center justify-content-center">
                      <div style={{ width: 100, height: 100, borderRadius: 16, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "brandShimmer 1.2s infinite", marginBottom: 16 }} />
                      <div style={{ height: 14, width: 80, borderRadius: 6, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "brandShimmer 1.2s infinite" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <style>{`@keyframes brandShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      </div>
    );
  }

  if (crops.length === 0) return null;

  return (
    <div className='brand py-10'>
      <div className='container'>
        <div className='brand-inner rounded-16'>

          <div className='section-heading mb-24'>
            <div className='flex-between flex-wrap gap-8'>
              <h5 className='mb-0'>Shop by Crop</h5>
            </div>
          </div>

          <div className='brand-slider arrow-style-two'>
            <Slider {...settings}>
              {crops.map((crop, idx) => {
                const keyID = crop.CropKeyID ?? crop.cropKeyID ?? idx;
                const name  = crop.Crop ?? crop.CropName ?? crop.cropName ?? "";
                const img   = crop.CropImage ?? crop.cropImage ?? null;

                return (
                  <div key={`${keyID}-${idx}`} className="px-8">
                    <Link
                      href={`/products?cropKeyID=${keyID}`}
                      className="brand-item bg-white p-24 text-center rounded-24 shadow-sm border border-transparent transition-all d-flex flex-column align-items-center justify-content-center text-decoration-none"
                    >
                      <div
                        className="brand-img-wrap rounded-16 mb-16 overflow-hidden d-flex align-items-center justify-content-center"
                        style={{ width: 100, height: 100 }}
                      >
                        {img ? (
                          <img
                            src={img}
                            alt={name}
                            className="w-100 h-100 object-fit-cover"
                            onError={e => { e.target.src = "assets/images/thumbs/product (1).png"; }}
                          />
                        ) : (
                          <i className="ph ph-plant" style={{ fontSize: "2.5rem", color: "#1a5c38" }} />
                        )}
                      </div>
                      <h6 className="text-md fw-bold mb-0 text-gray-900">{name}</h6>
                    </Link>
                  </div>
                );
              })}
            </Slider>
          </div>

        </div>
      </div>
      <style>{`@keyframes brandShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
};

export default BrandOne;