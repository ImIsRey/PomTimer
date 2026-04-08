// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const TimeBlockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h7.5a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25h-7.5a2.25 2.25 0 0 1-2.25-2.25v-7.5A2.25 2.25 0 0 1 8.25 6.75z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-3-3v6" />
  </svg>
);

export default TimeBlockIcon;
