import React from 'react';

// To use your own SVG, replace the entire <svg>...</svg> block below with your SVG code.
// Make sure your SVG has a `viewBox` attribute and uses `width="100%"` and `height="100%"`
// to ensure it scales correctly as a background.
const SummerBackgroundIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 1440 320" 
        preserveAspectRatio="none"
        {...props}
    >
        <path 
            fill="#ffc25c" 
            fillOpacity="0.6" 
            d="M0,224L48,208C96,192,192,160,288,165.3C384,171,480,213,576,240C672,267,768,277,864,256C960,235,1056,181,1152,154.7C1248,128,1344,128,1392,128L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
        />
        <path 
            fill="#6bcaf4" 
            fillOpacity="0.7" 
            d="M0,160L48,176C96,192,192,224,288,218.7C384,213,480,171,576,144C672,117,768,107,864,128C960,149,1056,203,1152,208C1248,213,1344,171,1392,149.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
        />
    </svg>
);

export default SummerBackgroundIcon;