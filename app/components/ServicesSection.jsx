"use client";
import Link from "next/link";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { strategicServices } from "../data/siteData";

export default function ServicesSection() {
  const containerRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // We are removing initial opacity: 0 to guarantee visibility.
      // We will only use GSAP for ambient floating animations.
      
      const rows = gsap.utils.toArray(".planet-row");
      
      rows.forEach((row, i) => {
        const visual = row.querySelector(".planet-visual");
        const sphere = row.querySelector(".planet-sphere");
        
        // 1. Gentle Scroll Parallax (Additive, doesn't hide content)
        gsap.to(visual, {
          y: -50,
          ease: "none",
          scrollTrigger: {
            trigger: row,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });

        // 2. Ambient Continuous Animations (Floating + Rotating)
        gsap.to(sphere, {
          rotationZ: 360,
          duration: 30 + i * 5,
          repeat: -1,
          ease: "none"
        });

        gsap.to(visual, {
          y: "-=20",
          duration: 3 + Math.random(),
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut"
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const getPlanetStyle = (index) => {
    const planetsData = [
      { img: "/planets/mercury-removebg-preview.png", size: "65%", color: "var(--cyan)", shadow: "rgba(255, 255, 255, 0.08)", imgScale: 'scale(1.5)' },
      { img: "/planets/venus-removebg-preview.png", size: "100%", color: "var(--green)", shadow: "rgba(255, 200, 100, 0.12)", imgScale: 'scale(1)' },
      { img: "/planets/earth-removebg-preview.png", size: "85%", color: "#00aaff", shadow: "rgba(100, 200, 255, 0.12)", imgScale: 'scale(1)' },
      { img: "/planets/mars-removebg-preview.png", size: "75%", color: "#ff7b00", shadow: "rgba(255, 100, 50, 0.12)", imgScale: 'scale(1)' },
    ];
    return planetsData[index % planetsData.length];
  };

  return (
    <section 
      ref={containerRef} 
      className="join-section section-shell" 
      id="services" 
      aria-labelledby="join-title"
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        overflow: 'visible',
        display: 'block',
        opacity: 1
      }}
    >
      <div className="join-title" style={{ position: 'relative', zIndex: 11, opacity: 1 }}>
        <h2 id="join-title" data-kinetic-heading>
          <span>Growth</span>
          <span>Services</span>
        </h2>
        <em aria-hidden="true">Services</em>
      </div>

      <div className="planet-services-list" style={{ position: 'relative', zIndex: 12, opacity: 1 }}>
        {strategicServices.map((service, index) => {
          const style = getPlanetStyle(index);
          const isLeft = index % 2 === 0;

          return (
            <Link className={`planet-row ${isLeft ? "row-left" : "row-right"}`} href={`/services/${service.slug}`} key={service.id || service.title} style={{ opacity: 1, visibility: 'visible', transform: 'none' }}>
              
              <div className="planet-visual" style={{ opacity: 1, visibility: 'visible', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="planet-sphere" style={{ 
                  width: style.size,
                  height: style.size,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  filter: 'drop-shadow(0 0 30px rgba(255,255,255,0.06)) drop-shadow(0 0 60px rgba(255,255,255,0.04))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <img 
                    src={style.img} 
                    alt={`Planet for ${service.title}`} 
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transform: style.imgScale
                    }}
                  />
                </div>
              </div>

              <div className="planet-text" style={{ opacity: 1, visibility: 'visible' }}>
                <span className="planet-code" style={{ color: style.color }}>{service.code}</span>
                <h3>{service.title}</h3>
                <p>{service.short}</p>
              </div>

            </Link>
          );
        })}
      </div>
    </section>
  );
}
