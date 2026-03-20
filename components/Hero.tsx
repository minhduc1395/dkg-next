"use client";
import React, { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface BubbleContent {
  id: string;
  label: string;
  description: string;
  details: string;
  color: { r: number, g: number, b: number };
  baseHue: number;
}

const BUBBLES_DATA: BubbleContent[] = [
  { 
    id: 'marketing', 
    label: 'MARKETING\n&\nBRANDING', 
    description: 'Strategic Brand Elevation',
    details: 'Comprehensive strategic planning and execution to elevate brand presence.',
    color: { r: 255, g: 100, b: 120 },
    baseHue: 340 
  },
  { 
    id: 'media', 
    label: 'PR & MEDIA', 
    description: 'Visual Standard Definition',
    details: 'State-of-the-art production capabilities for video, audio, and digital content.',
    color: { r: 100, g: 180, b: 255 },
    baseHue: 210 
  },
  { 
    id: 'venue', 
    label: 'PRODUCTION\n&\nVENUE', 
    description: 'World-Class Locations',
    details: 'Exclusive access to world-class locations and stadium tours.',
    color: { r: 100, g: 230, b: 180 },
    baseHue: 160 
  },
  { 
    id: 'commerce', 
    label: 'COMMERCE\n&\nMERCHANDISE', 
    description: 'Fandom to Fashion',
    details: 'End-to-end e-commerce solutions and premium merchandise design.',
    color: { r: 255, g: 200, b: 100 },
    baseHue: 45 
  },
];

class Point3D {
  x: number;
  y: number;
  z: number;
  theta: number;
  phi: number;
  targetR: number;
  radiusMultiplier: number;
  vTheta: number;
  vPhi: number;
  size: number;
  isStray: boolean; 
  alpha: number;
  isDying: boolean;
  fadeSpeed: number;

  constructor(baseRadius: number) {
    this.theta = Math.random() * 2 * Math.PI;
    this.phi = Math.acos(2 * Math.random() - 1);
    this.isStray = Math.random() > 0.8;
    this.radiusMultiplier = this.isStray ? (1.1 + Math.random() * 0.4) : (0.9 + Math.random() * 0.1);
    this.targetR = baseRadius * this.radiusMultiplier;
    this.x = 0; this.y = 0; this.z = 0;
    this.updateCartesian();
    this.size = Math.random() * 1.5 + 0.5;
    this.vTheta = (Math.random() - 0.5) * 0.025; 
    this.vPhi = (Math.random() - 0.5) * 0.025;
    this.alpha = Math.random() * 0.5 + 0.5;
    this.isDying = Math.random() > 0.8;
    this.fadeSpeed = 0.01 + Math.random() * 0.02;
  }

  updateBaseRadius(newBaseRadius: number) {
      this.targetR = newBaseRadius * this.radiusMultiplier;
  }

  updateCartesian() {
    this.x = this.targetR * Math.sin(this.phi) * Math.cos(this.theta);
    this.y = this.targetR * Math.sin(this.phi) * Math.sin(this.theta);
    this.z = this.targetR * Math.cos(this.phi);
  }

  update(rotationSpeedX: number, rotationSpeedY: number) {
    this.theta += this.vTheta;
    this.phi += this.vPhi;
    this.theta += rotationSpeedY * 5; 
    this.phi += rotationSpeedX * 5;
    this.updateCartesian();

    if (this.isDying) {
      this.alpha -= this.fadeSpeed;
      if (this.alpha <= 0) this.respawn();
    } else {
      if (this.alpha < 1) this.alpha += this.fadeSpeed;
      if (Math.random() < 0.005) this.isDying = true;
    }
  }

  respawn() {
    this.theta = Math.random() * 2 * Math.PI;
    this.phi = Math.acos(2 * Math.random() - 1);
    this.isStray = Math.random() > 0.8;
    this.isDying = false; 
    this.alpha = 0;
    this.vTheta = (Math.random() - 0.5) * 0.025;
    this.vPhi = (Math.random() - 0.5) * 0.025;
  }

  rotate(angleX: number, angleY: number) {
     let dy = this.y * Math.cos(angleX) - this.z * Math.sin(angleX);
     let dz = this.y * Math.sin(angleX) + this.z * Math.cos(angleX);
     this.y = dy; this.z = dz;
     let dx = this.x * Math.cos(angleY) - this.z * Math.sin(angleY);
     dz = this.x * Math.sin(angleY) + this.z * Math.cos(angleY);
     this.x = dx; this.z = dz;
  }
}

class ParticleSphere {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  baseRadius: number;
  color: { r: number, g: number, b: number };
  baseHue: number;
  points: Point3D[];
  rotationSpeedX: number;
  rotationSpeedY: number;
  time: number;
  hoverIntensity: number; 
  
  // Animation properties
  entryProgress: number;
  entryDelay: number;
  entryTimer: number;

  constructor(id: string, label: string, x: number, y: number, radius: number, color: { r: number, g: number, b: number }, baseHue: number, delayFrames: number) {
    this.id = id;
    this.label = label;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.baseRadius = radius;
    this.color = color;
    this.baseHue = baseHue;
    this.points = [];
    this.time = Math.random() * 100;
    this.hoverIntensity = 0;
    this.rotationSpeedX = (Math.random() - 0.5) * 0.002; 
    this.rotationSpeedY = (Math.random() - 0.5) * 0.002;
    
    // Animation Init
    this.entryProgress = 0;
    this.entryTimer = 0;
    this.entryDelay = delayFrames; // Frames to wait before starting

    // Reduce particle count on mobile for a clearer, airier look
    const isMobile = window.innerWidth < 1024;
    // Reduced by 20% from 600 -> 480
    const particleCount = isMobile ? 480 : 1400; 
    
    for (let i = 0; i < particleCount; i++) {
      this.points.push(new Point3D(radius));
    }
  }

  updateBaseRadius(newRadius: number) {
      this.baseRadius = newRadius;
      this.points.forEach(p => p.updateBaseRadius(newRadius));
  }
  
  setPosition(x: number, y: number) {
      this.x = x;
      this.y = y;
  }

  update(isHovered: boolean, mouseX: number, mouseY: number) {
    this.time += 0.008; 

    // Entry Animation Logic
    if (this.entryTimer < this.entryDelay) {
        this.entryTimer++;
    } else {
        if (this.entryProgress < 1) {
            // Slower animation: increment by ~0.008 (approx 120 frames or 2s)
            this.entryProgress += 0.008; 
            if (this.entryProgress > 1) this.entryProgress = 1;
        }
    }

    // Hover Expansion
    const distToMouse = Math.hypot(this.x - mouseX, this.y - mouseY);
    const detectionRadius = this.baseRadius * 1.5;
    let targetIntensity = 0;
    
    if (isHovered) {
        targetIntensity = 1;
    } else if (distToMouse < detectionRadius) {
        targetIntensity = 1 - (distToMouse / detectionRadius);
    }
    
    this.hoverIntensity += (targetIntensity - this.hoverIntensity) * 0.05; 
    // Increased expansion factor from 0.2 to 0.25 (25% increase)
    const targetR = this.baseRadius * (1 + this.hoverIntensity * 0.25); 
    this.radius += (targetR - this.radius) * 0.05;

    // Point Rotation
    this.points.forEach(p => {
        p.update(this.rotationSpeedX, this.rotationSpeedY);
        p.rotate(this.rotationSpeedX, this.rotationSpeedY);
    });
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Use a simpler ease-out for alpha, back for scale
    const visualScale = this.entryProgress < 1 ? (1 - Math.pow(1 - this.entryProgress, 3)) : 1;
    const visualAlpha = this.entryProgress;

    if (visualAlpha <= 0.01) return;

    const perspective = 600; 
    
    this.points.forEach(point => {
      // Cosmic Morphing
      const noiseAmplitude = 5 + (this.hoverIntensity * 10);
      const distortion = 
        Math.sin(point.theta * 5 + this.time * 2) * 
        Math.cos(point.phi * 5 + this.time * 1.5) * noiseAmplitude;
      
      const currentR = this.radius + (point.isStray ? 0 : distortion);
      const scaleRatio = currentR / this.baseRadius;
      
      // Projection with visualScale animation
      const zScale = perspective / (perspective + point.z * scaleRatio + 600);
      
      // Apply scale animation to position relative to center
      const screenX = this.x + (point.x * scaleRatio * zScale * visualScale);
      const screenY = this.y + (point.y * scaleRatio * zScale * visualScale);
      
      const size = Math.max(0.1, point.size * zScale * (point.isStray ? 0.8 : 1.0) * visualScale);

      // Color Logic
      const hueShift = (Math.sin(point.theta) * 20); 
      const h = (this.baseHue + hueShift) % 360;
      const s = this.hoverIntensity * 70;
      let l = point.isStray ? 90 : (95 - (this.hoverIntensity * 35));

      let a = point.alpha * (point.isStray ? 0.4 : 0.6);
      a *= (point.z * scaleRatio + this.radius) / (2.5 * this.radius) + 0.2;
      
      const twinkle = Math.sin(this.time * 3 + point.theta * 10);
      if (twinkle > 0.5) { l += 5; a += 0.2; }
      
      // Apply Entry Animation Alpha
      a *= visualAlpha;
      a = Math.max(0, Math.min(1, a));

      if (a > 0.01) {
          ctx.beginPath();
          ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${h}, ${s}%, ${l}%, ${a})`;
          ctx.fill();
      }
    });

    // Label Rendering
    const isMobile = ctx.canvas.width < 768;
    const baseFontSize = isMobile ? 11 : 15;
    const fontSize = (baseFontSize + (this.hoverIntensity * 6)) * visualScale;
    
    ctx.font = `900 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = `hsla(${this.baseHue}, 70%, 50%, ${this.hoverIntensity * visualAlpha})`;
    ctx.shadowBlur = this.hoverIntensity * 40;
    ctx.fillStyle = `hsla(${this.baseHue}, ${this.hoverIntensity * 20}%, 95%, ${visualAlpha})`;

    const maxWidth = this.radius * 2 * 0.85 * visualScale; 
    const rawLines = this.label.toUpperCase().split('\n');
    const lines: string[] = [];

    // Re-measure mainly to ensure we don't break loop, though logic holds
    rawLines.forEach(rawLine => {
        const words = rawLine.split(' ');
        let currentLine = words[0];
        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = ctx.measureText(currentLine + " " + word).width;
            if (width < maxWidth) {
                currentLine += " " + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);
    });

    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = this.y - (totalHeight / 2) + (lineHeight / 2);

    lines.forEach((line, index) => {
        ctx.fillText(line, this.x, startY + (index * lineHeight));
    });
    ctx.shadowBlur = 0;
  }

  contains(mx: number, my: number): boolean {
    // Basic hit detection ignores entry animation state for better UX (can hover while appearing)
    const dx = this.x - mx;
    const dy = this.y - my;
    return Math.sqrt(dx*dx + dy*dy) < this.radius * 0.9;
  }
}

const Hero: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null); // Ref for resizing
  const spheresRef = useRef<ParticleSphere[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const requestRef = useRef<number>(0);
  const lastHoveredIdRef = useRef<string | null>(null);
  
  const router = useRouter();
  const pathname = usePathname();
  const [scrollY, setScrollY] = useState(0);

  // Set Document Title
  useEffect(() => {
    document.title = "DKG | The Gate way to Vietnam";
    
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const calculateRadiusForLabel = (label: string, w: number, h: number) => {
        // Use 1024 to catch most tablets in this logic for the 2x2 layout
        const isSmallScreen = w < 1024;
        
        let deviceRadius;
        if (isSmallScreen) {
            // For 2x2 grid on mobile/tablet
            deviceRadius = w * 0.238; 
        } else {
            // Desktop horizontal row - Reduced multiplier from 0.207 to 0.18 to prevent overlap
            deviceRadius = Math.min(w, h) * 0.18;
        }

        const measureFontSize = isSmallScreen ? 11 : 16;
        ctx.font = `900 ${measureFontSize}px Inter, sans-serif`; 
        const lines = label.toUpperCase().split('\n');
        let maxLineWidth = 0;
        lines.forEach(line => {
            const width = ctx.measureText(line).width;
            if (width > maxLineWidth) maxLineWidth = width;
        });
        const textRequiredRadius = (maxLineWidth / 0.85) / 2;
        return Math.max(deviceRadius, textRequiredRadius);
    };

    const initOrResizeCanvas = () => {
      const container = sectionRef.current;
      if (!container) return;

      const w = container.clientWidth;
      const h = container.clientHeight;

      // Only proceed if dimensions are valid. Fixes the "missing bubbles on tab switch" issue.
      if (w === 0 || h === 0) return;

      canvas.width = w;
      canvas.height = h;
      
      const isSmallScreen = w < 1024;
      const totalSpheres = BUBBLES_DATA.length;

      // Initialize if empty
      if (spheresRef.current.length === 0) {
          spheresRef.current = BUBBLES_DATA.map((data, index) => {
            const baseRadius = calculateRadiusForLabel(data.label, w, h);
            const delayFrames = 60 + (index * 15);
            return new ParticleSphere(data.id, data.label, 0, 0, baseRadius, data.color, data.baseHue, delayFrames);
          });
      }

      spheresRef.current.forEach((sphere, index) => {
          const newRadius = calculateRadiusForLabel(sphere.label, w, h);
          sphere.updateBaseRadius(newRadius);
          
          // Positioning Logic
          if (isSmallScreen) {
                // 2x2 Grid Layout for Mobile & Tablet
                const col = index % 2;
                const row = Math.floor(index / 2);
                
                // Center columns at 25% and 75% width
                const x = w * (col === 0 ? 0.25 : 0.75);
                
                // Start Y around 65% height (adjusted for new layout)
                // Adjust vertical positions for mobile to give more room at the bottom
                const startY = h * 0.58;
                const spacingY = h * 0.22;
                const y = startY + (row * spacingY);
                
                sphere.setPosition(x, y);
          } else {
                // Horizontal Row on Desktop
                const spacingX = w / (totalSpheres + 1);
                const x = spacingX * (index + 1);
                // Vertical alignment - Adjusted to 70% for better centering
                const y = h * 0.70;
                sphere.setPosition(x, y);
          }
      });
    };
    
    // Use ResizeObserver to reliably detect when the parent container has size
    const resizeObserver = new ResizeObserver(() => {
        initOrResizeCanvas();
    });

    if (sectionRef.current) {
        resizeObserver.observe(sectionRef.current);
    }

    // Call once immediately in case size is already available
    initOrResizeCanvas();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mouseX = mouseRef.current.x;
      const mouseY = mouseRef.current.y;

      let hoveredSphere: ParticleSphere | null = null;
      if (lastHoveredIdRef.current) {
        const locked = spheresRef.current.find(s => s.id === lastHoveredIdRef.current);
        if (locked && locked.contains(mouseX, mouseY)) {
            hoveredSphere = locked;
        } else {
            lastHoveredIdRef.current = null;
        }
      }

      if (!hoveredSphere) {
          for (let i = spheresRef.current.length - 1; i >= 0; i--) {
            if (spheresRef.current[i].contains(mouseX, mouseY)) {
              hoveredSphere = spheresRef.current[i];
              lastHoveredIdRef.current = hoveredSphere.id;
              break;
            }
          }
      }
      
      spheresRef.current.forEach((sphere) => {
        const isHovered = hoveredSphere?.id === sphere.id;
        // Update without physics logic
        sphere.update(isHovered, mouseX, mouseY);
        
        if (hoveredSphere && !isHovered) ctx.globalAlpha = 0.4; 
        sphere.draw(ctx);
        ctx.globalAlpha = 1.0;
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    
    let clickedSphere: ParticleSphere | undefined;
    if (lastHoveredIdRef.current) {
        const locked = spheresRef.current.find(s => s.id === lastHoveredIdRef.current);
        if (locked && locked.contains(mx, my)) clickedSphere = locked;
    }
    if (!clickedSphere) {
        for (let i = spheresRef.current.length - 1; i >= 0; i--) {
            const sphere = spheresRef.current[i];
            if (sphere.contains(mx, my)) {
                clickedSphere = sphere;
                break;
            }
        }
    }

    if (clickedSphere) {
         const data = BUBBLES_DATA.find(b => b.id === clickedSphere!.id);
         if (data) {
             let targetHash = '';
             
             switch (data.id) {
                case 'marketing':
                    targetHash = 'marketing';
                    break;
                case 'media':
                    targetHash = 'pr-media';
                    break;
                case 'venue':
                    targetHash = 'venue-production';
                    break;
                case 'commerce':
                    targetHash = 'commerce';
                    break;
                default:
                    break;
             }

             if (targetHash) {
                 router.push(`/business#${targetHash}`);
             }
         }
    }
  };

  return (
    <section ref={sectionRef} className="relative w-full min-h-screen mt-0 overflow-hidden">
      {/* Background Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* World Map Background Image */}
        <div 
          className="absolute -inset-x-[5%] -inset-y-[10%] bg-[length:100%_auto] bg-[center_60%] md:bg-cover md:bg-center bg-no-repeat blur-[3px] opacity-60 grayscale brightness-[0.4] will-change-transform"
          style={{ 
            backgroundImage: "url('https://i.postimg.cc/mDJT4v9r/IMG-8106.jpg')",
            transform: `translateY(${scrollY * 0.2}px)`
          }}
        />
        {/* Dark Overlays for depth and focus */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_90%)] opacity-60"></div>
      </div>

      {/* 
         Text Container: Added key={location.pathname} 
         This forces React to unmount and remount this block when the URL changes (e.g., F5 or tab switch),
         which reliably restarts the CSS animations.
      */}
      <div 
        key={pathname}
        className="absolute top-[10vh] md:top-[15vh] left-0 w-full flex flex-col items-center justify-center z-10 pointer-events-none px-4"
      >

        {/* DKG Logo - Animated Image - Reduced Size */}
        <img 
            src="https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png" 
            alt="DKG Entertainment Logo" 
            loading="lazy"
            className="h-32 md:h-40 lg:h-48 w-auto mb-6 invert brightness-0 animate-[fadeInUp_1s_ease-out_forwards]" 
        />

        {/* Gateway Text - Animated with delay - Changed h2 to h1 for SEO */}
        <h1 className="text-2xl md:text-4xl lg:text-5xl font-medium text-white tracking-tight mb-2 md:mb-4 text-center animate-[fadeInUp_1s_ease-out_0.3s_forwards] opacity-0">
            The gateway to Vietnam
        </h1>

        {/* Subtext - Animated with longer delay */}
        <p className="text-sm md:text-lg text-zinc-400 leading-relaxed font-normal max-w-lg mx-auto text-center animate-[fadeInUp_1s_ease-out_0.6s_forwards] opacity-0">
             Providing a competitive edge through industry leading insights and creative solution for businesses.
        </p>
      </div>

      <div className="absolute inset-0 z-20">
          <canvas 
            ref={canvasRef}
            className="w-full h-full cursor-pointer"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => { mouseRef.current = { x: -1000, y: -1000 }; }}
            onClick={handleClick}
          />
      </div>

      <div className="absolute bottom-[2vh] left-1/2 -translate-x-1/2 md:left-auto md:right-10 md:translate-x-0 md:bottom-[7vh] z-30 flex items-center space-x-1.5 md:space-x-4 bg-black/40 backdrop-blur-md px-2.5 py-1.5 md:px-6 md:py-3 rounded-full border border-white/10 pointer-events-auto">

        <span className="text-[8px] md:text-sm font-bold text-gray-200 uppercase tracking-wider mr-1 md:mr-2 whitespace-nowrap">Follow Us On</span>
        {/* YouTube */}
        <a href="https://www.youtube.com/channel/UC2rEdT6Ur-KvvbBgk68TKBg" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="bg-white p-1 rounded-full hover:scale-110 transition-transform w-7 h-7 md:w-10 md:h-10 flex items-center justify-center overflow-hidden">
            <img src="https://i.postimg.cc/GBnYGpRT/Youtube-logo.png" alt="YouTube" loading="lazy" className="w-full h-full object-contain" />
        </a>
        {/* Facebook */}
        <a href="https://www.facebook.com/CapitalTheatreVN" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="bg-white p-0 rounded-full hover:scale-110 transition-transform w-7 h-7 md:w-10 md:h-10 flex items-center justify-center overflow-hidden">
            <img src="https://i.postimg.cc/xkVHMdQb/Facebook-f-logo-(2019)-svg.webp" alt="Facebook" loading="lazy" className="w-full h-full object-cover" />
        </a>
        {/* Instagram */}
        <a href="https://www.instagram.com/capital.theatre/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="bg-white p-0.5 rounded-full hover:scale-110 transition-transform w-7 h-7 md:w-10 md:h-10 flex items-center justify-center overflow-hidden">
            <img src="https://i.postimg.cc/CzwQHFhy/insta.png" alt="Instagram" loading="lazy" className="w-full h-full object-contain" />
        </a>
        {/* TikTok */}
        <a href="#" aria-label="TikTok" className="bg-white p-0 rounded-full hover:scale-110 transition-transform w-7 h-7 md:w-10 md:h-10 flex items-center justify-center overflow-hidden">
            <img src="https://i.postimg.cc/y3DWwqB6/tik-tok-logo-resources1-16a0854a7b8-medium.jpg" alt="TikTok" loading="lazy" className="w-full h-full object-cover" />
        </a>
      </div>
    </section>
  );
};

export default Hero;
