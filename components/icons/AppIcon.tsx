import React from 'react';

const AppIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
  >
    <path
      d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z"
      className="fill-indigo-200 dark:fill-indigo-900/50"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 2V8H20"
      className="fill-transparent"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 11L12.75 12.5L14.5 13.25L12.75 14L12 15.5L11.25 14L9.5 13.25L11.25 12.5L12 11Z"
      className="fill-current"
    />
    <path
      d="M9 10L9.25 10.5L9.5 10.75L9.25 11L9 11.5L8.75 11L8.5 10.75L8.75 10.5L9 10Z"
      className="fill-current"
    />
     <path
      d="M15 15L15.25 15.5L15.5 15.75L15.25 16L15 16.5L14.75 16L14.5 15.75L14.75 15.5L15 15Z"
      className="fill-current"
    />
  </svg>
);

export default AppIcon;