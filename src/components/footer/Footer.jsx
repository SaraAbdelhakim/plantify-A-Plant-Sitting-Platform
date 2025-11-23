import React from 'react';
import { Leaf, Home, Info, HelpCircle, Mail, Facebook, Instagram } from 'lucide-react';
import "./Footer.scss";

const Footer = () => {
  return (
    <div className='footer'>
      <div className="footer-container">
        {/* Logo and Description */}
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="logo-icon">
              <Leaf size={32} />
            </div>
            <h1>plant-ify</h1>
          </div>
          <p>Your trusted platform to connect plant lovers with reliable plant sitters.</p>
        </div>

        {/* Navigation Links */}
        <div className="footer-links">
          <h3>Quick Links</h3>
          <ul>
            <li>
              <a href="/">
                <Home size={16} />
                <span>Home</span>
              </a>
            </li>
            <li>
              <a href="/about">
                <Info size={16} />
                <span>About Us</span>
              </a>
            </li>
            <li>
              <a href="/#how-it-works">
                <HelpCircle size={16} />
                <span>How It Works</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="footer-social">
          <h3>Follow Us</h3>
          <div className="social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link facebook">
              <Facebook size={20} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link instagram">
              <Instagram size={20} />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <div className="footer-divider"></div>
        <p>&copy; {new Date().getFullYear()} plant-ify. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Footer;