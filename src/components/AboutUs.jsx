"use client";
import React from "react";

const AboutUs = () => {
    // Layout configurations for the new sections
    const styles = {
        badgeStyle: {
            fontSize: "0.75rem",
            fontWeight: "700",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            color: "#198754",
            background: "rgba(25, 135, 84, 0.1)",
            padding: "6px 16px",
            borderRadius: "50px",
            display: "inline-block"
        },
        visionCard: {
            background: "linear-gradient(135deg, #ffffff 0%, #f4faf7 100%)",
            borderLeft: "5px solid #198754",
            borderRadius: "20px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.03)",
            padding: "32px",
            height: "100%"
        },
        missionCard: {
            background: "linear-gradient(135deg, #ffffff 0%, #fcf8f2 100%)",
            borderLeft: "5px solid #fd7e14",
            borderRadius: "20px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.03)",
            padding: "32px",
            height: "100%"
        },
        whyChooseCard: {
            background: "#ffffff",
            border: "1px solid #edf2f7",
            borderRadius: "24px",
            padding: "28px",
            boxShadow: "0 10px 30px rgba(0,135,68,0.02)",
            height: "100%"
        },
        iconWrapper: {
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.5rem",
            marginBottom: "20px"
        }
    };

    return (
        <div className="aup-page-wrapper">

            {/* SECTION 1: MODERN HERO SPLIT */}
            <section className="aup-section-spacer">
                <div className="container">
                    <div className="row g-5 align-items-center">

                        <div className="col-lg-6">
                            <div className="d-flex flex-column gap-4">

                                <h1 className="aup-heading-main">
                                    High-quality agricultural inputs for sustainable farming.
                                </h1>
                                <p className="aup-text-paragraph">
                                    Agri Search (India) Pvt Ltd, established in 2000 in Nashik, Maharashtra, manufactures high-quality agricultural inputs like specialty crop nutrition products, micronutrient fertilizers, bio stimulants, plant growth promoters, bio fertilizers, bio fungicides and bio pesticides. Our solutions are designed to improve crop health, increase productivity, and support sustainable farming.
                                </p>

                                {/* Micro Stats inside layout */}
                                <div className="row g-3 mt-2">
                                    <div className="col-sm-6">
                                        <div className="aup-hero-stats-box">
                                            <span className="aup-stat-number">2000</span>
                                            <span className="aup-text-paragraph" style={{ fontSize: '0.9rem' }}>Established In (Nashik, Maharashtra)</span>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="aup-hero-stats-box">
                                            <span className="aup-stat-number">Kerala</span>
                                            <span className="aup-text-paragraph" style={{ fontSize: '0.9rem' }}>Served via Farmmate Agri Solution</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div style={{ position: "relative", padding: "20px" }}>
                                <div style={{ borderRadius: "30px", overflow: "hidden", boxShadow: "0 40px 80px rgba(0,135,68,0.08)" }}>
                                    <img
                                        src="assets/images/thumbs/plant-growing-from-soil.jpg"
                                        alt="Precision Smart Farming" className="aboutp"
                                    />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* SECTION 2: ASYMMETRICAL VISION & MISSION */}
            <section className="py-5 mb-60" style={{ background: "#fafbfc" }}>
                <div className="container">
                    <div className="row g-4 align-items-stretch">
                        <div className="col-md-6">
                            <div style={styles.visionCard}>
                                <div className="mb-3 d-flex align-items-center justify-content-center bg-success text-white rounded-circle" style={{ width: "50px", height: "50px", fontSize: "1.4rem" }}>🎯</div>
                                <h3 className="fw-bold text-gray-900 mb-3 fonts">Our Vision</h3>
                                <p className="text-gray-600 mb-0 lh-base">
                                    To improve crop health, increase productivity, and support sustainable farming through high-quality agricultural inputs designed for real field conditions.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div style={styles.missionCard}>
                                <div className="mb-3 d-flex align-items-center justify-content-center bg-warning text-white rounded-circle" style={{ width: "50px", height: "50px", fontSize: "1.4rem" }}>🚀</div>
                                <h3 className="fw-bold text-gray-900 mb-3 fonts">Our Mission</h3>
                                <p className="text-gray-600 mb-0 lh-base">
                                    Together with our Kerala distributor, Farmmate Agri Solution, we're committed to helping farmers achieve higher yields, healthier crops, and long-term agricultural success through innovation, quality, and sustainable farming practices.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 3: STAGGERED WHY CHOOSE US Layout */}
            <section className="py-5 my-3">
                <div className="container">
                    <div className="row g-5">
                        
                        {/* Left Side Static Content Header */}
                        <div className="col-lg-5 col-md-12 position-relative">
                            <div className="position-sticky" style={{ top: "40px" }}>
                                <span style={styles.badgeStyle}>Why Choose Us</span>
                                <h2 className="fw-bold text-gray-900 mt-3 mb-4" style={{ fontSize: "2.4rem", lineHeight: "1.2" }}>
                                    Why farmers across Kerala rely on Agri Search inputs.
                                </h2>
                                <p className="text-gray-600 mb-4">
                                    From specialty crop nutrition to bio stimulants, our products are backed by over two decades of manufacturing experience and on-ground support from Farmmate Agri Solution.
                                </p>
                                <div className="rounded-24 overflow-hidden border shadow-sm d-none d-lg-block">
                                    <img 
                                        src="assets/images/thumbs/elderly-person-holding-plant .jpg" 
                                        alt="Research Lab Testing" 
                                        className="w-100 img-fluid object-fit-cover" 
                                        style={{ height: "260px", borderRadius: "24px" }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Content Grid */}
                        <div className="col-lg-7 col-md-12">
                            <div className="row g-4">
                                <div className="col-sm-6">
                                    <div style={styles.whyChooseCard}>
                                        <div style={{ ...styles.iconWrapper, background: "rgba(25, 135, 84, 0.1)", color: "#198754" }}>🔬</div>
                                        <h5 className="fw-bold text-gray-900 mb-2 fonts">Specialty Crop Nutrition</h5>
                                        <p className="text-muted text-sm mb-0 lh-base">Micronutrient fertilizers, bio stimulants, and plant growth promoters engineered to improve crop health.</p>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div style={styles.whyChooseCard}>
                                        <div style={{ ...styles.iconWrapper, background: "rgba(13, 202, 240, 0.1)", color: "#0dcaf0" }}>🏭</div>
                                        <h5 className="fw-bold text-gray-900 mb-2 fonts">Established Since 2000</h5>
                                        <p className="text-muted text-sm mb-0 lh-base">Manufactured by Agri Search (India) Pvt Ltd out of Nashik, Maharashtra, for over two decades.</p>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div style={styles.whyChooseCard}>
                                        <div style={{ ...styles.iconWrapper, background: "rgba(253, 126, 20, 0.1)", color: "#fd7e14" }}>🤝</div>
                                        <h5 className="fw-bold text-gray-900 mb-2 fonts">Local Kerala Support</h5>
                                        <p className="text-muted text-sm mb-0 lh-base">Our team works directly with farmers offering technical guidance and reliable customer support.</p>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div style={styles.whyChooseCard}>
                                        <div style={{ ...styles.iconWrapper, background: "rgba(111, 66, 193, 0.1)", color: "#6f42c1" }}>🌱</div>
                                        <h5 className="fw-bold text-gray-900 mb-2 fonts">Sustainable Farming Focus</h5>
                                        <p className="text-muted text-sm mb-0 lh-base">Every solution is designed to increase productivity while supporting long-term, sustainable farming practices.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* SECTION 4: THE AGRI SEARCH + FARMMATE PARTNERSHIP */}
            <section className="aup-section-spacer" style={{ background: "#fcfdfe" }}>
                <div className="container">

                    <div className="mb-5 teamm">
                        <h2 className="aup-heading-sub">A Partnership Built for Farmers</h2>
                        <p className="aup-text-paragraph mt-1">Manufacturing expertise from Agri Search, delivered on the ground by Farmmate Agri Solution.</p>
                    </div>

                    <div className="row g-4 align-items-stretch">
                        <div className="col-md-6">
                            <div style={styles.visionCard}>
                                <div className="mb-3 d-flex align-items-center justify-content-center bg-success text-white rounded-circle" style={{ width: "50px", height: "50px", fontSize: "1.4rem" }}>🏭</div>
                                <h3 className="fw-bold text-gray-900 mb-3 fonts">Agri Search (India) Pvt Ltd</h3>
                                <p className="text-gray-600 mb-0 lh-base">
                                    Established in 2000 in Nashik, Maharashtra, manufacturing high-quality agricultural inputs including specialty crop nutrition products, micronutrient fertilizers, bio stimulants, plant growth promoters, bio fertilizers, bio fungicides and bio pesticides.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div style={styles.missionCard}>
                                <div className="mb-3 d-flex align-items-center justify-content-center bg-warning text-white rounded-circle" style={{ width: "50px", height: "50px", fontSize: "1.4rem" }}>🤝</div>
                                <h3 className="fw-bold text-gray-900 mb-3 fonts">Farmmate Agri Solution</h3>
                                <p className="text-gray-600 mb-0 lh-base">
                                    The Kerala distributor of Agri Search products, working closely with farmers by providing quality agricultural inputs and reliable customer support.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

        </div>
    );
};

export default AboutUs;