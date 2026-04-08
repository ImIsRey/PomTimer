
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const FigmaIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 384" fill="currentColor" {...props}>
        <path d="M128 0h128v128h-128z" fill="#0acf83"></path>
        <path d="M0 256h128v128h-128z" fill="#a259ff"></path>
        <path d="M0 128h128v128h-128z" fill="#f24e1e"></path>
        <path d="M128 128h128v128h-128z" fill="#ff7262"></path>
        <path d="M128 256a128 128 0 110-256 128 128 0 010 256z" fill="#1abcfe"></path>
    </svg>
);

export default FigmaIcon;