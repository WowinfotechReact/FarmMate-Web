import React from 'react';

export default function TermsAndConditions() {
    return (
        <section className="terms-section">
            <div className="terms-container">

                {/* Header Section */}
                <div className="terms-header">
                    <h1>Terms & Conditions</h1>
                    <p className="last-updated">Last Updated: June 9, 2026</p>
                    <div className="header-bar"></div>
                </div>

                {/* Main Content Layout */}
                <div className="terms-layout">

                    {/* Sidebar Navigation (Quick Links) */}
                    <aside className="terms-sidebar">
                        <div className="sidebar-sticky">
                            <h3>Quick Links</h3>
                            <ul>
                                <li><a href="#use-of-website">1. Use of Website</a></li>
                                <li><a href="#product-information">2. Product Information</a></li>
                                <li><a href="#intellectual-property">3. Intellectual Property</a></li>
                                <li><a href="#limitation-liability">4. Limitation of Liability</a></li>
                                <li><a href="#third-party-links">5. Third-Party Links</a></li>
                                <li><a href="#changes-to-terms">6. Changes to Terms</a></li>
                                <li><a href="#governing-law">7. Governing Law</a></li>
                                <li><a href="#contact">8. Contact Info</a></li>
                            </ul>
                        </div>
                    </aside>

                    {/* Terms Content */}
                    <main className="terms-content">

                        <p>
                            By accessing or using this website, you agree to comply with the following terms and conditions.
                        </p>

                        <section id="use-of-website">
                            <h2>1. Use of Website</h2>
                            <p>
                                The content on this website is provided for general information and business purposes only. Unauthorized use of this website may result in legal action.
                            </p>
                        </section>

                        <section id="product-information">
                            <h2>2. Product Information</h2>
                            <p>
                                We strive to ensure that all product descriptions, specifications, and recommendations are accurate. However, product performance may vary depending on crop type, soil condition, climate, and farming practices.
                            </p>
                        </section>

                        <section id="intellectual-property">
                            <h2>3. Intellectual Property</h2>
                            <p>
                                All content on this website, including text, images, logos, graphics, and product information, is the property of Agri Search Kerala, may not be copied, reproduced, or distributed without prior written permission.
                            </p>
                        </section>

                        <section id="limitation-liability">
                            <h2>4. Limitation of Liability</h2>
                            <p>
                                We shall not be liable for any direct, indirect, incidental, or consequential loss or damage arising from the use of this website or our products. Users are advised to follow product instructions and seek technical guidance when required.
                            </p>
                        </section>

                        <section id="third-party-links">
                            <h2>5. Third-Party Links</h2>
                            <p>
                                This website may contain links to third-party websites. We are not responsible for the content, privacy practices, or accuracy of information on such websites.
                            </p>
                        </section>

                        <section id="changes-to-terms">
                            <h2>6. Changes to Terms</h2>
                            <p>
                                We reserve the right to modify these Terms & Conditions at any time without prior notice. Updated terms will be posted on this website.
                            </p>
                        </section>

                        <section id="governing-law">
                            <h2>7. Governing Law</h2>
                            <p>
                                These Terms & Conditions shall be governed by and interpreted in accordance with the laws of India.
                            </p>
                        </section>

                        <section id="contact">
                            <h2>8. Contact Information</h2>
                            <p>For any questions regarding these Terms & Conditions, please contact us:</p>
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
