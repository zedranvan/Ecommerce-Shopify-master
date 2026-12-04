import React from "react";

/**
 * Premium Designer EShop Logo
 * Features a modern geometric icon and sophisticated typography
 */
const Logo = ({ className = "", style = {}, width, height }) => {
  const w = width || 220;
  const h = height || 55;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 55"
      width={w}
      height={h}
      className={className}
      style={style}
    >
      <defs>
        {/* Deep, premium indigo gradient */}
        <linearGradient id="premiumGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4338ca" />
          <stop offset="50%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#3730a3" />
        </linearGradient>

        {/* Soft shadow for depth */}
        <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" />
          <feOffset dx="0" dy="2" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.25" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Shine overlay */}
        <linearGradient id="shineText" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* Icon: Abstract 'E' + Bag Mark */}
      <g filter="url(#logoShadow)">
        <path
          d="M8 12C8 8.68629 10.6863 6 14 6H38C41.3137 6 44 8.68629 44 12V38C44 41.3137 41.3137 44 38 44H14C10.6863 44 8 41.3137 8 38V12Z"
          fill="url(#premiumGrad)"
        />

        {/* Inner Z-Lines */}
        <path
          d="M20 23H32L20 35H32"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.9"
        />
      </g>

      {/* Brand Name Typography */}
      <text
        x="56"
        y="35"
        fill="#111827"
        fontFamily="'Poppins', sans-serif"
        fontSize="34"
        fontWeight="900"
        letterSpacing="-1.8"
      >
        Zed<tspan fill="#4338ca">Shop</tspan>
      </text>

      {/* Dynamic Accent Dot (Green for success/trust) */}
      <circle cx="205" cy="28" r="4.5" fill="#10b981" />
    </svg>
  );
};

export default Logo;
