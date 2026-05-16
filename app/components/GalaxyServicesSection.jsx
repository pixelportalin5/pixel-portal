"use client";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

const planetsData = [
  { id: "p1", title: "Web Development", desc: "Build high-performance digital experiences.", color: "var(--cyan)", gradient: "radial-gradient(circle at 30% 30%, #00f3ff, #001a33)", orbit: 280, angle: 0, size: 70 },
  { id: "p2", title: "SEO Optimization", desc: "Boost rankings with data-driven search growth.", color: "var(--green)", gradient: "radial-gradient(circle at 30% 30%, #b9ff38, #1a3300)", orbit: 440, angle: 65, size: 85 },
  { id: "p3", title: "Social Media", desc: "Engage audiences with viral content strategies.", color: "#ff2a6d", gradient: "radial-gradient(circle at 30% 30%, #ff2a6d, #33001a)", orbit: 620, angle: 140, size: 65 },
  { id: "p4", title: "Paid Advertising", desc: "Maximize ROI with targeted ad campaigns.", color: "#ff7b00", gradient: "radial-gradient(circle at 30% 30%, #ff7b00, #331100)", orbit: 820, angle: 220, size: 95 },
  { id: "p5", title: "Brand Strategy", desc: "Define your voice and market positioning.", color: "#ffd700", gradient: "radial-gradient(circle at 30% 30%, #ffd700, #332a00)", orbit: 1040, angle: 310, size: 80 },
  { id: "p6", title: "Content Creation", desc: "Craft compelling narratives and visuals.", color: "#00ffa6", gradient: "radial-gradient(circle at 30% 30%, #00ffa6, #003322)", orbit: 1280, angle: 45, size: 75 },
  { id: "p7", title: "AI Automation", desc: "Streamline operations with smart AI workflows.", color: "#9d00ff", gradient: "radial-gradient(circle at 30% 30%, #9d00ff, #1a0033)", orbit: 1540, angle: 160, size: 100 },
  { id: "p8", title: "Analytics & Growth", desc: "Scale faster with clear, actionable insights.", color: "#0066ff", gradient: "radial-gradient(circle at 30% 30%, #0066ff, #000a33)", orbit: 1840, angle: 280, size: 115 },
];

export default function GalaxyServicesSection() {
  const containerRef = useRef(null);
  const systemRef = useRef(null);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Ambient rotation of the entire solar system
      gsap.to(".galaxy-system", {
        rotationZ: 360,
        duration: 200,
        repeat: -1,
        ease: "none"
      });

      // Counter-rotation so planets and their text stay upright relative to screen
      gsap.to(".planet-wrapper", {
        rotationZ: -360,
        duration: 200,
        repeat: -1,
        ease: "none"
      });

      // Parallax scroll animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=3500",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        }
      });

      // Deep space zoom in effect
      tl.fromTo(systemRef.current, 
        { scale: 0.2, rotationX: 70, y: 150 },
        { scale: 2.2, rotationX: 10, y: -100, ease: "power1.inOut" }
      );
      
      // Fade out at end to transition smoothly to next section
      tl.to(systemRef.current, { opacity: 0, duration: 0.15 }, "-=0.15");

      // Stars parallax
      gsap.to(".galaxy-stars", {
        y: -300,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="galaxy-section" id="services">
      <div className="galaxy-stars"></div>
      
      <div className="galaxy-overlay-text">
         <h2 className="galaxy-title">Digital Universe</h2>
         <p className="galaxy-subtitle">Explore our growth dimensions</p>
      </div>
      
      <div className="galaxy-viewport">
        <div ref={systemRef} className="galaxy-system">
           <div className="galaxy-core"></div>
           
           {planetsData.map((planet) => {
             const x = Math.cos(planet.angle * (Math.PI / 180)) * (planet.orbit / 2);
             const y = Math.sin(planet.angle * (Math.PI / 180)) * (planet.orbit / 2);

             return (
               <div key={planet.id} className="orbit-ring" style={{ width: planet.orbit, height: planet.orbit }}>
                 <div 
                   className={`planet-wrapper ${hoveredPlanet === planet.id ? 'is-hovered' : ''} ${hoveredPlanet && hoveredPlanet !== planet.id ? 'is-dimmed' : ''}`}
                   style={{ 
                     transform: `translate(${x}px, ${y}px)`,
                     width: planet.size,
                     height: planet.size
                   }}
                   onMouseEnter={() => setHoveredPlanet(planet.id)}
                   onMouseLeave={() => setHoveredPlanet(null)}
                 >
                   <div className="planet-sphere" style={{ background: planet.gradient, boxShadow: `0 0 40px ${planet.color}30, inset -15px -15px 25px rgba(0,0,0,0.9)` }}>
                      <div className="planet-atmosphere" style={{ boxShadow: `0 0 25px ${planet.color}` }}></div>
                   </div>
                   
                   <div className="planet-info">
                     <div className="planet-line" style={{ background: planet.color }}></div>
                     <div className="planet-info-card">
                        <h3 style={{ color: planet.color }}>{planet.title}</h3>
                        <p>{planet.desc}</p>
                        <button className="planet-btn" style={{ borderColor: planet.color, color: planet.color }}>Explore</button>
                     </div>
                   </div>
                 </div>
               </div>
             );
           })}
        </div>
      </div>
    </section>
  );
}
