
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const DotIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <circle cx="12" cy="12" r="6" />
  </svg>
);

export default DotIcon;