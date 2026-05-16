"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function AboutSection() {
  const containerRef = useRef(null);
  const portalWrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const textRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const flashRef = useRef(null);
  const [portalActive, setPortalActive] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      setPortalActive(entry.isIntersecting);
    }, { threshold: 0.1 });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!portalActive) return;

    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050806, 0.0015);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 3000);
    camera.position.z = 600;

    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    // Glowing rings


    // Volumetric particles for tunnel and space
    const particleCount = 12000;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);

    const colorCyan = new THREE.Color(0x82fff5);
    const colorGreen = new THREE.Color(0xb9ff38);
    const colorWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < particleCount; i++) {
      const z = (Math.random() - 0.5) * 2000;

      let radius;
      if (Math.random() > 0.4) {
        radius = 40 + Math.random() * 20 + (Math.abs(z) * 0.04);
      } else {
        radius = 100 + Math.random() * 600;
      }

      const theta = Math.random() * Math.PI * 2;

      particlePositions[i * 3] = Math.cos(theta) * radius;
      particlePositions[i * 3 + 1] = Math.sin(theta) * radius;
      particlePositions[i * 3 + 2] = z;

      const mixVal = Math.random();
      let color;
      if (mixVal < 0.3) color = colorCyan;
      else if (mixVal < 0.6) color = colorGreen;
      else color = colorWhite;

      particleColors[i * 3] = color.r;
      particleColors[i * 3 + 1] = color.g;
      particleColors[i * 3 + 2] = color.b;

      // Natural particle sizing - occasional bright 'bloom' stars, mostly fine dust
      if (Math.random() > 0.92) {
        particleSizes[i] = 6.0 + Math.random() * 8.0; // Large bloom stars
      } else {
        particleSizes[i] = 1.5 + Math.random() * 3.0; // Fine cosmic dust
      }
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));

    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z); // Depth size attenuation
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          
          // Soft radial bloom gradient
          float alpha = smoothstep(0.5, 0.1, d);
          float core = smoothstep(0.15, 0.0, d);
          
          // Mix base color with a hot white core
          vec3 finalColor = mix(vColor * alpha, vec3(1.0), core * 0.8);
          gl_FragColor = vec4(finalColor, alpha * 0.9);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    portalGroup.add(particles);

    let animationFrameId;
    let time = 0;

    // Define animState BEFORE render loop to prevent Temporal Dead Zone ReferenceError
    const animState = { progress: 0 };

    const render = () => {
      time += 0.01;

      const progress = animState?.progress || 0;
      const driftProgress = Math.sin(progress * Math.PI * 2);

      // Base idle rotation + cinematic portal twist and wobble
      portalGroup.rotation.z = (time * 0.2) + (driftProgress * 0.2);
      portalGroup.rotation.x = (Math.sin(time * 0.5) * 0.05) + (Math.sin(progress * Math.PI * 2) * 0.05);
      portalGroup.rotation.y = (Math.cos(time * 0.3) * 0.05) + (Math.sin(progress * Math.PI) * -0.15);

      // Cinematic portal shifting
      portalGroup.position.x = driftProgress * -40;
      portalGroup.position.y = Math.sin(progress * Math.PI) * 15;

      portalGroup.children.forEach((child, index) => {
        if (child.type === "Mesh") {
          child.scale.setScalar(1 + Math.sin(time * 2 + index) * 0.03);
        }
      });

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    const preventScroll = (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    const preventKeyScroll = (e) => {
      if (["Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.code)) {
        e.preventDefault();
      }
    };

    // Add strong white flash overlay before transition completes
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        window.removeEventListener('wheel', preventScroll, { passive: false });
        window.removeEventListener('touchmove', preventScroll, { passive: false });
        window.removeEventListener('keydown', preventKeyScroll, { passive: false });

        if (containerRef.current) {
          const servicesSection = document.getElementById('services');
          if (servicesSection) {
            // At peak white light, instantly jump scroll to next section (hidden by flash)
            servicesSection.scrollIntoView({ behavior: 'auto', block: 'start' });

            // Fade out flash overlay smoothly AFTER the scroll has occurred
            if (flashRef.current) {
              gsap.to(flashRef.current, {
                opacity: 0,
                duration: 1.2,
                ease: "power2.out",
                delay: 0.1
              });
            }

            // Fully clean up typography states to prevent fragmentation on scroll back
            if (textRef.current) {
              gsap.killTweensOf(textRef.current);
              gsap.set(textRef.current, { clearProps: "all" });
            }
          }
        }
      }
    });

    if (textRef.current) {
      const chars = textRef.current.querySelectorAll('.portal-char');

      // Convert text to star particles drifting into the portal
      tl.to(chars, {
        x: () => (Math.random() - 0.5) * 800,
        y: () => (Math.random() - 0.5) * 800,
        z: -2000, // Fly deep into the portal center
        rotationX: () => (Math.random() - 0.5) * 360,
        rotationY: () => (Math.random() - 0.5) * 360,
        rotationZ: () => (Math.random() - 0.5) * 360,
        scale: 0, // Shrink to nothing
        opacity: 0,
        filter: "blur(8px)",
        color: () => {
          const colors = ['#ffffff', '#82fff5', '#b9ff38'];
          return colors[Math.floor(Math.random() * colors.length)];
        },
        textShadow: "0 0 10px currentColor",
        duration: 2.5,
        ease: "power2.inOut",
        stagger: {
          each: 0.005,
          from: "random"
        }
      }, 0);

      // Completely remove the text container from DOM flow after dissolve completes
      tl.set(textRef.current, {
        display: "none",
        visibility: "hidden"
      }, 3.0);
    }

    tl.to(portalWrapperRef.current, {
      opacity: 1,
      duration: 1.5,
      ease: "power1.inOut"
    }, 0.2);

    tl.to(animState, {
      progress: 1,
      duration: 4.8,
      ease: "power2.inOut", // Smooth acceleration at start and deceleration at end
      onUpdate: () => {
        const progress = animState.progress;

        // Controlled forward motion: Camera ONLY moves in Z-axis
        camera.position.z = 600 - (progress * 1200);
        camera.position.x = 0;
        camera.position.y = 0;

        // Keep camera completely stable to avoid disorientation
        camera.rotation.set(0, 0, 0);

        // FOV warp effect for hyperspace speed illusion
        const warpFactor = 1 - Math.abs(progress - 0.5) * 2;
        camera.fov = 75 + (Math.max(0, warpFactor) * 50); // Slightly reduced max FOV for stability
        camera.updateProjectionMatrix();
      }
    }, 1.0);



    // Fade canvas slightly into the flash so the portal naturally gets swallowed by the light
    tl.to(portalWrapperRef.current, {
      opacity: 0,
      duration: 1.5,
      ease: "power2.inOut"
    }, 5.0);

    if (flashRef.current) {
      tl.to(flashRef.current, {
        opacity: 1,
        duration: 1.5,
        ease: "power2.in"
      }, 4.2);
    }

    // DEDICATED PORTAL STATE MANAGER
    const resetPortalSequence = () => {
      // 1. Reset timeline completely
      tl.pause();
      tl.progress(0);

      // 2. Hard reset Three.js Camera
      animState.progress = 0;
      camera.position.set(0, 0, 600);
      camera.rotation.set(0, 0, 0);
      camera.fov = 75;
      camera.updateProjectionMatrix();

      // 3. Hard reset Portal idle animation state
      time = 0;
      portalGroup.rotation.set(0, 0, 0);
      portalGroup.children.forEach((child, index) => {
        if (child.type === "Mesh") {
          child.scale.setScalar(1 + Math.sin(index) * 0.03);
        }
      });

      // 4. Reset DOM overlays & Typography

      gsap.set(portalWrapperRef.current, { clearProps: "all" });
      gsap.set(portalWrapperRef.current, { opacity: 0.25 });
      
      if (flashRef.current) {
        gsap.killTweensOf(flashRef.current);
        gsap.set(flashRef.current, { opacity: 0 });
      }

      if (textRef.current) {
        // Find all individually animated characters and reset them
        const chars = textRef.current.querySelectorAll('.portal-char');
        gsap.killTweensOf(chars);
        gsap.set(chars, { clearProps: "all" });

        // Reset the parent container 3D transform perfectly
        gsap.killTweensOf(textRef.current);
        gsap.set(textRef.current, { clearProps: "all" });
      }
    };

    const playPortalSequence = () => {
      resetPortalSequence(); // Guarantee clean state before playback
      tl.timeScale(1).play(0);
    };

    ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom top",
      onEnter: () => {
        if (hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;

        // Snap perfectly to top of section
        const targetY = container.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, targetY);

        // Lock scroll completely
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        window.addEventListener('wheel', preventScroll, { passive: false });
        window.addEventListener('touchmove', preventScroll, { passive: false });
        window.addEventListener('keydown', preventKeyScroll, { passive: false });

        playPortalSequence();
      },
      onEnterBack: () => {
        // User scrolled UP and reached the bottom of the section
        hasAnimatedRef.current = false;
        resetPortalSequence(); // Full cinematic reset
      }
    });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {

      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      tl.kill();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      renderer.dispose();

      portalGroup.children.forEach(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    };
  }, [portalActive]);

  return (
    <section
      ref={containerRef}
      className="portal-transition"
      id="about"
      aria-labelledby="wall-title"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        backgroundColor: '#050806',
        overflow: 'hidden'
      }}
    >
      <div
        className="portal-container"
        style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '100%', height: '100%',
          zIndex: 1
        }}
      >
        {portalActive && (
          <div ref={portalWrapperRef} className="portal-animation-inner" style={{ width: '100%', height: '100%', opacity: 0.25 }}>
            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        )}
      </div>

      <div
        className="portal-layout-container"
        style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '100%', height: '100%',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          perspective: '1000px'
        }}
      >

      </div>
      <div 
        ref={flashRef}
        style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '100%', height: '100%',
          backgroundColor: '#ffffff',
          opacity: 0,
          zIndex: 10,
          pointerEvents: 'none'
        }}
      />
    </section>
  );
}
