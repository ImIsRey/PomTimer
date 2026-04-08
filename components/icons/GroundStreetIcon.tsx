import React from 'react';

const GroundStreetIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 7.5 12l3 3 7.5-9-3-3-6 6-3-3-3 3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m18.75 4.5 3 3-3 3" />
    </svg>
);

export default GroundStreetIcon;
