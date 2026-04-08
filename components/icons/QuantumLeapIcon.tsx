// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const QuantumLeapIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l3-3m0 0l3 3m-3-3v12m4.5-9l3-3m0 0l3 3m-3-3v12m-9-3.75h15" />
    </svg>
);

export default QuantumLeapIcon;
