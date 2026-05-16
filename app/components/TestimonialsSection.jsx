"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { testimonials } from "../data/siteData";

export default function TestimonialsSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    if (currentIndex < testimonials.length - 1) {
      setCurrentIndex(c => c + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
    }
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let ctx = gsap.context(() => {
      let mm = gsap.matchMedia();

      // Desktop: Horizontal Scroll
      mm.add("(min-width: 768px)", () => {
        const track = trackRef.current;
        const section = sectionRef.current;
        
        // Ensure track is ready
        if (!track || !section) return;

        // Subtle fade-in + upward motion for cards
        gsap.fromTo(
          ".story-card",
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
            }
          }
        );

        return () => {
        };
      });

      // Mobile: Stacked cards
      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          ".story-card",
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
            }
          }
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="partner-scroll overflow-hidden relative" 
      id="work" 
      aria-labelledby="partner-title"
      style={{ 
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: '80px',
        paddingBottom: '80px'
      }}
    >
      <div className="partner-head section-shell" data-reveal>
        <div className="section-label">
          <span className="chapter">02</span>
          <span>Client results</span>
        </div>
        <h2 id="partner-title" data-kinetic-heading>
          <span>Client</span>
          <span>Wins</span>
          <em aria-hidden="true">Wins</em>
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <p>Businesses come to Pixel Portal for practical execution across websites, search, paid media, content, and social growth.</p>
          <div className="carousel-controls" style={{ display: 'flex', gap: '1rem' }}>
            <button 
              className="carousel-button magnetic" 
              onClick={prevSlide}
              disabled={currentIndex === 0}
              aria-label="Previous testimonial"
              style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'rgba(5, 8, 6, 0.4)', border: '1px solid rgba(245, 245, 239, 0.15)',
                color: '#fff', display: 'grid', placeItems: 'center',
                cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                opacity: currentIndex === 0 ? 0.4 : 1,
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(8px)',
                fontSize: '24px'
              }}
            >
              ←
            </button>
            <button 
              className="carousel-button magnetic" 
              onClick={nextSlide}
              disabled={currentIndex === testimonials.length - 1}
              aria-label="Next testimonial"
              style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'rgba(5, 8, 6, 0.4)', border: '1px solid rgba(245, 245, 239, 0.15)',
                color: '#fff', display: 'grid', placeItems: 'center',
                cursor: currentIndex === testimonials.length - 1 ? 'not-allowed' : 'pointer',
                opacity: currentIndex === testimonials.length - 1 ? 0.4 : 1,
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(8px)',
                fontSize: '24px'
              }}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div 
        className="parallax-particle" 
        data-parallax="0.15" 
        style={{
          position: 'absolute', top: '20%', left: '10%', width: '4px', height: '4px', 
          background: 'rgba(130, 255, 245, 0.6)', borderRadius: '50%', boxShadow: '0 0 12px rgba(130, 255, 245, 0.8)',
          transform: 'translateY(var(--parallax-y, 0px))', zIndex: 0
        }}
      />
      <div 
        className="parallax-particle" 
        data-parallax="-0.1" 
        style={{
          position: 'absolute', top: '70%', right: '15%', width: '6px', height: '6px', 
          background: 'rgba(185, 255, 56, 0.6)', borderRadius: '50%', boxShadow: '0 0 16px rgba(185, 255, 56, 0.8)',
          transform: 'translateY(var(--parallax-y, 0px))', zIndex: 0
        }}
      />
      <div 
        className="parallax-particle" 
        data-parallax="0.05" 
        style={{
          position: 'absolute', top: '40%', left: '50%', width: '3px', height: '3px', 
          background: 'rgba(245, 245, 239, 0.5)', borderRadius: '50%', boxShadow: '0 0 8px rgba(245, 245, 239, 0.6)',
          transform: 'translateY(var(--parallax-y, 0px))', zIndex: 0
        }}
      />

      <div className="w-full relative" style={{ flex: 1, display: 'flex', alignItems: 'center', zIndex: 1 }}>
        <div 
          ref={trackRef} 
          className="testimonial-track"
          style={{
            transform: `translateX(calc(${currentIndex * -1} * (min(65vw, 760px) + 4rem)))`,
            transition: 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
          }}
        >
          {testimonials.map((testimonial, index) => (
            <figure className={`story-card ${testimonial.name === "Priya Verma" ? "text-story" : ""}`} key={testimonial.id}>
              {testimonial.name !== "Priya Verma" && (
                <div className={`avatar ${index % 2 === 0 ? "avatar-one" : "avatar-two"}`} aria-hidden="true">
                  {testimonial.initials}
                </div>
              )}
              <blockquote>{testimonial.copy}</blockquote>
              <figcaption>
                <strong>{testimonial.name}</strong>
                <span>{testimonial.role}</span>
              </figcaption>
              {testimonial.name !== "Priya Verma" && (
                <a className="story-button magnetic" href="#contact">
                  Start now
                </a>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
