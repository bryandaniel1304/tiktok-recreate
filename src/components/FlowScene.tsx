/* eslint-disable react-hooks/immutability */
"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";

export type FlowCard = { id: string; poster: string };

const DUST = Array.from({ length: 54 }, (_, index) => {
  const a = Math.abs(Math.sin(index * 12.9898 + 4.1) * 43758.5453) % 1;
  const b = Math.abs(Math.sin(index * 78.233 + 1.7) * 24634.6345) % 1;
  const c = Math.abs(Math.sin(index * 39.425 + 9.3) * 19453.123) % 1;
  const palette = ["#46F0D0", "#D9FF6A", "#FF8A5C", "#F5EFE2", "#7AD9FF"];
  return {
    position: [(a - 0.42) * 10.5, (b - 0.5) * 5.4, -1.8 + c * 3.0] as [number, number, number],
    size: 0.018 + c * 0.035,
    color: palette[index % palette.length],
    phase: a * Math.PI * 2,
  };
});

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.55, 1.0);
    float t = uTime * 0.22;
    vec2 q = p;
    q.x += sin(p.y * 3.2 + t * 1.4) * 0.11;
    q.y += cos(p.x * 2.6 + t) * 0.07;
    float d = length(q + vec2(-0.08, 0.0));
    float rings = sin(d * 26.0 - t * 4.0) * 0.5 + 0.5;
    float glow = smoothstep(0.82, 0.06, d);
    vec3 aqua = vec3(0.25, 0.94, 0.86);
    vec3 lime = vec3(0.83, 1.0, 0.38);
    vec3 coral = vec3(1.0, 0.42, 0.29);
    vec3 base = mix(aqua, lime, smoothstep(0.1, 0.55, glow));
    base = mix(base, coral, smoothstep(0.62, 0.95, glow + 0.12 * sin(q.x * 4.0 + t)));
    float alpha = (0.05 + 0.2 * smoothstep(0.15, 1.0, rings)) * glow;
    gl_FragColor = vec4(base, alpha);
  }
`;

type Layout = { x: number; y: number; z: number; scale: number; spread: number; camZ: number };

function CurrentCards({ cards, layout, reduced }: { cards: FlowCard[]; layout: Layout; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const textures = useTexture(cards.map((card) => card.poster)) as THREE.Texture[];

  useEffect(() => {
    for (const texture of textures) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
    }
  }, [textures]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 0 : state.clock.elapsedTime;
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    const root = group.current;
    if (root) {
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, px * 0.14, 2.2, dt);
      root.rotation.x = THREE.MathUtils.damp(root.rotation.x, -py * 0.09, 2.2, dt);
    }
    const count = cards.length;
    for (let i = 0; i < count; i += 1) {
      const node = refs.current[i];
      if (!node) continue;
      const baseX = (i - (count - 1) / 2) * layout.spread;
      const wave = i * 0.95;
      const x = baseX - 0.07 * Math.sin(t * 0.3 + i);
      const y = Math.sin(wave + t * 0.6) * 0.5 + Math.cos(i * 1.3) * 0.08;
      const z = Math.cos(wave * 0.82 + t * 0.44) * 0.72;
      node.position.set(x, y, z);
      node.rotation.set(Math.sin(t * 0.34 + i) * 0.05, -x * 0.2 + px * 0.1, Math.cos(wave + t * 0.6) * 0.11);
      const target = 1.06 - Math.abs(i - 3) * 0.075;
      const next = reduced ? target : THREE.MathUtils.damp(node.scale.x, target, 3.6, dt);
      node.scale.setScalar(next);
    }
  });

  return (
    <group ref={group} position={[layout.x, layout.y, layout.z]} scale={layout.scale}>
      {cards.map((card, index) => (
        <group
          key={card.id}
          ref={(el) => {
            refs.current[index] = el;
          }}
        >
          <RoundedBox args={[1.32, 2.34, 0.09]} radius={0.11} smoothness={4} position={[0, 0, -0.055]}>
            <meshPhysicalMaterial color="#0A171B" roughness={0.28} metalness={0.55} clearcoat={1} clearcoatRoughness={0.16} />
          </RoundedBox>
          <mesh position={[0, 0, 0.002]}>
            <planeGeometry args={[1.22, 2.24]} />
            <meshBasicMaterial map={textures[index]} toneMapped={false} />
          </mesh>
          <mesh position={[0, -1.2, 0.012]}>
            <planeGeometry args={[0.96, 0.022]} />
            <meshBasicMaterial color={index % 2 === 0 ? "#46F0D0" : "#D9FF6A"} toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.2, 0.012]}>
            <planeGeometry args={[0.4, 0.018]} />
            <meshBasicMaterial color={index % 3 === 0 ? "#FF8A5C" : "#F5EFE2"} toneMapped={false} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FlowField({ reduced }: { reduced: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((state) => {
    if (material.current && !reduced) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh position={[1.9, 0, -2.9]}>
      <planeGeometry args={[12, 8.4]} />
      <shaderMaterial ref={material} vertexShader={VERTEX} fragmentShader={FRAGMENT} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function Dust({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(DUST.length * 3);
    const colors = new Float32Array(DUST.length * 3);
    const color = new THREE.Color();
    DUST.forEach((particle, index) => {
      positions.set(particle.position, index * 3);
      color.set(particle.color);
      colors.set([color.r, color.g, color.b], index * 3);
    });
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((state) => {
    if (!group.current || reduced) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = t * 0.02;
    group.current.position.y = Math.sin(t * 0.22) * 0.14;
  });
  return (
    <points ref={group} geometry={geometry}>
      <pointsMaterial size={0.04} vertexColors transparent opacity={0.78} sizeAttenuation depthWrite={false} toneMapped={false} />
    </points>
  );
}

function Scene({ cards, reduced }: { cards: FlowCard[]; reduced: boolean }) {
  const { size, camera } = useThree();
  const width = size.width;
  const layout = useMemo<Layout>(() => {
    if (width < 700) return { x: 0.05, y: 1.2, z: -0.9, scale: 0.56, spread: 0.98, camZ: 10.1 };
    if (width < 1080) return { x: 1.25, y: 0.95, z: -0.6, scale: 0.76, spread: 1.04, camZ: 9.4 };
    return { x: 1.95, y: 0.05, z: -0.35, scale: 1.0, spread: 1.12, camZ: 8.6 };
  }, [width]);

  useEffect(() => {
    camera.position.set(0, 0, layout.camZ);
    camera.updateProjectionMatrix();
  }, [camera, layout.camZ]);

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 6]} intensity={2.1} color="#F8FFF4" />
      <directionalLight position={[-5, -2, 3]} intensity={1.0} color="#46F0D0" />
      <Suspense fallback={null}>
        <FlowField reduced={reduced} />
        <CurrentCards cards={cards} layout={layout} reduced={reduced} />
        <Dust reduced={reduced} />
      </Suspense>
    </>
  );
}

export default function FlowScene({ cards, active, reduced }: { cards: FlowCard[]; active: boolean; reduced: boolean }) {
  return (
    <Canvas
      frameloop={active && !reduced ? "always" : "demand"}
      dpr={[1, 1.7]}
      camera={{ position: [0, 0, 8.6], fov: 36, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent", pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Scene cards={cards} reduced={reduced} />
    </Canvas>
  );
}
