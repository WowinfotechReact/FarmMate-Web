"use client";

import React from "react";
import Link from "next/link";

const PromotionalOne = () => {
  const promotionalItems = [
    {
      id: 1,
      title: "Bio Products",
      img: "assets/images/thumbs/Mask group (1).png",
      lightBg: "#EBF5EE", 
      circleBg: "#D1E7DD",
    },
    {
      id: 2,
      title: "Fertilisers",
      img: "assets/images/thumbs/Mask group.png",
      lightBg: "#E8F0EC",
      circleBg: "#CEE2D8",
    },
    {
      id: 3,
      title: "Micronutrients",
      img: "assets/images/thumbs/Mask group (1).png",
      lightBg: "#F0F4F1",
      circleBg: "#D6E4DC",
    },
    {
      id: 4,
      title: "Biostimulants",
      img: "assets/images/thumbs/Mask group.png",
      lightBg: "#EBF5EE",
      circleBg: "#D1E7DD",
    },
    {
      id: 5,
      title: "Fungicides",
      img: "assets/images/thumbs/Mask group (1).png",
      lightBg: "#E8F0EC",
      circleBg: "#CEE2D8",
    },
    {
      id: 6,
      title: "Silica based products",
      img: "assets/images/thumbs/Mask group.png",
      lightBg: "#F0F4F1",
      circleBg: "#D6E4DC",
    },
  ];

  return (
    <section className='promotional-banner pt-80 pb-80' id="featureSection">
      <div className='container'>
        <div className='row gy-4'>
          {promotionalItems.map((item) => (
            <div key={item.id} className='col-xl-4 col-sm-6 col-12'>
              
              {/* Entire Card is now an active Next.js Link targeting the products segment */}
              <Link 
                href='/products' 
                className='agri-split-card'
                style={{ 
                  backgroundColor: item.lightBg,
                  display: 'flex',
                  textDecoration: 'none',
                  cursor: 'pointer'
                }}
              >
                {/* Decorative spotlight circle directly behind the product bag */}
                <div 
                  className='agri-split-spotlight'
                  style={{ backgroundColor: item.circleBg }}
                ></div>
                
                {/* Left Content Side: Heading & Static Button Viewport */}
                <div className='agri-split-content-left'>
                  <h4 className='agri-split-title'>
                    {item.title}
                  </h4>
                  {/* Changed from <a>/Link to a structured static <div> to satisfy DOM link hierarchy protection */}
                  <div className='btn agri-split-btn rounded-pill'>
                    Shop Now
                    <span className='icon ms-2 d-inline-flex'>
                      <i className='ph ph-arrow-right' />
                    </span>
                  </div>
                </div>

                {/* Right Side Image Layout */}
                <div className='agri-split-image-right'>
                  <img
                    src={item.img}
                    alt={item.title}
                    className='agri-split-img'
                  />
                </div>
              </Link>

            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromotionalOne;