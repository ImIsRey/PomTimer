
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const GoogleDriveIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" {...props}>
        <path d="M99 191.15L31.85 79.9l32.53-56.34H224l-32.53 56.34L159 191.15z" fill="#3777e3"></path>
        <path d="M109.83 36.31l-32.53 56.34L44.77 36.31H109.83z" fill="#3777e3"></path>
        <path d="M241.8 72.07L174.65 183.32l-32.53-56.34L174.65 15.75l67.15 56.32z" fill="#ffcf63"></path>
        <path d="M99 191.15l-32.53-56.34-34.62 60.12h134.29l32.53-56.34L159 191.15z" fill="#1aa260"></path>
    </svg>
);

export default GoogleDriveIcon;