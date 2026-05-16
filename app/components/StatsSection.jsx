"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const statsData = [
  { id: "stat-1", number: "$4.2B", label: "CLIENT REVENUE GENERATED", side: "left", delay: 0 },
  { id: "stat-2", number: "98%", label: "CLIENT RETENTION RATE", side: "right", delay: 0.1 },
  { id: "stat-3", number: "150+", label: "ENTERPRISE INTEGRATIONS", side: "left", delay: 0.2 },
  { id: "stat-4", number: "40+", label: "GLOBAL MARKETS ACTIVE", side: "right", delay: 0.3 },
];

function ScrambleNumber({ text, delay }) {
  const nodeRef = useRef(null);
  
  useEffect(() => {
    let ctx = gsap.context(() => {
      const targetLength = text.length;
      const chars = "010101010101010X";
      const obj = { value: 0 };
      
      gsap.fromTo(nodeRef.current, 
        { filter: "blur(15px)", opacity: 0, scale: 0.8 },
        { 
          filter: "blur(0px)", 
          opacity: 1, 
          scale: 1,
          duration: 1.5, 
          delay: delay + 0.3, 
          ease: "power3.out",
          scrollTrigger: {
            trigger: nodeRef.current,
            start: "top 85%",
          }
        }
      );

      gsap.to(obj, {
        value: 100,
        duration: 1.5,
        delay: delay + 0.3,
        ease: "power2.out",
        scrollTrigger: {
          trigger: nodeRef.current,
          start: "top 85%",
        },
        onUpdate: () => {
          const progress = obj.value / 100;
          const revealCount = Math.floor(progress * targetLength);
          let str = "";
          for (let i = 0; i < targetLength; i++) {
            if (i < revealCount) {
              str += text[i];
            } else {
              str += chars[Math.floor(Math.random() * chars.length)];
            }
          }
          if (nodeRef.current) {
            nodeRef.current.innerText = str;
          }
        }
      });
    }, nodeRef);

    return () => ctx.revert();
  }, [text, delay]);

  return <span ref={nodeRef} className="stats-number" style={{ display: 'inline-block' }}>{text}</span>;
}

export default function StatsSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.stats-card');
      
      cards.forEach((card, i) => {
        const isLeft = card.classList.contains('card-left');
        
        gsap.fromTo(card,
          { 
            x: isLeft ? -100 : 100, 
            opacity: 0,
            rotationY: isLeft ? -15 : 15,
            rotationZ: isLeft ? -2 : 2,
            filter: "blur(10px)"
          },
          {
            x: 0,
            opacity: 1,
            rotationY: 0,
            rotationZ: 0,
            filter: "blur(0px)",
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
            },
            onComplete: () => {
              gsap.to(card, {
                y: "-=10",
                duration: 2 + Math.random(),
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut"
              });
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="stats-section section-shell" aria-label="Statistics">
      <div className="stats-bg-particles" aria-hidden="true"></div>
      <div className="stats-container">
        <div className="stats-col stats-col-left">
          {statsData.filter(s => s.side === 'left').map((stat) => (
            <article key={stat.id} className="stats-card card-left">
              <ScrambleNumber text={stat.number} delay={stat.delay} />
              <span className="stats-label">{stat.label}</span>
            </article>
          ))}
        </div>
        <div className="stats-col stats-col-right">
          {statsData.filter(s => s.side === 'right').map((stat) => (
            <article key={stat.id} className="stats-card card-right">
              <ScrambleNumber text={stat.number} delay={stat.delay} />
              <span className="stats-label">{stat.label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
