// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const PixelPowerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.5m3-1.5v-1.5m3 1.5v1.5m-9-1.5h6l-3-3-3 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v6.75h6V4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z" />
    </svg>
);

export default PixelPowerIcon;
