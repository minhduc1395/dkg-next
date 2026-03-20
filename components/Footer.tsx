
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="relative bg-transparent text-white pb-10 overflow-hidden group">
      
      {/* Contained Separator Line - clear but not full width */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="border-t border-zinc-800 w-full"></div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-32">
        {/* Replaced H2 text with Logo Image - Reduced Size */}
        <img 
            src="https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png" 
            alt="DKG Entertainment Logo - Footer" 
            loading="lazy"
            className="h-16 md:h-20 w-auto mb-8 invert brightness-0" 
        />
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-6 mb-2 text-gray-400 text-sm">
             <span>Korean Office: Seoul</span>
             <span className="hidden md:block w-1 h-1 bg-gray-600 rounded-full"></span>
             <span>Vietnam Office: Ho Chi Minh city</span>
        </div>
        
        <p className="text-gray-400 text-sm mb-8">(+84) 777 727 116</p>
        
        <div className="flex space-x-4 mb-20">
            {/* YouTube */}
            <a href="#" aria-label="YouTube" className="bg-white p-2 rounded-full hover:opacity-80 transition-opacity w-10 h-10 flex items-center justify-center overflow-hidden">
                <img src="https://i.postimg.cc/GBnYGpRT/Youtube-logo.png" alt="YouTube" loading="lazy" className="w-full h-full object-contain" />
            </a>
            {/* Facebook */}
            <a href="#" aria-label="Facebook" className="bg-white p-0 rounded-full hover:opacity-80 transition-opacity w-10 h-10 flex items-center justify-center overflow-hidden">
                <img src="https://i.postimg.cc/xkVHMdQb/Facebook-f-logo-(2019)-svg.webp" alt="Facebook" loading="lazy" className="w-full h-full object-cover" />
            </a>
            {/* Instagram */}
            <a href="#" aria-label="Instagram" className="bg-white p-1 rounded-full hover:opacity-80 transition-opacity w-10 h-10 flex items-center justify-center overflow-hidden">
                <img src="https://i.postimg.cc/CzwQHFhy/insta.png" alt="Instagram" loading="lazy" className="w-full h-full object-contain" />
            </a>
            {/* TikTok */}
            <a href="#" aria-label="TikTok" className="bg-white p-0 rounded-full hover:opacity-80 transition-opacity w-10 h-10 flex items-center justify-center overflow-hidden">
                <img src="https://i.postimg.cc/y3DWwqB6/tik-tok-logo-resources1-16a0854a7b8-medium.jpg" alt="TikTok" loading="lazy" className="w-full h-full object-cover" />
            </a>
        </div>
      </div>

      {/* Watermark Background - Solid colors for uniform look, brightening on hover */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none select-none">
        <span className="text-[15rem] md:text-[25rem] font-black text-white/5 group-hover:text-white/10 transition-colors duration-700 ease-in-out">
            DKG
        </span>
      </div>

      {/* Copyright Bar */}
      <div className="bg-transparent w-full py-4 text-center text-xs text-gray-500 mt-10 absolute bottom-0 border-t border-white/5">
        Copyright 2025 © DKG. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
