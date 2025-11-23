import React from 'react';
import { Leaf, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import "./Featured.scss";

const Featured = () => {
  const { currentUser } = useAuth();
  return (
    <div className='featured'>
      <div className='featured-overlay'></div>
      <div className='container'>
        <div className='featured-content'>
          <div className='featured-badge'>
            <Leaf size={20} />
            <span>Trusted Plant Care Network</span>
          </div>
          <h1>
            <span className='highlight'>plant-ify.</span>
          </h1>
          <p className='featured-subtitle'>
            Caring for Your Plants While You're Away!
          </p>
          <p className='featured-description'>
            Connect with trusted plant sitters in your community. Travel worry-free 
            knowing your green friends are in caring hands.
          </p>
          <div className='featured-buttons'>
            <Link
              to={currentUser ? '/plantSitterListing' : '/signup'}
              className='btn-primary'
            >
              <span>Get Started</span>
              <ArrowRight size={20} />
            </Link>
            <a href='#how-it-works' className='btn-secondary'>
              <span>Learn More</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Featured;