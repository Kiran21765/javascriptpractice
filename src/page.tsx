"use client";
import React, { useEffect, useRef, useMemo, Suspense } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useProgress, Html } from "@react-three/drei";
import { EffectComposer, Outline, ToneMapping, HueSaturation } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
// --------------------------------------------------------
// 1. Onomatopoeia Component (Text Popups)
// --------------------------------------------------------
function Onomatopoeia({ word, color = "#ffeb3b", delay = 0 }: { word: string, color?: string, delay?: number }) {
  const textRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (textRef.current) {
      gsap.fromTo(
        textRef.current,
        { scale: 0, rotation: -20, opacity: 0 },
        {
          scale: 1,
          rotation: Math.random() * 20 - 10,
          opacity: 1,
          duration: 1,
          delay: delay,
          ease: "elastic.out(1, 0.3)",
          scrollTrigger: {
            trigger: textRef.current,
            start: "top 60%",
            toggleActions: "play reverse play reverse",
          },
        }
      );
    }
  }, [delay]);
  return (
    <div
      ref={textRef}
      className="text-7xl md:text-9xl font-black uppercase italic"
      style={{ color, WebkitTextStroke: "3px black", textShadow: "8px 8px 0px #000" }}
    >
      {word}
    </div>
  );
}
// --------------------------------------------------------
// 2. WebLines Component (Hero's Webs)
// --------------------------------------------------------
function WebLines({ scrollData }: { scrollData: React.MutableRefObject<{ progress: number }> }) {
  const lineRef = useRef<THREE.Line>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(6);
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  useFrame(() => {
    if (!lineRef.current) return;
    const p = scrollData.current.progress;
    const positions = lineRef.current.geometry.attributes.position.array as Float32Array;

    positions[0] = 0; positions[1] = 0; positions[2] = 0;
    if (p > 0.2 && p < 0.4) {
      positions[3] = 20; positions[4] = 30; positions[5] = -20; // Swing Right
    } else if (p > 0.5 && p < 0.7) {
      positions[3] = -20; positions[4] = 30; positions[5] = -20; // Swing Left
    } else {
      positions[3] = 0; positions[4] = 0; positions[5] = 0;
    }
    lineRef.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color="#ffffff" linewidth={2} transparent opacity={0.6} />
    </line>
  );
}
// --------------------------------------------------------
// 3. City Component (Procedural Buildings)
// --------------------------------------------------------
function City() {
  const buildings = useMemo(() => {
    const items = [];
    for (let i = 0; i < 50; i++) {
      const height = 20 + Math.random() * 60;
      let x = (Math.random() - 0.5) * 100;
      const z = -Math.random() * 300;

      // Leave a gap in the center for the camera path
      if (Math.abs(x) < 15) {
        x += (x > 0 ? 15 : -15);
      }
      items.push({
        position: [x, height / 2, z],
        args: [10 + Math.random() * 10, height, 10 + Math.random() * 10],
      });
    }
    return items;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <meshToonMaterial color="#1a1a2e" />
      </mesh>
      {buildings.map((b, i) => (
        <mesh key={i} position={b.position as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={b.args as [number, number, number]} />
          <meshToonMaterial color="#16213e" />
        </mesh>
      ))}
    </group>
  );
}
// --------------------------------------------------------
// 4. HeroRig Component (Camera & Movement)
// --------------------------------------------------------
function HeroRig({ scrollData }: { scrollData: React.MutableRefObject<{ progress: number }> }) {
  const { camera } = useThree();
  const heroRef = useRef<THREE.Group>(null);
  const path = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 50, 0),     // Rooftop Start
      new THREE.Vector3(0, 10, -50),   // The Dive
      new THREE.Vector3(20, 25, -100), // Swing Right
      new THREE.Vector3(-20, 15, -150),// Near Miss Left
      new THREE.Vector3(0, 30, -200),  // Upward Arc
      new THREE.Vector3(0, 5, -250),   // Landing
    ], false, "catmullrom", 0.5);
  }, []);
  useFrame(() => {
    const p = scrollData.current.progress;
    const camPos = path.getPointAt(p);
    const lookAtPos = path.getPointAt(Math.min(p + 0.05, 1));
    const bob = Math.sin(p * Math.PI * 10) * 2;

    camPos.y += bob;
    camera.position.lerp(camPos, 0.1);
    camera.lookAt(lookAtPos.x, lookAtPos.y, lookAtPos.z);

    if (heroRef.current) {
      const heroPos = path.getPointAt(Math.min(p + 0.02, 1));
      heroPos.y += bob - 2;
      heroRef.current.position.lerp(heroPos, 0.1);
      heroRef.current.lookAt(lookAtPos);

      const roll = (heroPos.x - camPos.x) * 0.1;
      heroRef.current.rotation.z = gsap.utils.interpolate(heroRef.current.rotation.z, -roll, 0.1);
    }
  });
  return (
    <group ref={heroRef}>
      {/* Placeholder Hero */}
      <mesh castShadow>
        <capsuleGeometry args={[0.5, 1, 4]} />
        <meshToonMaterial color="#ff0000" />
      </mesh>
      <WebLines scrollData={scrollData} />
    </group>
  );
}
// --------------------------------------------------------
// 5. Loader Component
// --------------------------------------------------------
function Loader() {
  const { progress } = useProgress();
  return <Html center><div className="text-2xl font-bold uppercase text-white">{progress.toFixed(0)}%</div></Html>;
}
// --------------------------------------------------------
// 6. Main Page Component (Exported)
// --------------------------------------------------------
export default function WebSlingerPage() {
  const scrollData = useRef({ progress: 0 });
  useEffect(() => {
    // 1. Initialize Lenis Smooth Scrolling
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    // 2. Track global scroll progress for 3D Camera
    ScrollTrigger.create({
      trigger: "body",
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => { scrollData.current.progress = self.progress; },
    });
    // 3. Animate Comic Panels
    gsap.utils.toArray(".comic-panel").forEach((panel: any) => {
      gsap.fromTo(panel,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 1,
          scrollTrigger: { trigger: panel, start: "top 70%", end: "top 30%", scrub: true }
        }
      );
    });
    return () => {
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
      lenis.destroy();
    };
  }, []);
  return (
    <main className="relative w-full bg-black text-white font-sans overflow-hidden">

      {/* 3D Canvas Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 5, 10], fov: 60 }} dpr={[1, 1.5]} gl={{ antialias: false }}>
          <Suspense fallback={<Loader />}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />
            <Environment preset="city" />
            <City />
            <HeroRig scrollData={scrollData} />

            {/* Comic Book Filter */}
            <EffectComposer multisampling={0}>
              <Outline edgeStrength={10} pulseSpeed={0.0} visibleEdgeColor={0x000000} hiddenEdgeColor={0x000000} />
              <HueSaturation saturation={0.3} hue={0} />
              <ToneMapping blendFunction={BlendFunction.NORMAL} />
            </EffectComposer>
          </Suspense>
        </Canvas>
      </div>
      {/* HTML Content Overlays */}
      <div className="relative z-10 w-full">
        <section className="comic-panel h-screen flex flex-col items-center justify-center pointer-events-none">
          <h1 className="text-7xl md:text-9xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-red-500 to-yellow-500" style={{ WebkitTextStroke: '2px white' }}>
            Web-Slinger
          </h1>
          <p className="mt-4 text-xl font-bold bg-black px-4 py-2 uppercase border-2 border-white skew-x-12">
            Scroll to dive
          </p>
        </section>
        <section className="comic-panel h-[150vh] flex items-center justify-center pointer-events-none">
          <Onomatopoeia word="WHOOSH!" delay={0.2} color="#3b82f6" />
        </section>
        <section className="comic-panel h-[200vh] flex items-center justify-center pointer-events-none">
          <Onomatopoeia word="THWIP!" delay={0} color="#ef4444" />
        </section>
        <section className="comic-panel h-[150vh] flex items-center justify-end pr-[10%] pointer-events-none">
           <Onomatopoeia word="ZOOOM" delay={0} color="#eab308" />
        </section>
        <section className="comic-panel h-screen flex flex-col items-center justify-center pointer-events-auto bg-gradient-to-t from-black/80 to-transparent">
          <h2 className="text-5xl font-black uppercase" style={{ WebkitTextStroke: '1px white' }}>
            Hero Landing
          </h2>
          <button className="mt-8 px-8 py-4 bg-red-600 text-white font-bold uppercase tracking-widest hover:bg-red-500 transition-colors skew-x-[-10deg] border-2 border-white cursor-pointer pointer-events-auto">
            Discover More
          </button>
        </section>
      </div>
    </main>
  );
}