
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path
      d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
      fill="#EF4444"
    />
    <path
      d="M12 4C11.4477 4 11 4.44772 11 5V6C11 6.55228 11.4477 7 12 7C12.5523 7 13 6.55228 13 6V5C13 4.44772 12.5523 4 12 4Z"
      fill="#22C55E"
    />
    <path
      d="M14.5 5C14.2239 5 14 5.22386 14 5.5V6.5C14 6.77614 14.2239 7 14.5 7C14.7761 7 15 6.77614 15 6.5V5.5C15 5.22386 14.7761 5 14.5 5Z"
      transform="rotate(45 14.5 5)"
      fill="#22C55E"
    />
    <path
      d="M9.5 5C9.22386 5 9 5.22386 9 5.5V6.5C9 6.77614 9.22386 7 9.5 7C9.77614 7 10 6.77614 10 6.5V5.5C10 5.22386 9.77614 5 9.5 5Z"
      transform="rotate(-45 9.5 5)"
      fill="#22C55E"
    />
  </svg>
);

export default LogoIcon;