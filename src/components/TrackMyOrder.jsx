"use client";

import React, { useState } from "react";
import Link from "next/link";

const TrackMyOrder = () => {
  // Demo State: This toggles the visibility of the live tracking status card
  const [searchMode, setSearchMode] = useState(true);

  return (
    <section className="agri-track-wrapper">
      <div className="container">
        
        {/* Page Header */}
        <div className="track-header text-center">
         
          <h2>Track Your Product Order</h2>
          <p>Monitor the real-time delivery status of your organic produce and farm essentials.</p>
        </div>

        <div className="track-grid-container">
          
          {/* Card 1: Search Form Card */}
          <div className="agri-card track-search-card">
            <h4 className="card-subheading">
              <i className="ph ph-magnifying-glass" /> Search Your Order
            </h4>
            <form className="track-form" onSubmit={(e) => e.preventDefault()}>
              <div className="input-group-custom">
                <label>Order ID *</label>
                <div className="input-with-icon">
                  <i className="ph ph-hash" />
                  <input type="text" placeholder="e.g. AGRO-84920" required />
                </div>
              </div>

              <div className="input-group-custom">
                <label>Billing Email *</label>
                <div className="input-with-icon">
                  <i className="ph ph-envelope-simple" />
                  <input type="email" placeholder="example@mail.com" required />
                </div>
              </div>

              <button type="submit" className="agri-track-btn">
                Track Order <i className="ph ph-arrow-right" />
              </button>
            </form>
          </div>

          {/* Card 2: Live Tracking Status Card */}
          {searchMode && (
            <div className="agri-card track-result-card">
              
              {/* Quick Summary Meta */}
              <div className="order-meta-strip">
                <div className="meta-block">
                  <span className="meta-lbl">Order ID</span>
                  <span className="meta-val">#AGRO-84920</span>
                </div>
                <div className="meta-block">
                  <span className="meta-lbl">Estimated Delivery</span>
                  <span className="meta-val expected-date">June 12, 2026</span>
                </div>
                <div className="meta-block">
                  <span className="meta-lbl">Courier Partner</span>
                  <span className="meta-val">Agro-Express Logistics</span>
                </div>
              </div>

              {/* Premium Visual Timeline */}
              <div className="agri-timeline">
                
                {/* Step 1: Completed */}
                <div className="timeline-step completed">
                  <div className="icon-box">
                    <i className="ph ph-notebook-check" />
                  </div>
                  <div className="step-details">
                    <h6>Order Placed</h6>
                    <p>We have successfully received your organic farm request.</p>
                    <span className="time-stamp">June 08, 10:30 AM</span>
                  </div>
                </div>

                {/* Step 2: Completed */}
                <div className="timeline-step completed">
                  <div className="icon-box">
                    <i className="ph ph-package" />
                  </div>
                  <div className="step-details">
                    <h6>Packed & Verified</h6>
                    <p>Your items were freshly sorted and packed under strict quality control.</p>
                    <span className="time-stamp">June 08, 04:15 PM</span>
                  </div>
                </div>

                {/* Step 3: Current Active Step */}
                <div className="timeline-step active">
                  <div className="icon-box">
                    <i className="ph ph-truck" />
                  </div>
                  <div className="step-details">
                    <h6>In Transit (On the Way)</h6>
                    <p>Dispatched from the regional distribution center. In route to your city hub.</p>
                    <span className="time-stamp">June 09, 07:00 AM (Expected)</span>
                  </div>
                </div>

                {/* Step 4: Pending */}
                <div className="timeline-step pending">
                  <div className="icon-box">
                    <i className="ph ph-house-bold" />
                  </div>
                  <div className="step-details">
                    <h6>Out For Delivery</h6>
                    <p>A local farm logistics representative will safely hand over your order.</p>
                    <span className="time-stamp">Pending</span>
                  </div>
                </div>

              </div> {/* End Timeline */}

              {/* Need Help Box */}
              <div className="track-help-footer">
                <p>
                  <i className="ph ph-info" /> Facing any delivery delays or missing records?{" "}
                  <Link href="/support" className="support-link">Contact Agri Support</Link>
                </p>
              </div>

            </div>
          )}

        </div>
      </div>
    </section>
  );
};

export default TrackMyOrder;