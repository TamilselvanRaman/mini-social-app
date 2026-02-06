import React from 'react';
import './AnimatedBackground.css';

const AnimatedBackground = ({ variant = 'default', intensity = 'medium' }) => {
  return (
    <div className={`animated-bg animated-bg-${variant} animated-bg-${intensity}`}>
      <div className="gradient-layer gradient-layer-1"></div>
      <div className="gradient-layer gradient-layer-2"></div>
      <div className="gradient-layer gradient-layer-3"></div>
    </div>
  );
};

export default AnimatedBackground;
