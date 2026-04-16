import { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 64 64"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
        >
            <defs>
                <linearGradient id="bowlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4A24C" />
                    <stop offset="100%" stopColor="#8B4A1B" />
                </linearGradient>
                <linearGradient id="riceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF6E0" />
                    <stop offset="100%" stopColor="#F2D69A" />
                </linearGradient>
            </defs>
            {/* steam */}
            <path d="M22 12c2-3 0-5 2-8M32 10c2-3 0-5 2-8M42 12c2-3 0-5 2-8" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
            {/* rice mound */}
            <ellipse cx="32" cy="28" rx="22" ry="8" fill="url(#riceGrad)" />
            <circle cx="22" cy="25" r="1.5" fill="#C8302B" />
            <circle cx="30" cy="23" r="1.5" fill="#1F7A3A" />
            <circle cx="40" cy="26" r="1.5" fill="#C8302B" />
            <circle cx="36" cy="27" r="1" fill="#E8A93A" />
            {/* bowl */}
            <path d="M6 30 Q 32 60 58 30 Z" fill="url(#bowlGrad)" />
            <path d="M6 30 H 58" stroke="#5B3010" strokeWidth="1.5" />
            {/* base ring */}
            <ellipse cx="32" cy="55" rx="14" ry="2.5" fill="#5B3010" opacity="0.35" />
        </svg>
    );
}
