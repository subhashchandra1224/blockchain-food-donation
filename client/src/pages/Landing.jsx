import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page animate-fade">
      <div className="landing-bg-gradient"></div>
      <div className="container landing-container">
        <div className="landing-content">
          <div className="hero-text">
            <h1>Welcome to Food-chain</h1>
            <p>
              Connecting restaurants with NGOs to reduce food waste using blockchain technology.
            </p>
            <div className="landing-actions">
              <button 
                className="button-primary" 
                onClick={() => navigate('/login')}
              >
                Login
              </button>
              <button 
                className="button-secondary" 
                onClick={() => navigate('/login')}
              >
                Register
              </button>
            </div>
          </div>
          
          <div className="landing-illustration">
             <div className="illustration-card ui-card">
                <div className="mock-shop">
                   <div className="shop-roof"></div>
                   <div className="shop-window"></div>
                   <div className="shop-door"></div>
                </div>
                <div className="mock-car">
                   <div className="car-body"></div>
                   <div className="car-wheel w1"></div>
                   <div className="car-wheel w2"></div>
                </div>
                <div className="mock-trees">
                   <div className="m-tree t1"></div>
                   <div className="m-tree t2"></div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
