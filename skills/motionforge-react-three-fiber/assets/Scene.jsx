'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function Shape({ animate }) {
  const mesh = useRef(null);
  useFrame((_, delta) => {
    if (animate && mesh.current) mesh.current.rotation.y += delta * .5;
  });
  return <mesh ref={mesh} rotation={[.3, .3, 0]}>
    <torusKnotGeometry args={[.7, .22, 64, 10]} />
    <meshNormalMaterial />
  </mesh>;
}
export default function Scene() {
  const host = useRef(null);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => setMoving(visible && !media.matches && !document.hidden);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    io.observe(host.current);
    media.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      media.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const fallback = <div style={{ width:'100%', height:'100%', background:'#406b5a', display:'grid', placeItems:'center' }}>Static 3D illustration</div>;
  return <figure>
    <div ref={host} aria-hidden="true" style={{ height: 280, background: '#19342f' }}>
      <Canvas fallback={fallback} frameloop={moving ? 'always' : 'demand'} dpr={[1,1.5]} camera={{ position:[0,0,4.5] }}>
        <Shape animate={moving} />
      </Canvas>
    </div>
    <figcaption>Decorative knot study</figcaption>
  </figure>;
}
