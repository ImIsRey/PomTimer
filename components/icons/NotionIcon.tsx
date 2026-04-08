
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const NotionIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" {...props}>
        <path d="M208.2,16.5H48.3c-7.3,0-13,5.7-13,13V227c0,5.7,4.3,10.5,10,12a12,12,0,0,0,3,.5,13.1,13.1,0,0,0,10.1-4.3L89.6,194h33.1c4.3,0,8.3,2.3,10.7,5.7l31.5,45.9c3,4.3,8.3,6.7,13.7,6.7,1.3,0,2.7-.2,4-.7,6-2,10-7.3,10-13.7V29.5C221.2,22.2,215.5,16.5,208.2,16.5Z M93,165.2H63.3V45.8H93Zm99.2,0h-29V45.8h29Z" strokeWidth="0"></path>
    </svg>
);

export default NotionIcon;