
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const SlackIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122.88 122.88" fill="currentColor" {...props}>
        <path d="M25.7,82.32a12.9,12.9,0,1,1-12.9-12.9H25.7Z" fill="#e01e5a"></path>
        <path d="M40.57,82.32A12.9,12.9,0,1,1,53.46,70V82.32Z" fill="#e01e5a"></path>
        <path d="M40.57,25.7a12.9,12.9,0,1,1,12.9,12.9H40.57Z" fill="#36c5f0"></path>
        <path d="M40.57,40.57a12.9,12.9,0,1,1-12.9,12.9h12.9Z" fill="#36c5f0"></path>
        <path d="M97.18,40.57a12.9,12.9,0,1,1,12.9,12.9H97.18Z" fill="#2eb67d"></path>
        <path d="M82.32,40.57a12.9,12.9,0,1,1-12.9-12.9V40.57Z" fill="#2eb67d"></path>
        <path d="M82.32,97.18a12.9,12.9,0,1,1-12.9-12.9H82.32Z" fill="#ecb22e"></path>
        <path d="M82.32,82.32a12.9,12.9,0,1,1,12.9-12.9h-12.9Z" fill="#ecb22e"></path>
    </svg>
);

export default SlackIcon;