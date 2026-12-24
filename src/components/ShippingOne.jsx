"use client";

import React from "react";
import Link from "next/link";

const ShippingOne = () => {
    return (

        
        <section className="shipping py-40" id="shipping">
            <div className="container ">
                 <div className="row gy-4 mb-30">
          
          {/* First Banner - Fully Clickable Image */}
          <div className="col-lg-6 col-sm-6">
            <Link href="/#" className="promo-banner-card img-only-card">
              <img
                src="assets/images/thumbs/offer1 (1).jpeg"
                alt="Harvest Success Superior Nutrition Promotion Banner 1"
                className="promo-banner-img"
              />
            </Link>
          </div>

          {/* Second Banner - Fully Clickable Image */}
          <div className="col-lg-6 col-sm-6">
            <Link href="/#" className="promo-banner-card img-only-card">
              <img
                src="assets/images/thumbs/offer1 (2).jpeg"
                alt="Harvest Success Superior Nutrition Promotion Banner 2"
                className="promo-banner-img"
              />
            </Link>
          </div>

         

        </div>
                <div className="row gy-4">
                    <div className="col-xxl-3 col-sm-3">
                        <div className="shipping-item flex-align gap-16 rounded-16 bg-main-50 hover-bg-main-100 transition-2">
                            <span className="w-56 h-56 flex-center rounded-circle bg-main-600 text-white text-32 flex-shrink-0">
                                <i className="ph-fill ph-car-profile" />
                            </span>
                            <div className="">
                                <h6 className="mb-0">Free Shipping</h6>
                               
                            </div>
                        </div>
                    </div>
                    <div className="col-xxl-3 col-sm-3">
                        <div className="shipping-item flex-align gap-16 rounded-16 bg-main-50 hover-bg-main-100 transition-2">
                            <span className="w-56 h-56 flex-center rounded-circle bg-main-600 text-white text-32 flex-shrink-0">
                                <i className="ph-fill ph-hand-heart" />
                            </span>
                            <div className="">
                                <h6 className="mb-0"> 100% Satisfaction</h6>
                                
                            </div>
                        </div>
                    </div>
                    <div className="col-xxl-3 col-sm-3">
                        <div className="shipping-item flex-align gap-16 rounded-16 bg-main-50 hover-bg-main-100 transition-2">
                            <span className="w-56 h-56 flex-center rounded-circle bg-main-600 text-white text-32 flex-shrink-0">
                                <i className="ph-fill ph-credit-card" />
                            </span>
                            <div className="">
                                <h6 className="mb-0"> Secure Payments</h6>
                              
                            </div>
                        </div>
                    </div>
                    <div className="col-xxl-3 col-sm-3">
                        <div className="shipping-item flex-align gap-16 rounded-16 bg-main-50 hover-bg-main-100 transition-2">
                            <span className="w-56 h-56 flex-center rounded-circle bg-main-600 text-white text-32 flex-shrink-0">
                                <i className="ph-fill ph-chats" />
                            </span>
                            <div className="">
                                <h6 className="mb-0"> 24/7 Support</h6>
                               
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}

export default ShippingOne