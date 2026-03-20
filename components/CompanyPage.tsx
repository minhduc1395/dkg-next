'use client';

import React, { useEffect } from 'react';
import { MapPin, Mail, Globe, Phone } from 'lucide-react';

const CompanyPage: React.FC = () => {
  // Set Document Title
  useEffect(() => {
    document.title = "DKG Company | The Gate way to Vietnam";
  }, []);

  return (
    <div className="pt-24 min-h-screen text-white relative">
      <h1 className="sr-only">Contact DKG Entertainment</h1>
      
      {/* Synchronized Background from Hero */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* World Map Background Image */}
        <div 
          className="absolute inset-0 bg-[length:100%_auto] md:bg-cover bg-center bg-no-repeat blur-[3px] opacity-30 grayscale brightness-[0.2]"
          style={{ backgroundImage: "url('https://i.postimg.cc/mDJT4v9r/IMG-8106.jpg')" }}
        />
        {/* Dark Overlays for depth and focus */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_90%)] opacity-60"></div>
      </div>

      <div className="relative z-10">
      
      {/* Location Section */}
      <div className="max-w-7xl mx-auto px-6 mb-16 mt-12">
        <h2 className="text-2xl font-bold uppercase mb-6">Location</h2>
        <div className="w-full h-[400px] bg-gray-800 rounded-lg overflow-hidden relative group border border-zinc-800">
            <iframe 
              src="https://maps.google.com/maps?q=222%20L%C3%BD%20Ch%C3%ADnh%20Th%E1%BA%AFng%2C%20Qu%E1%BA%ADn%203%2C%20Th%C3%A0nh%20ph%E1%BB%91%20H%E1%BB%93%20Ch%C3%AD%20Minh&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="DKG Location"
              className="w-full h-full filter grayscale invert-[0.85] contrast-125 hover:filter-none transition-all duration-700 ease-in-out"
            ></iframe>
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-white/5 backdrop-blur-sm py-16 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16">
            
            {/* Contact Form */}
            <div>
                <h2 className="text-2xl font-bold uppercase mb-8 border-b border-gray-700 pb-4 inline-block">Contact By Team</h2>
                <form className="space-y-6">
                    <div>
                        <input type="text" placeholder="Name*" className="w-full p-4 rounded bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#E11D48]" />
                    </div>
                    <div>
                        <input type="email" placeholder="Email*" className="w-full p-4 rounded bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#E11D48]" />
                    </div>
                    <div>
                        <textarea placeholder="Content" rows={6} className="w-full p-4 rounded bg-white text-black focus:outline-none resize-none focus:ring-2 focus:ring-[#E11D48]"></textarea>
                    </div>
                    <button className="w-full bg-[#E11D48] text-white font-bold py-4 rounded hover:bg-[#be123c] transition-colors uppercase tracking-wider">
                        Send
                    </button>
                </form>
            </div>

            {/* Contact Information */}
            <div>
                <h2 className="text-2xl font-bold uppercase mb-8 border-b border-gray-700 pb-4 inline-block">Contact Information</h2>
                <div className="space-y-6 text-gray-300">
                    <div className="flex items-start gap-4">
                        <MapPin className="text-[#E11D48] mt-1 shrink-0" size={20} />
                        <div>
                            <span className="font-bold text-white block mb-1">Address:</span>
                            <p>222 Lý Chính Thắng, Phường Nhiêu Lộc, Thành phố Hồ Chí Minh</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Mail className="text-[#E11D48] mt-1 shrink-0" size={20} />
                        <div>
                            <span className="font-bold text-white block mb-1">For Rental Inquiries:</span>
                            <a href="mailto:business@capitaltheatre.vn" className="hover:text-[#E11D48] transition-colors">business@capitaltheatre.vn</a>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Mail className="text-[#E11D48] mt-1 shrink-0" size={20} />
                        <div>
                            <span className="font-bold text-white block mb-1">For Business:</span>
                            <a href="mailto:ne8jaya@gmail.com" className="hover:text-[#E11D48] transition-colors">ne8jaya@gmail.com (Mr. YG Kim)</a>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Mail className="text-[#E11D48] mt-1 shrink-0" size={20} />
                        <div>
                            <span className="font-bold text-white block mb-1">For Customer Service:</span>
                            <a href="mailto:cs@capitaltheatre.vn" className="hover:text-[#E11D48] transition-colors">cs@capitaltheatre.vn</a>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Globe className="text-[#E11D48] mt-1 shrink-0" size={20} />
                        <div>
                            <span className="font-bold text-white block mb-1">Website:</span>
                            <a href="https://dkgoose.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#E11D48] transition-colors">dkgoose.com</a>
                        </div>
                    </div>

                    <div className="pt-8">
                        <div className="flex items-center gap-4 mb-2">
                             <div className="bg-white rounded-full p-1.5">
                                 <Phone className="text-[#E11D48]" size={20} />
                             </div>
                             <div>
                                 <span className="block text-sm text-gray-400">Hotline:</span>
                                 <span className="text-2xl font-bold text-white">(+84) 777 727 116</span>
                             </div>
                        </div>
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <span className="font-bold text-white">Follow Us On</span>
                        <div className="flex gap-2">
                            {/* YouTube */}
                            <a href="#" aria-label="YouTube" className="bg-white rounded-full w-[28px] h-[28px] hover:bg-gray-200 flex items-center justify-center overflow-hidden p-0.5">
                                <img src="https://i.postimg.cc/GBnYGpRT/Youtube-logo.png" alt="YouTube" className="w-full h-full object-contain" />
                            </a>
                            {/* Facebook */}
                            <a href="#" aria-label="Facebook" className="bg-white rounded-full w-[28px] h-[28px] hover:bg-gray-200 flex items-center justify-center overflow-hidden p-0">
                                <img src="https://i.postimg.cc/xkVHMdQb/Facebook-f-logo-(2019)-svg.webp" alt="Facebook" className="w-full h-full object-cover" />
                            </a>
                            {/* Instagram */}
                            <a href="#" aria-label="Instagram" className="bg-white rounded-full w-[28px] h-[28px] hover:bg-gray-200 flex items-center justify-center overflow-hidden p-0.5">
                                <img src="https://i.postimg.cc/CzwQHFhy/insta.png" alt="Instagram" className="w-full h-full object-contain" />
                            </a>
                            {/* Tiktok */}
                            <a href="#" aria-label="TikTok" className="bg-white rounded-full w-[28px] h-[28px] hover:bg-gray-200 flex items-center justify-center overflow-hidden p-0">
                                <img src="https://i.postimg.cc/y3DWwqB6/tik-tok-logo-resources1-16a0854a7b8-medium.jpg" alt="TikTok" className="w-full h-full object-cover" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default CompanyPage;