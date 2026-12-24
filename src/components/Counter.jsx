"use client";
import React from "react";


const FarmingStats = () => {
  // Pure English Data Layer from image_99739c.png
  const statsData = [
    { id: 1, number: "100+", label: "Products Range" },
    { id: 2, number: "36+", label: "Trusted Brands" },
    { id: 3, number: "820+", label: "Happy Farmers" },
    { id: 4, number: "25+", label: "Years of Excellence" } 
  ];

  return (
    <section className="farming-stats-section w-100">
      <div className="container">
        
        {/* Title Block */}
        <div className="text-center mb-48">
          <h2 className="stats-main-heading">
            One Platform for Complete Farming Solutions
          </h2>
        </div>

        {/* Counters Grid Row */}
        <div className="row g-4 justify-content-center">
          {statsData.map((stat) => (
            <div key={stat.id} className="col-lg-3 col-md-6 col-6">
              <div className="stat-item-box">
                <span className="stat-number">{stat.number}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default FarmingStats;