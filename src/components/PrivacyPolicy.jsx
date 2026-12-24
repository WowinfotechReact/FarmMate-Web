import React from 'react';


export default function PrivacyPolicy() {
    return (
        <section className="privacy-section">
            <div className="privacy-container">

                {/* Header Section */}
                <div className="privacy-header">
                    <h1>Privacy Policy</h1>
                    <p className="last-updated">Last Updated: June 9, 2026</p>
                    <div className="header-bar"></div>
                </div>

                {/* Main Content Layout */}
                <div className="privacy-layout">

                    {/* Sidebar Navigation (Quick Links) */}
                    <aside className="privacy-sidebar">
                        <div className="sidebar-sticky">
                            <h3>Table of Contents</h3>
                            <ul>
                                <li><a href="#info-collection">1. Information We Collect</a></li>
                                <li><a href="#how-we-use">2. How We Use Information</a></li>
                                <li><a href="#info-sharing">3. Information Sharing</a></li>
                                <li><a href="#data-security">4. Data Security</a></li>
                                <li><a href="#cookies">5. Cookies & Website Usage</a></li>
                                <li><a href="#your-rights">6. Your Rights</a></li>
                                <li><a href="#contact-us">7. Contact Us</a></li>
                            </ul>
                        </div>
                    </aside>

                    {/* Policy Content */}
                    <main className="privacy-content">

                        <p>
                            We are committed to protect your privacy and ensuring the security of your personal information.
                        </p>

                        <section id="info-collection">
                            <h2>1. Information We Collect</h2>
                            <p>
                                The information we collect such as your name, phone number, email address, location, and other details you provide when contacting us or using our services.
                            </p>
                        </section>

                        <section id="how-we-use">
                            <h2>2. How We Use Information</h2>
                            <p>We use the information collected to:</p>
                            <ul>
                                <li>Respond to inquiries and provide customer support.</li>
                                <li>Process orders and deliver products and services.</li>
                                <li>Share product updates, offers and agricultural information.</li>
                                <li>Improve our products, services, and customer experience.</li>
                            </ul>
                        </section>

                        <section id="info-sharing">
                            <h2>3. Information Sharing</h2>
                            <p>
                                We do not sell, rent, or trade your personal information to third parties. Information may only be shared with trusted service providers, when necessary to deliver our services or comply with legal requirements.
                            </p>
                        </section>

                        <section id="data-security">
                            <h2>4. Data Security</h2>
                            <p>
                                We take reasonable measures to protect your personal information from unauthorized access, disclosure or misuse.
                            </p>
                        </section>

                        <section id="cookies">
                            <h2>5. Cookies and Website Usage</h2>
                            <p>
                                Our website may use cookies and similar technologies to enhance user experience and analyze website performance.
                            </p>
                        </section>

                        <section id="your-rights">
                            <h2>6. Your Rights</h2>
                            <p>
                                You may request access to, correction of or deletion of your personal information by contacting us.
                            </p>
                        </section>

                        <section id="contact-us">
                            <h2>7. Contact Us</h2>
                            <p>If you have any questions about this Privacy Policy, please contact us:</p>
                            <div className="contact-box">
                                  <p><strong>Email:</strong> agrisearchkerala@gmail.com</p>
                                <p><strong>Address:</strong> Agri Search (India) Pvt. Ltd. Regional Office,
Farmmate Agri Solution,
7th Mile, Opp. ICICI Bank
Anakkara, Kerala 685512
</p>
                                <p><strong>Contact Number:</strong> 9207168006
</p>
                            </div>
                        </section>

                    </main>
                </div>

            </div>
        </section>
    );
}
