import React from 'react';

export default function ReturnPolicy() {
    return (
        <section className="return-section">
            <div className="return-container">

                {/* Header Section */}
                <div className="return-header">
                    <h1>Return & Refund Policy</h1>
                    <p className="last-updated">Last Updated: June 10, 2026</p>
                    <div className="header-bar"></div>
                </div>

                {/* Main Content Layout */}
                <div className="return-layout">

                    {/* Sidebar Navigation (Quick Links) */}
                    <aside className="return-sidebar">
                        <div className="sidebar-sticky">
                            <h3>Quick Links</h3>
                            <ul>
                                <li><a href="#eligibility">1. Eligibility for Returns</a></li>
                                <li><a href="#process">2. How to Initiate a Return</a></li>
                                <li><a href="#non-returnable">3. Non-Returnable Items</a></li>
                                <li><a href="#refunds">4. Refund & Replacement Process</a></li>
                                <li><a href="#contact">5. Get Support</a></li>
                            </ul>
                        </div>
                    </aside>

                    {/* Return Content */}
                    <main className="return-content">

                        <p>
                            Your satisfaction is our top priority. Please review our policy regarding returns and refunds below.
                        </p>

                        <section id="eligibility">
                            <h2>1. Eligibility for Returns</h2>
                            <p>We accept returns only under the following conditions:</p>
                            <ul>
                                <li><strong>Wrong Product Delivered:</strong> You received an item different from what you ordered.</li>
                                <li><strong>Damaged Product Received:</strong> The item arrived damaged or defective.</li>
                            </ul>
                        </section>

                        <section id="process">
                            <h2>2. How to Initiate a Return</h2>
                            <ul>
                                <li><strong>Timeframe:</strong> You must notify us within 48 hours of receiving your delivery.</li>
                                <li><strong>Proof Required:</strong> Please share clear photos or an unboxing video of the product and packaging for verification.</li>
                                <li><strong>Contact Us:</strong> Agri Search Kerala &mdash; 9207168006 &mdash; agrisearchkerala@gmail.com</li>
                            </ul>
                        </section>

                        <section id="non-returnable">
                            <h2>3. Non-Returnable Items</h2>
                            <p>To maintain hygiene and quality standards, we cannot accept returns for:</p>
                            <ul>
                                <li>Products that have been opened or used.</li>
                                <li>Products damaged due to improper handling by the customer.</li>
                                <li>Items returned without their original, intact packaging.</li>
                            </ul>
                        </section>

                        <section id="refunds">
                            <h2>4. Refund & Replacement Process</h2>
                            <p>
                                Once we receive and inspect your returned item, we will notify you of the approval or rejection of your request. Approved requests will be resolved via:
                            </p>
                            <ul>
                                <li><strong>Replacement:</strong> A fresh product will be dispatched to you at no extra cost, OR</li>
                                <li><strong>Refund:</strong> The amount will be credited back to your original payment method within 7&ndash;10 business days.</li>
                            </ul>
                        </section>

                        <section id="contact">
                            <h2>5. Reach Our Returns Desk</h2>
                            <p>If you encounter tracking glitches or need assistance processing an item return, contact us:</p>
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
