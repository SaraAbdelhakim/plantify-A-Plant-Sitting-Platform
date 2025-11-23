import React from "react";
import { FileText, Search, Heart, Leaf } from "lucide-react";
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import "./HowItWorks.scss";

const steps = [
  {
    id: 1,
    image: "/img/snake-plant-beige-pot-by-wall.jpg",
    icon: FileText,
    title: "Create a Request",
    description: "Plant owners post requests for plant care with specific dates and plant details. Share your plant's unique needs and find the perfect match.",
  },
  {
    id: 2,
    image: "/img/still-life-with-indoor-plants.jpg",
    icon: Search,
    title: "Find a Sitter",
    description: "Sitters browse their booking requests and accept the ones that fit their schedule. Connect with experienced plant lovers in your area.",
  },
  {
    id: 3,
    image: "/img/elegant-plants-decoration-vase.jpg",
    icon: Heart,
    title: "Relax & Enjoy",
    description: "Owners relax while sitters take care of the plants with love and care. Travel worry-free knowing your plants are thriving.",
  },
];

const HowItWorks = () => {
  const { currentUser } = useAuth();
  return (
    <section id="how-it-works" className="how-it-works">
      <div className="how-it-works-header">
        <div className="header-badge">
          <Leaf size={20} />
          <span>Simple Process</span>
        </div>
        <h2>How plant-ify. Works</h2>
        <p>Get started in three easy steps</p>
      </div>

      <div className="steps-container">
        {steps.map((step, index) => {
          const IconComponent = step.icon;
          return (
            <div
              key={step.id}
              className={`step-card ${index % 2 !== 0 ? "reverse" : ""}`}
            >
              <div className="step-image">
                <img src={step.image} alt={step.title} />
                <div className="image-overlay">
                  <div className="step-number">{step.id}</div>
                </div>
              </div>

              <div className="step-content">
                <div className="step-icon">
                  <IconComponent size={32} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="how-it-works-cta">
        <p>Ready to get started?</p>
        <Link
              to={currentUser ? '/myProfile' : '/signup'}
              className='cta-button'
            >
              <span>Join plant-ify Today</span>
        </Link>
      </div>
    </section>
  );
};

export default HowItWorks;