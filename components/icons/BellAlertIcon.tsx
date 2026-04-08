// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';

const BellAlertIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12 18a.75.75 0 01-.75-.75V15.75a.75.75 0 011.5 0v1.5a.75.75 0 01-.75.75zM12 6a.75.75 0 00-.75.75v5.25a.75.75 0 001.5 0V6.75A.75.75 0 0012 6z" clipRule="evenodd" />
  </svg>
);

export default BellAlertIcon;
