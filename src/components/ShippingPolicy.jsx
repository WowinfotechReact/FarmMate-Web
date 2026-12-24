import React from 'react';

export default function ShippingPolicy() {
    return (
        <section className="shipping-section">
            <div className="shipping-container">

                {/* Header Section */}
                <div className="shipping-header">
                    <h1>Shipping Policy</h1>
                    <p className="last-updated">Last Updated: June 10, 2026</p>
                    <div className="header-bar"></div>
                </div>

                {/* Main Content Layout */}
                <div className="shipping-layout">

                    {/* Sidebar Navigation */}
                    <aside className="shipping-sidebar">
                        <div className="sidebar-sticky">
                            <h3>Quick Links</h3>
                            <ul>
                                <li><a href="#processing-time">1. Processing Time</a></li>
                                <li><a href="#shipping-fees">2. Shipping & Delivery Fees</a></li>
                                <li><a href="#delivery-time">3. Delivery Time</a></li>
                                <li><a href="#serviceable-areas">4. Serviceable PIN Codes</a></li>
                                <li><a href="#tracking">5. Order Tracking</a></li>
                                <li><a href="#contact">6. Support Access</a></li>
                            </ul>
                        </div>
                    </aside>

                    {/* Shipping Content */}
                    <main className="shipping-content">

                        <p>We strive to dispatch your orders as quickly as possible.</p>

                        <section id="processing-time">
                            <h2>1. Processing Time</h2>
                            <p>
                                All orders are processed and packed within <strong>1&ndash;2 business days</strong>.
                            </p>
                        </section>

                        <section id="shipping-fees">
                            <h2>2. Shipping & Delivery Fees</h2>
                            <div className="table-responsive">
                                <table className="shipping-table">
                                    <thead>
                                        <tr>
                                            <th>Order Value</th>
                                            <th>Shipping Fee</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Orders up to ₹2,000</td>
                                            <td>₹100 shipping fee</td>
                                        </tr>
                                        <tr>
                                            <td>Orders between ₹2,001 and ₹2,999</td>
                                            <td>₹80 shipping fee</td>
                                        </tr>
                                        <tr>
                                            <td>Orders of ₹3,000 & above</td>
                                            <td>FREE Shipping across Kerala</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <blockquote>
                                <strong>Note:</strong> Shipping for Product Molar is calculated dynamically at checkout based on package weight, destination, and courier rates.
                            </blockquote>
                        </section>

                        <section id="delivery-time">
                            <h2>3. Delivery Time</h2>
                            <p>
                                2&ndash;7 business days as per the policy of the delivery partner to the different parts of the state.
                            </p>
                            <blockquote>
                                <strong>Please Note:</strong> Delivery timelines are estimates and may occasionally vary due to weather conditions, public holidays, or unexpected courier delays.
                            </blockquote>
                        </section>

                        <section id="serviceable-areas">
                            <h2>4. Serviceable PIN Codes</h2>
                            <p>
                                We deliver to all major locations across Kerala, with the exception of the Idukki and Wayanad districts.
                            </p>
                            <p>
                                Please note that order acceptance is subject to product availability and courier service in your specific area.
                            </p>
                        </section>

                        <section id="tracking">
                            <h2>5. Order Tracking</h2>
                            <p>
                                Once your order is on its way, we will automatically send your tracking details via SMS, Email, or WhatsApp so you can follow its journey.
                            </p>
                            <p>
                                If you have any questions regarding your shipment, please contact our customer support team. We are always happy to assist you.
                            </p>
                        </section>

                        <section id="contact">
                            <h2>6. Shipping Support Access</h2>
                            <p>For urgent questions tracking a pending delivery, connect with our team:</p>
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
