
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const ShopIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c.51 0 .962-.343 1.087-.835l1.823-6.836A1.125 1.125 0 0 0 18.016 5H4.267M7.5 14.25S7.77 12 8.25 12h7.5c.48 0 .75.75.75 1.5S15.75 14.25 15.25 14.25H7.5Z" />
    </svg>
);

export default ShopIcon;