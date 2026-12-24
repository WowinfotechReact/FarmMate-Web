"use client";
import React, { useState } from "react";


const Faq = () => {
  // Track which item index is currently expanded
  const [activeFaq, setActiveFaq] = useState(0);

  const faqData = [
    {
      id: 0,
      question: "What products are available on Agri Search?",
      answer: "Agri Search offers a wide range of agricultural products, including fertilizers, micronutrients, pesticides, organic farming products, crop nutrition solutions. We ensure quality and reliability for farmers."
    },
    {
      id: 1,
      question: "How can I place an order on Agri Search?",
      answer: "Placing an order is simple. Browse your desired products, add them to your cart, proceed to checkout, and complete the payment process. Once your order is confirmed, you will receive updates regarding its processing and delivery."
    },
    {
      id: 2,
      question: "Does Agri Search Kerala provide delivery across Kerala?",
      answer: "Yes, Agri Search delivers agricultural products to farmers and agri-businesses in non-dealer represented areas with specific pincodes shown. Delivery timelines may vary depending on your location and product availability, but we strive to ensure timely and secure delivery of every order."
    }
  ];

  const toggleFaqHandler = (index) => {
    // If clicked on already active item, collapse it, else open the new item
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <section className="faq-section w-100">
      <div className="container">
        <div className="row g-5 align-items-center">
          
          {/* Left Block: Headers and Collapsible Accordions */}
          <div className="col-lg-6">
            <h2 className="faq-main-heading mb-12">
              Most Frequently Asked Questions About The Farm.
            </h2>

            <div className="faq-accordion-wrapper">
              {faqData.map((item, index) => {
                const isOpen = activeFaq === index;
                return (
                  <div 
                    key={item.id} 
                    className={`faq-item ${isOpen ? 'item-active' : ''}`}
                  >
                    {/* Header Trigger Node */}
                    <button 
                      className="faq-header-trigger"
                      onClick={() => toggleFaqHandler(index)}
                      aria-expanded={isOpen}
                    >
                      <span className="faq-question-text">{item.question}</span>
                      <span className="faq-toggle-icon">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>

                    {/* Collapsible Panel Layer */}
                    <div className="faq-content-pane">
                      <div className="faq-inner-body">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Block: Image Presentation Context Frame */}
          <div className="col-lg-6">
            <div className="faq-image-wrapper">
              <img 
                src="assets/images/thumbs/faq.jpg" 
                alt="Farming hands holding healthy organic soil context" 
                className="faq-featured-img"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Faq;