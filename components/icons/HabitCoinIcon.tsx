
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const HabitCoinIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx="12" cy="12" r="9" fill="#FFD700" stroke="#DAA520" strokeWidth="1.5"/>
    <path d="M9 8V16M15 8V16M9 12H15" stroke="#A0522D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default HabitCoinIcon;