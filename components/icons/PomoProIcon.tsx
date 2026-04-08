// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const PomoProIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.375c.623 0 1.18.423 1.34.99l.42 1.47a1.125 1.125 0 01-2.12 0l.42-1.47c.16-.567.717-.99 1.34-.99z" />
    </svg>
);

export default PomoProIcon;
