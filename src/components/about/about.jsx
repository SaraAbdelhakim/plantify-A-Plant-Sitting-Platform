import React from 'react';
import { Leaf, Heart, Users, Shield, Target, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import './About.scss';

const About = () => {
  const { currentUser } = useAuth();
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-icon">
            <Leaf size={64} />
          </div>
          <h1>About plant-ify</h1>
          <p className="hero-subtitle">
            Connecting plant lovers with trusted sitters since 2024
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="container">
          <div className="mission-content">
            <div className="mission-text">
              <div className="section-badge">
                <Target size={20} />
                <span>Our Mission</span>
              </div>
              <h2>Growing a Community of Plant Lovers</h2>
              <p>
                At plant-ify, we believe that every plant deserves love and care, 
                even when you're away. Our mission is to build a trusted community 
                where plant owners can find reliable sitters who will care for their 
                plants as if they were their own.
              </p>
              <p>
                We're more than just a platform – we're a community of passionate 
                plant enthusiasts who understand that plants are family. Whether you're 
                going on vacation, a business trip, or just need a helping hand, 
                we're here to ensure your plants thrive.
              </p>
            </div>
            <div className="mission-image">
              <div className="image-placeholder">
                <Sparkles size={48} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="values-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Core Values</h2>
            <p>The principles that guide everything we do</p>
          </div>

          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon trust">
                <Shield size={32} />
              </div>
              <h3>Trust & Safety</h3>
              <p>
                We carefully vet all our plant sitters to ensure your plants 
                are in safe, caring hands. Your peace of mind is our priority.
              </p>
            </div>

            <div className="value-card">
              <div className="value-icon community">
                <Users size={32} />
              </div>
              <h3>Community First</h3>
              <p>
                We foster a supportive community where plant lovers help each 
                other grow. Together, we make the world a greener place.
              </p>
            </div>

            <div className="value-card">
              <div className="value-icon passion">
                <Heart size={32} />
              </div>
              <h3>Passion for Plants</h3>
              <p>
                Every member of our community shares a genuine love for plants. 
                We connect people who truly care about plant wellness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header">
            <h2>How plant-ify Works</h2>
            <p>Getting started is easy</p>
          </div>

          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Your Profile</h3>
                <p>
                  Sign up and tell us about your plants or your plant-sitting 
                  experience. It only takes a few minutes.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Connect with Sitters</h3>
                <p>
                  Browse trusted plant sitters in your area or post a request 
                  and send it to the sitter.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Enjoy Peace of Mind</h3>
                <p>
                  Travel worry-free knowing your plants are being cared for by 
                  someone who truly understands their needs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <div className="cta-icon">
              <Leaf size={48} />
            </div>
            <h2>Ready to Join Our Community?</h2>
            <p>
              Whether you need a sitter or want to help other plant parents, 
              plant-ify is here for you.
            </p>
            <div className="cta-buttons">
              <Link
              to={currentUser ? '/plantSitterListing' : '/signup'}
              className='btn-primary'
            >
                <span>Get Started</span>
            </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;