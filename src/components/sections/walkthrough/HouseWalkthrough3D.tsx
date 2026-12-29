import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion, useReducedMotion, useScroll } from "motion/react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Footprints, Sparkles } from "lucide-react";
import ExampleSportsCar from "@/components/models/ExampleSportsCar";
import ModelErrorBoundary from "@/components/kit/ModelErrorBoundary";
import { canUseWebGL } from "@/components/kit/webgl";
import MakroTitle from "@/components/kit/MakroTitle";

type Waypoint = {
  id: string;
  label: string;
  caption: string;
  pos: [number, number, number];
  look: [number, number, number];
  accent: string;
};

const WAYPOINTS: Waypoint[] = [
  {
    id: "door",
    label: "Front Door",
    caption: "Step right up to the house and look straight through the glowing doorway.",
    pos: [0, 3.0, 22.0],
    look: [0, 2.7, -2.0],
    accent: "#ff4fa3",
  },
  {
    id: "entry",
    label: "Entry Hall",
    caption: "Walk through the rainbow threshold as the stadium opens up ahead.",
    pos: [0, 3.1, 10.6],
    look: [0, 1.8, -10.5],
    accent: "#ffe600",
  },
  {
    id: "pitch",
    label: "Football Pitch",
    caption: "A full striped indoor pitch with goals, stands, rainbow boards, and scoreboard.",
    pos: [-8.6, 4.1, 1.2],
    look: [2.4, 1.3, -11.2],
    accent: "#00f5a0",
  },
  {
    id: "mower",
    label: "Mower & Arcade",
    caption: "Check out the ride-on lawn mower, trophy, boombox, ice cream cone, and arcade.",
    pos: [-6.8, 3.4, -10.2],
    look: [-14.2, 1.9, -8.5],
    accent: "#00e5ff",
  },
  {
    id: "gallery",
    label: "3D Model Zone",
    caption: "Explore the rocket ship, robot mascot, sports car, crystals, knot sculpture, and hoop.",
    pos: [6.4, 3.6, -7.8],
    look: [14.2, 2.4, -9.8],
    accent: "#ff7b00",
  },
  {
    id: "overview",
    label: "Arena Overview",
    caption: "Take in the whole indoor arena, hot air balloon, and spinning solar system above.",
    pos: [0, 12.2, 5.2],
    look: [0, 1.0, -11.5],
    accent: "#b54bff",
  },
];

function createPitchTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d")!;

  const stripes = 12;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#12b850" : "#22db63";
    ctx.fillRect(i * sw, 0, sw + 1, c.height);
  }

  ctx.strokeStyle = "rgba(255,255,255,0.94)";
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  ctx.lineWidth = 8;

  const pad = 34;
  const w = c.width - pad * 2;
  const h = c.height - pad * 2;
  const cx = c.width / 2;
  const cy = c.height / 2;

  ctx.strokeRect(pad, pad, w, h);

  ctx.beginPath();
  ctx.moveTo(cx, pad);
  ctx.lineTo(cx, c.height - pad);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  const penW = 148;
  const penH = 340;
  const sixW = 54;
  const sixH = 164;

  ctx.strokeRect(pad, cy - penH / 2, penW, penH);
  ctx.strokeRect(pad, cy - sixH / 2, sixW, sixH);
  ctx.strokeRect(c.width - pad - penW, cy - penH / 2, penW, penH);
  ctx.strokeRect(c.width - pad - sixW, cy - sixH / 2, sixW, sixH);

  ctx.beginPath();
  ctx.arc(pad + 106, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(c.width - pad - 106, cy, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pad + 106, cy, 78, -0.68, 0.68);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(c.width - pad - 106, cy, 78, Math.PI - 0.68, Math.PI + 0.68);
  ctx.stroke();

  const corners: [number, number, number, number][] = [
    [pad, pad, 0, Math.PI / 2],
    [c.width - pad, pad, Math.PI / 2, Math.PI],
    [c.width - pad, c.height - pad, Math.PI, Math.PI * 1.5],
    [pad, c.height - pad, Math.PI * 1.5, Math.PI * 2],
  ];
  corners.forEach(([x, y, a0, a1]) => {
    ctx.beginPath();
    ctx.arc(x, y, 22, a0, a1);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBallTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#161038";
  const spots = [
    [64, 64],
    [192, 64],
    [320, 64],
    [448, 64],
    [128, 128],
    [256, 128],
    [384, 128],
    [64, 192],
    [192, 192],
    [320, 192],
    [448, 192],
    [0, 128],
    [512, 128],
  ];
  spots.forEach(([x, y]) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * 26;
      const py = y + Math.sin(a) * 26;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScoreboardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 220;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 220);
  grad.addColorStop(0, "#1c0d4d");
  grad.addColorStop(0.5, "#0d3f59");
  grad.addColorStop(1, "#380d54");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 220);

  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 204);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00f5a0";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("NOOR ARENA", 256, 52);

  ctx.fillStyle = "#ff4fa3";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("HOME", 118, 108);

  ctx.fillStyle = "#00e5ff";
  ctx.fillText("AWAY", 394, 108);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 76px sans-serif";
  ctx.fillText("3 : 2", 256, 152);

  ctx.fillStyle = "#ffe600";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("LIVE MATCH", 256, 192);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArcadeScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0a0526";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ["#ff2e93", "#ff7b00", "#ffe600", "#00f5a0", "#00e5ff", "#b54bff"][i];
    ctx.fillRect(28, 34 + i * 16, 200, 10);
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(146, 168, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#00f5a0";
  ctx.fillRect(88, 214, 80, 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoalNetTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 128; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.4);
  return tex;
}

function RideOnMower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.72, 0]} scale={1.15}>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[1.7, 0.42, 0.92]} />
        <meshStandardMaterial color="#38ef4f" roughness={0.28} metalness={0.25} />
      </mesh>
      <mesh position={[0.62, 0.84, 0]}>
        <boxGeometry args={[0.78, 0.34, 0.76]} />
        <meshStandardMaterial color="#00f5a0" roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0.98, 0.84, 0.24]}>
        <boxGeometry args={[0.1, 0.14, 0.18]} />
        <meshStandardMaterial color="#fff8c4" emissive="#ffe600" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0.98, 0.84, -0.24]}>
        <boxGeometry args={[0.1, 0.14, 0.18]} />
        <meshStandardMaterial color="#fff8c4" emissive="#ffe600" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.76, 0.82, 0.18, 24]} />
        <meshStandardMaterial color="#ffe600" roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[-0.45, 0.98, 0]}>
        <boxGeometry args={[0.52, 0.14, 0.54]} />
        <meshStandardMaterial color="#ff5e1a" roughness={0.55} />
      </mesh>
      <mesh position={[-0.66, 1.24, 0]}>
        <boxGeometry args={[0.14, 0.46, 0.52]} />
        <meshStandardMaterial color="#ff5e1a" roughness={0.55} />
      </mesh>
      <mesh position={[0.25, 1.12, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.04, 0.04, 0.68, 12]} />
        <meshStandardMaterial color="#211842" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0.13, 1.42, 0]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
        <torusGeometry args={[0.2, 0.038, 12, 24]} />
        <meshStandardMaterial color="#181230" roughness={0.6} />
      </mesh>
      {([
        [-0.58, 0.36, 0.56, 0.36],
        [-0.58, 0.36, -0.56, 0.36],
        [0.64, 0.24, 0.52, 0.24],
        [0.64, 0.24, -0.52, 0.24],
      ] as [number, number, number, number][]).map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[r, r, 0.22, 20]} />
            <meshStandardMaterial color="#1c1829" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[r * 0.52, r * 0.52, 0.25, 16]} />
            <meshStandardMaterial color="#ff2e93" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ChampionshipTrophy({ position }: { position: [number, number, number] }) {
  const spinRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spinRef.current) spinRef.current.rotation.y += Math.min(dt, 0.05) * 0.55;
  });

  const cupProfile = useMemo(
    () => [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.55, 0.0),
      new THREE.Vector2(0.5, 0.24),
      new THREE.Vector2(0.22, 0.42),
      new THREE.Vector2(0.16, 0.85),
      new THREE.Vector2(0.32, 1.05),
      new THREE.Vector2(0.68, 1.48),
      new THREE.Vector2(0.76, 2.08),
      new THREE.Vector2(0.68, 2.08),
      new THREE.Vector2(0.58, 1.54),
      new THREE.Vector2(0.0, 1.18),
    ],
    [],
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[1.1, 1.25, 0.9, 24]} />
        <meshStandardMaterial color="#ff2e93" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[1.16, 1.16, 0.08, 24]} />
        <meshStandardMaterial color="#ffe600" emissive="#ffae00" emissiveIntensity={0.4} />
      </mesh>
      <group ref={spinRef} position={[0, 0.98, 0]}>
        <mesh>
          <latheGeometry args={[cupProfile, 28]} />
          <meshStandardMaterial color="#ffd83b" metalness={0.92} roughness={0.14} />
        </mesh>
        {([1, -1] as number[]).map((side) => (
          <mesh key={side} position={[side * 0.72, 1.58, 0]} rotation={[0, 0, side * -0.22]}>
            <torusGeometry args={[0.3, 0.06, 12, 24, Math.PI * 1.45]} />
            <meshStandardMaterial color="#ffd83b" metalness={0.92} roughness={0.14} />
          </mesh>
        ))}
        <mesh position={[0, 2.52, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.9} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

function ArcadeCabinet({ position, screenTex }: { position: [number, number, number]; screenTex: THREE.CanvasTexture }) {
  return (
    <group position={position} rotation={[0, 0.62, 0]}>
      <mesh position={[0, 1.45, 0]}>
        <boxGeometry args={[1.25, 2.9, 1.05]} />
        <meshStandardMaterial color="#6e28ff" roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.92, 0.54]}>
        <planeGeometry args={[0.98, 0.88]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
      <mesh position={[0, 2.66, 0.55]}>
        <boxGeometry args={[1.18, 0.34, 0.14]} />
        <meshStandardMaterial color="#ff2e93" emissive="#ff2e93" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 1.32, 0.66]} rotation={[0.28, 0, 0]}>
        <boxGeometry args={[1.22, 0.16, 0.48]} />
        <meshStandardMaterial color="#00e5ff" roughness={0.28} />
      </mesh>
      <mesh position={[-0.3, 1.5, 0.68]}>
        <cylinderGeometry args={[0.03, 0.03, 0.24, 10]} />
        <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[-0.3, 1.64, 0.68]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#ff2e93" emissive="#ff2e93" emissiveIntensity={0.4} />
      </mesh>
      {([
        [0.1, "#ffe600"],
        [0.26, "#00f5a0"],
        [0.42, "#ff7b00"],
      ] as [number, string][]).map(([bx, color], i) => (
        <mesh key={i} position={[bx, 1.4, 0.72]}>
          <cylinderGeometry args={[0.055, 0.055, 0.06, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function RocketShip({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.8) * 0.28;
    ref.current.rotation.y = state.clock.elapsedTime * 0.45;
  });
  return (
    <group ref={ref} position={position} scale={1.15}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.42, 0.54, 2.2, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.35} />
      </mesh>
      <mesh position={[0, 3.35, 0]}>
        <coneGeometry args={[0.42, 0.96, 20]} />
        <meshStandardMaterial color="#ff2e93" roughness={0.24} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.15, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.14, 16]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.75} roughness={0.1} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.cos((i * Math.PI) / 2) * 0.58, 0.95, Math.sin((i * Math.PI) / 2) * 0.58]}
          rotation={[0, (-i * Math.PI) / 2, 0]}
        >
          <boxGeometry args={[0.52, 0.85, 0.1]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#ff7b00" : "#00e5ff"} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.38, 0.95, 16]} />
        <meshStandardMaterial color="#ffe600" emissive="#ff7b00" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function RobotMascot({ position }: { position: [number, number, number] }) {
  const headRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (headRef.current) headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.28;
  });
  return (
    <group position={position} rotation={[0, -0.58, 0]} scale={1.15}>
      {[-0.3, 0.3].map((lx, i) => (
        <mesh key={i} position={[lx, 0.55, 0]}>
          <boxGeometry args={[0.32, 1.1, 0.36]} />
          <meshStandardMaterial color="#00e5ff" roughness={0.28} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 1.62, 0]}>
        <boxGeometry args={[1.18, 1.12, 0.72]} />
        <meshStandardMaterial color="#ff4fa3" roughness={0.26} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.66, 0.38]}>
        <boxGeometry args={[0.72, 0.44, 0.08]} />
        <meshStandardMaterial color="#ffe600" emissive="#ffe600" emissiveIntensity={0.65} />
      </mesh>
      {[-0.82, 0.82].map((ax, i) => (
        <mesh key={i} position={[ax, 1.62, 0]} rotation={[0, 0, i === 0 ? 0.32 : -0.32]}>
          <capsuleGeometry args={[0.14, 0.78, 8, 12]} />
          <meshStandardMaterial color="#00f5a0" roughness={0.3} metalness={0.25} />
        </mesh>
      ))}
      <group ref={headRef} position={[0, 2.55, 0]}>
        <mesh>
          <boxGeometry args={[0.88, 0.68, 0.66]} />
          <meshStandardMaterial color="#00e5ff" roughness={0.25} metalness={0.3} />
        </mesh>
        <mesh position={[-0.2, 0.04, 0.34]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffe600" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0.2, 0.04, 0.34]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffe600" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.44, 8]} />
          <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.82, 0]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial color="#ff2e93" emissive="#ff2e93" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
}

function IceCreamCone({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.3, 0.08]}>
      <mesh position={[0, 0.9, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.52, 1.8, 16]} />
        <meshStandardMaterial color="#e09f4e" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.92, 0]}>
        <sphereGeometry args={[0.54, 18, 18]} />
        <meshStandardMaterial color="#ff5ea8" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <sphereGeometry args={[0.46, 18, 18]} />
        <meshStandardMaterial color="#38f5a7" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.08, 0]}>
        <sphereGeometry args={[0.36, 18, 18]} />
        <meshStandardMaterial color="#ffe600" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.52, 0]}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshStandardMaterial color="#ff2442" roughness={0.18} />
      </mesh>
    </group>
  );
}

function Boombox({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.45, 0]}>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[2.2, 1.0, 0.72]} />
        <meshStandardMaterial color="#ff7b00" roughness={0.28} metalness={0.3} />
      </mesh>
      {[-0.66, 0.66].map((sx, i) => (
        <group key={i} position={[sx, 0.62, 0.38]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.08, 24]} />
            <meshStandardMaterial color="#181230" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.25, 0.04, 10, 24]} />
            <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.78, 0.37]}>
        <boxGeometry args={[0.48, 0.24, 0.06]} />
        <meshStandardMaterial color="#00f5a0" emissive="#00f5a0" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 1.32, 0]}>
        <boxGeometry args={[1.3, 0.12, 0.12]} />
        <meshStandardMaterial color="#211842" metalness={0.7} roughness={0.25} />
      </mesh>
    </group>
  );
}

const RUBIKS_PALETTE = ["#ff2e93", "#ffe600", "#00f5a0", "#00e5ff", "#ff7b00", "#ffffff"];

function RubiksCube({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += Math.min(dt, 0.05) * 0.45;
      ref.current.rotation.x += Math.min(dt, 0.05) * 0.2;
    }
  });
  const cells = useMemo(() => {
    const out: { pos: [number, number, number]; color: string }[] = [];
    let k = 0;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 0) continue;
          out.push({ pos: [x * 0.46, y * 0.46, z * 0.46], color: RUBIKS_PALETTE[k++ % RUBIKS_PALETTE.length] });
        }
      }
    }
    return out;
  }, []);
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.9, 1.05, 0.8, 16]} />
        <meshStandardMaterial color="#2c1678" roughness={0.35} />
      </mesh>
      <group ref={ref} position={[0, 1.9, 0]} rotation={[0.45, 0.6, 0.25]}>
        {cells.map((c, i) => (
          <mesh key={i} position={c.pos}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color={c.color} roughness={0.22} metalness={0.12} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CrystalCluster({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.15, 0]} rotation={[0.08, 0.2, -0.06]}>
        <coneGeometry args={[0.38, 2.3, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} roughness={0.14} metalness={0.2} />
      </mesh>
      <mesh position={[-0.42, 0.72, 0.22]} rotation={[0.25, 0.5, 0.42]}>
        <coneGeometry args={[0.26, 1.5, 6]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.5} roughness={0.14} metalness={0.2} />
      </mesh>
      <mesh position={[0.4, 0.66, -0.18]} rotation={[-0.22, -0.4, -0.38]}>
        <coneGeometry args={[0.24, 1.35, 6]} />
        <meshStandardMaterial color="#ffe600" emissive="#ffe600" emissiveIntensity={0.45} roughness={0.14} metalness={0.2} />
      </mesh>
    </group>
  );
}

function HotAirBalloon({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.9) * 0.45;
    ref.current.rotation.y = state.clock.elapsedTime * 0.16;
  });
  return (
    <group ref={ref} position={position} scale={1.15}>
      {[
        [0, 0.6, 1.35, "#ff2e93"],
        [0, 1.15, 1.72, "#ffe600"],
        [0, 1.7, 1.68, "#00e5ff"],
        [0, 2.2, 1.25, "#00f5a0"],
      ].map(([x, y, r, color], i) => (
        <mesh key={i} position={[x as number, y as number, 0]}>
          <sphereGeometry args={[r as number, 18, 12]} />
          <meshStandardMaterial color={color as string} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, -1.15, 0]}>
        <boxGeometry args={[0.92, 0.68, 0.92]} />
        <meshStandardMaterial color="#d48a42" roughness={0.85} />
      </mesh>
    </group>
  );
}

function SolarOrrery({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.5;
  });
  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.85, 20, 20]} />
        <meshStandardMaterial color="#ffe600" emissive="#ff9900" emissiveIntensity={1.2} />
      </mesh>
      {([
        [1.65, 0.24, "#00e5ff", 0],
        [2.45, 0.34, "#ff2e93", 1.8],
        [3.35, 0.28, "#00f5a0", 3.6],
        [4.15, 0.22, "#b54bff", 5.0],
      ] as [number, number, string, number][]).map(([dist, r, color, ang], i) => (
        <group key={i} rotation={[0, ang, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[dist, 0.025, 8, 48]} />
            <meshBasicMaterial color={color} transparent opacity={0.45} />
          </mesh>
          <mesh position={[dist, 0, 0]}>
            <sphereGeometry args={[r, 16, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} roughness={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function KnotSculpture({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += Math.min(dt, 0.05) * 0.65;
      ref.current.rotation.x += Math.min(dt, 0.05) * 0.25;
    }
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.92, 1.08, 1.1, 24]} />
        <meshStandardMaterial color="#00e5ff" roughness={0.28} metalness={0.3} />
      </mesh>
      <mesh ref={ref} position={[0, 2.25, 0]}>
        <torusKnotGeometry args={[0.68, 0.2, 96, 18]} />
        <meshStandardMaterial color="#b54bff" emissive="#ff2e93" emissiveIntensity={0.4} metalness={0.75} roughness={0.18} />
      </mesh>
    </group>
  );
}

function BasketballHoop({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 3.7, 12]} />
        <meshStandardMaterial color="#ffffff" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.55, 0.45]}>
        <boxGeometry args={[2.0, 1.35, 0.12]} />
        <meshStandardMaterial color="#c8f6ff" transparent opacity={0.78} roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0, 3.22, 0.88]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.045, 10, 24]} />
        <meshStandardMaterial color="#ff5e1a" emissive="#ff5e1a" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function LowPolyTree({ position, foliageColor }: { position: [number, number, number]; foliageColor: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.18, 0.26, 1.8, 10]} />
        <meshStandardMaterial color="#7d4a26" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.35, 0]}>
        <coneGeometry args={[1.1, 2.1, 7]} />
        <meshStandardMaterial color={foliageColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 3.3, 0]}>
        <coneGeometry args={[0.82, 1.7, 7]} />
        <meshStandardMaterial color="#ffe600" roughness={0.55} />
      </mesh>
    </group>
  );
}

function GoalFrame({ position, rotationY, netTex }: { position: [number, number, number]; rotationY: number; netTex: THREE.CanvasTexture }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.25, -2.1]}>
        <cylinderGeometry args={[0.09, 0.09, 2.5, 12]} />
        <meshStandardMaterial color="#ffffff" metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.25, 2.1]}>
        <cylinderGeometry args={[0.09, 0.09, 2.5, 12]} />
        <meshStandardMaterial color="#ffffff" metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 4.3, 12]} />
        <meshStandardMaterial color="#ffffff" metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh position={[-1.35, 1.25, 0]}>
        <planeGeometry args={[0.02, 2.5]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <mesh position={[-1.35, 1.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4.2, 2.5]} />
        <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.68, 1.25, -2.1]}>
        <planeGeometry args={[1.35, 2.5]} />
        <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.68, 1.25, 2.1]}>
        <planeGeometry args={[1.35, 2.5]} />
        <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.68, 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.35, 4.2]} />
        <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CrowdStands() {
  const spectators = useMemo(() => {
    const out: { pos: [number, number, number]; color: string; phase: number }[] = [];
    const colors = ["#ff2e93", "#00e5ff", "#ffe600", "#00f5a0", "#ff7b00", "#b54bff", "#ffffff"];
    for (let row = 0; row < 4; row++) {
      for (let i = -9; i <= 9; i++) {
        if ((i + row) % 3 === 0) continue;
        out.push({
          pos: [i * 1.15, 0.9 + row * 0.92, -21.2 - row * 1.15],
          color: colors[(Math.abs(i * 7 + row * 3)) % colors.length],
          phase: i * 0.7 + row * 1.1,
        });
      }
    }
    return out;
  }, []);

  const crowdRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!crowdRef.current) return;
    const t = state.clock.elapsedTime;
    crowdRef.current.children.forEach((child, idx) => {
      const s = spectators[idx];
      if (!s) return;
      child.position.y = s.pos[1] + Math.max(0, Math.sin(t * 3.4 + s.phase)) * 0.24;
    });
  });

  return (
    <group>
      {[0, 1, 2, 3].map((row) => (
        <mesh key={row} position={[0, 0.35 + row * 0.85, -21.2 - row * 1.15]}>
          <boxGeometry args={[26, 0.7 + row * 0.15, 1.2]} />
          <meshStandardMaterial color={["#2e1878", "#3b1b94", "#1b5878", "#5b1c8a"][row]} roughness={0.6} />
        </mesh>
      ))}
      <group ref={crowdRef}>
        {spectators.map((s, i) => (
          <mesh key={i} position={s.pos}>
            <capsuleGeometry args={[0.2, 0.42, 6, 8]} />
            <meshStandardMaterial color={s.color} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function FloatingConfetti() {
  const geo = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#ff2e93"),
      new THREE.Color("#00e5ff"),
      new THREE.Color("#ffe600"),
      new THREE.Color("#00f5a0"),
      new THREE.Color("#ff7b00"),
      new THREE.Color("#b54bff"),
    ];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 3 + 1) - 0.5) * 34;
      positions[i * 3 + 1] = 2 + seededUnit(i * 3 + 2) * 11;
      positions[i * 3 + 2] = -20 + seededUnit(i * 3 + 3) * 34;
      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += Math.min(dt, 0.05) * 0.04;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.28} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

function WalkthroughWorld({
  targetIdx,
  scrollMix,
  reduce,
  manualOffset,
}: {
  targetIdx: number | null;
  scrollMix: React.MutableRefObject<number>;
  reduce: boolean;
  manualOffset: React.MutableRefObject<{ x: number; z: number }>;
}) {
  const { camera, pointer } = useThree();
  const ballRef = useRef<THREE.Mesh>(null);
  const currentPos = useRef(new THREE.Vector3(...WAYPOINTS[0].pos));
  const currentLook = useRef(new THREE.Vector3(...WAYPOINTS[0].look));
  const desiredPos = useRef(new THREE.Vector3(...WAYPOINTS[0].pos));
  const desiredLook = useRef(new THREE.Vector3(...WAYPOINTS[0].look));

  const textures = useMemo(() => {
    return {
      pitch: createPitchTexture(),
      ball: createBallTexture(),
      scoreboard: createScoreboardTexture(),
      arcade: createArcadeScreenTexture(),
      net: createGoalNetTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.pitch.dispose();
      textures.ball.dispose();
      textures.scoreboard.dispose();
      textures.arcade.dispose();
      textures.net.dispose();
    };
  }, [textures]);

  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    if (ballRef.current && !reduce) {
      ballRef.current.rotation.y += step * 0.9;
      ballRef.current.rotation.x += step * 0.35;
      ballRef.current.position.y = 1.45 + Math.abs(Math.sin(state.clock.elapsedTime * 2.4)) * 1.15;
    }

    if (targetIdx !== null) {
      const wp = WAYPOINTS[targetIdx];
      desiredPos.current.set(wp.pos[0], wp.pos[1], wp.pos[2]);
      desiredLook.current.set(wp.look[0], wp.look[1], wp.look[2]);
    } else {
      const maxSeg = WAYPOINTS.length - 1;
      const t = Math.max(0, Math.min(1, scrollMix.current)) * maxSeg;
      const i0 = Math.min(maxSeg - 1, Math.floor(t));
      const f = t - i0;
      const ease = f * f * (3 - 2 * f);
      const a = WAYPOINTS[i0];
      const b = WAYPOINTS[i0 + 1];
      desiredPos.current.set(
        THREE.MathUtils.lerp(a.pos[0], b.pos[0], ease),
        THREE.MathUtils.lerp(a.pos[1], b.pos[1], ease),
        THREE.MathUtils.lerp(a.pos[2], b.pos[2], ease),
      );
      desiredLook.current.set(
        THREE.MathUtils.lerp(a.look[0], b.look[0], ease),
        THREE.MathUtils.lerp(a.look[1], b.look[1], ease),
        THREE.MathUtils.lerp(a.look[2], b.look[2], ease),
      );
    }

    const px = reduce ? 0 : pointer.x * 1.15;
    const py = reduce ? 0 : pointer.y * 0.55;
    const basePosX = desiredPos.current.x + px * 0.4;
    const clampedPosX = Math.max(-16.5, Math.min(16.5, basePosX + manualOffset.current.x));
    const appliedOffsetX = clampedPosX - basePosX;
    desiredPos.current.x = clampedPosX;
    desiredPos.current.z = Math.max(-19, Math.min(24, desiredPos.current.z + manualOffset.current.z));
    desiredLook.current.x += appliedOffsetX * 0.5 + px * 1.6;
    desiredLook.current.y += py;

    const k = reduce ? 1 : 1 - Math.exp(-step * 5.2);
    currentPos.current.lerp(desiredPos.current, k);
    currentLook.current.lerp(desiredLook.current, k);
    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);
  });

  return (
    <>
      <color attach="background" args={["#180b45"]} />
      <fog attach="fog" args={["#180b45", 32, 68]} />

      <ambientLight intensity={0.95} color="#ffffff" />
      <directionalLight position={[12, 18, 16]} intensity={1.7} color="#fff6d6" />
      <pointLight position={[0, 8, -10]} intensity={35} distance={42} color="#00e5ff" />
      <pointLight position={[-12, 6, -8]} intensity={28} distance={30} color="#ff2e93" />
      <pointLight position={[12, 6, -8]} intensity={28} distance={30} color="#ffe600" />
      <pointLight position={[0, 5, 11]} intensity={22} distance={24} color="#00f5a0" />

      {/* Outer Sunny Lawn Apron */}
      <mesh position={[0, -0.05, 18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[56, 26]} />
        <meshStandardMaterial color="#1fd15a" roughness={0.85} />
      </mesh>
      {/* Stone Stepping Pathway straight into the house */}
      {[18.2, 16.0, 13.8, 11.4, 9.0, 6.6].map((z, i) => (
        <mesh key={i} position={[0, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 1.65]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#ffe600" : "#ff9ce0"} roughness={0.75} />
        </mesh>
      ))}

      {/* Exterior Decorative Colorful Trees beside house */}
      <LowPolyTree position={[-10.5, 0, 16.2]} foliageColor="#00f5a0" />
      <LowPolyTree position={[10.5, 0, 16.2]} foliageColor="#ff4fa3" />
      <LowPolyTree position={[-15.2, 0, 19.4]} foliageColor="#00e5ff" />
      <LowPolyTree position={[15.2, 0, 19.4]} foliageColor="#ff7b00" />

      {/* Front House Facade with WIDE OPEN Walk-Through Doorway */}
      <group position={[0, 0, 12]}>
        {/* Left & Right Walls flanking doorway x: -3.2..3.2 */}
        <mesh position={[-10.6, 5.2, 0]}>
          <boxGeometry args={[14.8, 10.4, 1.1]} />
          <meshStandardMaterial color="#ff5ea8" roughness={0.55} />
        </mesh>
        <mesh position={[10.6, 5.2, 0]}>
          <boxGeometry args={[14.8, 10.4, 1.1]} />
          <meshStandardMaterial color="#00d2ff" roughness={0.55} />
        </mesh>
        {/* Header wall above doorway */}
        <mesh position={[0, 8.3, 0]}>
          <boxGeometry args={[6.4, 4.2, 1.1]} />
          <meshStandardMaterial color="#ffe600" roughness={0.48} />
        </mesh>
        {/* Gable Roof Overhang */}
        <mesh position={[-9.2, 12.2, 0.2]} rotation={[0, 0, 0.34]}>
          <boxGeometry args={[21.5, 0.8, 3.6]} />
          <meshStandardMaterial color="#ff3d68" roughness={0.42} />
        </mesh>
        <mesh position={[9.2, 12.2, 0.2]} rotation={[0, 0, -0.34]}>
          <boxGeometry args={[21.5, 0.8, 3.6]} />
          <meshStandardMaterial color="#ff3d68" roughness={0.42} />
        </mesh>
        {/* Glowing Porch Windows */}
        {[-9.2, 9.2].map((wx, i) => (
          <group key={i} position={[wx, 5.1, 0.62]}>
            <mesh>
              <boxGeometry args={[3.4, 2.8, 0.18]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <planeGeometry args={[2.9, 2.3]} />
              <meshStandardMaterial color="#ffe600" emissive="#ffb300" emissiveIntensity={1.1} />
            </mesh>
          </group>
        ))}
        {/* Neon Doorway Archway Portal */}
        <mesh position={[-3.2, 3.1, 0.6]}>
          <boxGeometry args={[0.35, 6.2, 0.35]} />
          <meshStandardMaterial color="#00f5a0" emissive="#00f5a0" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[3.2, 3.1, 0.6]}>
          <boxGeometry args={[0.35, 6.2, 0.35]} />
          <meshStandardMaterial color="#00f5a0" emissive="#00f5a0" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, 6.2, 0.6]}>
          <boxGeometry args={[6.75, 0.38, 0.35]} />
          <meshStandardMaterial color="#ffe600" emissive="#ffe600" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Rainbow Portal Entry Hall Arches */}
      {[10.2, 7.8, 5.4].map((z, i) => (
        <mesh key={i} position={[0, 0.2, z]}>
          <torusGeometry args={[4.4, 0.18, 12, 36, Math.PI]} />
          <meshStandardMaterial
            color={["#ff2e93", "#ffe600", "#00e5ff"][i]}
            emissive={["#ff2e93", "#ffe600", "#00e5ff"][i]}
            emissiveIntensity={1.1}
          />
        </mesh>
      ))}
      <CrystalCluster position={[-4.9, 0, 6.5]} color="#ff2e93" />
      <CrystalCluster position={[4.9, 0, 6.5]} color="#b54bff" />

      {/* Indoor Arena Floor & Colored Side Walls */}
      <mesh position={[0, -0.02, -9.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#1d0d4e" roughness={0.62} />
      </mesh>
      <mesh position={[-19.5, 7, -8]}>
        <boxGeometry args={[1, 14, 42]} />
        <meshStandardMaterial color="#2a1170" roughness={0.7} />
      </mesh>
      <mesh position={[19.5, 7, -8]}>
        <boxGeometry args={[1, 14, 42]} />
        <meshStandardMaterial color="#0f3e6e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 7, -27.5]}>
        <boxGeometry args={[40, 14, 1]} />
        <meshStandardMaterial color="#3c116b" roughness={0.7} />
      </mesh>

      {/* FOOTBALL PITCH */}
      <mesh position={[0, 0.03, -10.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 15]} />
        <meshStandardMaterial map={textures.pitch} roughness={0.65} />
      </mesh>

      {/* Vibrant Rainbow Perimeter LED Boards */}
      {[-9, -3, 3, 9].map((bx, i) => (
        <mesh key={i} position={[bx, 0.42, -18.2]}>
          <boxGeometry args={[5.8, 0.82, 0.25]} />
          <meshStandardMaterial
            color={["#ff2e93", "#ffe600", "#00e5ff", "#00f5a0"][i]}
            emissive={["#ff2e93", "#ffe600", "#00e5ff", "#00f5a0"][i]}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}
      {[-14.5, -10.5, -6.5].map((bz, i) => (
        <group key={i}>
          <mesh position={[-12.25, 0.42, bz]}>
            <boxGeometry args={[0.25, 0.82, 3.6]} />
            <meshStandardMaterial
              color={["#00e5ff", "#ff7b00", "#b54bff"][i]}
              emissive={["#00e5ff", "#ff7b00", "#b54bff"][i]}
              emissiveIntensity={0.5}
            />
          </mesh>
          <mesh position={[12.25, 0.42, bz]}>
            <boxGeometry args={[0.25, 0.82, 3.6]} />
            <meshStandardMaterial
              color={["#ffe600", "#ff2e93", "#00f5a0"][i]}
              emissive={["#ffe600", "#ff2e93", "#00f5a0"][i]}
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Two Football Goals */}
      <GoalFrame position={[-11.8, 0, -10.5]} rotationY={0} netTex={textures.net} />
      <GoalFrame position={[11.8, 0, -10.5]} rotationY={Math.PI} netTex={textures.net} />

      {/* Bouncing Giant Soccer Ball */}
      <mesh ref={ballRef} position={[0, 1.45, -10.5]}>
        <sphereGeometry args={[0.92, 28, 28]} />
        <meshStandardMaterial map={textures.ball} roughness={0.28} metalness={0.08} />
      </mesh>

      {/* Corner Flags */}
      {([
        [-11.8, -17.8, "#ff2e93"],
        [11.8, -17.8, "#ffe600"],
        [-11.8, -3.2, "#00e5ff"],
        [11.8, -3.2, "#ff7b00"],
      ] as [number, number, string][]).map(([cx, cz, col], i) => (
        <group key={i} position={[cx, 0, cz]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.28, 1.38, 0]}>
            <boxGeometry args={[0.56, 0.34, 0.04]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Crowd Stands & Cheering Spectators */}
      <CrowdStands />

      {/* Giant Suspended Jumbotron Scoreboard */}
      <group position={[0, 7.6, -19.8]}>
        <mesh>
          <boxGeometry args={[9.4, 4.1, 0.48]} />
          <meshStandardMaterial color="#ff2e93" emissive="#6d00a8" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.28]}>
          <planeGeometry args={[8.8, 3.65]} />
          <meshBasicMaterial map={textures.scoreboard} />
        </mesh>
      </group>

      {/* HUGE VARIETY OF COLORFUL 3D MODELS INSIDE */}
      <RideOnMower position={[-15.2, 0, -4.2]} />
      <ChampionshipTrophy position={[-15.2, 0, -10.4]} />
      <ArcadeCabinet position={[-15.4, 0, -15.6]} screenTex={textures.arcade} />
      <Boombox position={[-14.6, 0, -0.5]} />
      <IceCreamCone position={[-10.2, 0, 1.8]} />
      <RubiksCube position={[-6.8, 0, -19.5]} />
      <BasketballHoop position={[7.0, 0, -19.5]} />

      {/* East Showroom Side */}
      <group position={[15.6, 0, -1.8]} rotation={[0, -2.1, 0]} scale={1.1}>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[2.35, 2.5, 0.32, 32]} />
          <meshStandardMaterial color="#00e5ff" emissive="#0088cc" emissiveIntensity={0.45} />
        </mesh>
        <group position={[0, 0.32, 0]}>
          <ExampleSportsCar color="#ff2e93" />
        </group>
      </group>
      <KnotSculpture position={[15.2, 0, -9.2]} />
      <RocketShip position={[15.2, 0.6, -15.2]} />
      <RobotMascot position={[10.5, 0, 1.6]} />

      {/* Overhead Floating Models */}
      <HotAirBalloon position={[-8.2, 9.6, -10.8]} />
      <SolarOrrery position={[8.6, 9.4, -11.5]} />
      <FloatingConfetti />
    </>
  );
}

export default function HouseWalkthrough3D() {
  const reduce = useReducedMotion() ?? false;
  const webgl = useMemo(() => canUseWebGL(), []);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollMix = useRef(0);
  const manualOffset = useRef({ x: 0, z: 0 });
  const [inView, setInView] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [activeLabelIdx, setActiveLabelIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const selectedIdxRef = useRef<number | null>(null);

  useEffect(() => {
    activeIdxRef.current = activeLabelIdx;
  }, [activeLabelIdx]);

  useEffect(() => {
    selectedIdxRef.current = selectedIdx;
  }, [selectedIdx]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const off = scrollYProgress.on("change", (v) => {
      scrollMix.current = v;
      if (selectedIdx === null) {
        const idx = Math.min(WAYPOINTS.length - 1, Math.round(v * (WAYPOINTS.length - 1)));
        setActiveLabelIdx(idx);
      }
    });
    return off;
  }, [scrollYProgress, selectedIdx]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "150px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
        return;
      }
      const step = 1.15;
      const basePos = WAYPOINTS[selectedIdxRef.current ?? activeIdxRef.current].pos;
      const minX = -16.5 - basePos[0];
      const maxX = 16.5 - basePos[0];
      const minZ = -19 - basePos[2];
      const maxZ = 24 - basePos[2];
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if (e.key === "ArrowUp") e.preventDefault();
        manualOffset.current.z = Math.max(minZ, Math.min(maxZ, manualOffset.current.z - step));
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        if (e.key === "ArrowDown") e.preventDefault();
        manualOffset.current.z = Math.max(minZ, Math.min(maxZ, manualOffset.current.z + step));
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        if (e.key === "ArrowLeft") e.preventDefault();
        manualOffset.current.x = Math.max(minX, Math.min(maxX, manualOffset.current.x - step));
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        if (e.key === "ArrowRight") e.preventDefault();
        manualOffset.current.x = Math.max(minX, Math.min(maxX, manualOffset.current.x + step));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView]);

  const selectWaypoint = (index: number) => {
    manualOffset.current.x = 0;
    manualOffset.current.z = 0;
    setSelectedIdx(index);
    setActiveLabelIdx(index);
  };

  const stepWaypoint = (delta: number) => {
    const next = (activeLabelIdx + delta + WAYPOINTS.length) % WAYPOINTS.length;
    selectWaypoint(next);
  };

  const current = WAYPOINTS[activeLabelIdx];

  return (
    <section
      ref={trackRef}
      aria-label="3D House Walkthrough"
      className="relative bg-transparent text-foreground lg:h-[260svh]"
    >
      <div className="py-[clamp(2.5rem,5vw,4rem)] lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-[clamp(4.5rem,6vw,5.5rem)]">
        <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1rem,2vw,1.5rem)]">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff2e93] via-[#ffe600] to-[#00e5ff] px-3.5 py-1 text-[length:var(--text-label)] font-semibold text-[#12082e]"
              >
                <Footprints className="size-4" strokeWidth={2} />
                <span>Step Inside the 3D House</span>
              </motion.div>
              <MakroTitle
                text="Walk into a stadium full of 3D surprises"
                className="max-w-[20ch] text-[length:var(--text-h1)] font-medium leading-[1.1] tracking-[var(--heading-tracking)] text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous room"
                onClick={() => stepWaypoint(-1)}
                className="grid size-11 cursor-pointer place-items-center rounded-full bg-card text-white ring-1 ring-border transition-transform hover:scale-105 hover:bg-secondary hover:text-[#12082e]"
              >
                <ArrowLeft className="size-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                aria-label="Next room"
                onClick={() => stepWaypoint(1)}
                className="grid size-11 cursor-pointer place-items-center rounded-full bg-accent text-accent-foreground transition-transform hover:scale-105"
              >
                <ArrowRight className="size-5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className="relative h-[58svh] min-h-[360px] w-full overflow-hidden rounded-[var(--radius-card)] bg-[#180b45] shadow-[0_2rem_4.5rem_-1.25rem_rgba(255,46,147,0.45)] ring-2 ring-[#00e5ff]/45 lg:h-[min(64svh,36rem)]"
          >
            {webgl ? (
              <ModelErrorBoundary
                fallback={
                  <div className="flex size-full flex-col items-center justify-center p-6 text-center text-white">
                    <Sparkles className="mb-3 size-8 text-accent" />
                    <p className="text-[length:var(--text-body-lg)]">3D walkthrough is unavailable on this browser.</p>
                  </div>
                }
              >
                <Canvas
                  frameloop={inView ? "always" : "never"}
                  dpr={[1, 1.5]}
                  camera={{ position: WAYPOINTS[0].pos, fov: 50, near: 0.2, far: 120 }}
                  gl={{ antialias: true, powerPreference: "high-performance" }}
                  style={{ width: "100%", height: "100%", display: "block" }}
                >
                  <WalkthroughWorld
                    targetIdx={selectedIdx}
                    scrollMix={scrollMix}
                    reduce={reduce}
                    manualOffset={manualOffset}
                  />
                </Canvas>
              </ModelErrorBoundary>
            ) : (
              <div className="flex size-full flex-col items-center justify-center p-6 text-center text-white">
                <Sparkles className="mb-3 size-8 text-accent" />
                <p className="text-[length:var(--text-body-lg)]">Enable WebGL to walk through the 3D house and football pitch.</p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-[#12082e]/90 via-[#12082e]/45 to-transparent p-[clamp(0.875rem,2vw,1.35rem)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: current.accent }}
                  />
                  <p className="text-[length:var(--text-small)] font-semibold text-white">
                    {current.label}
                  </p>
                  <p className="hidden text-[length:var(--text-small)] text-white/80 sm:inline">
                    — {current.caption}
                  </p>
                </div>
                {selectedIdx !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      manualOffset.current.x = 0;
                      manualOffset.current.z = 0;
                      setSelectedIdx(null);
                    }}
                    className="pointer-events-auto cursor-pointer rounded-full bg-white/15 px-3 py-1 text-[0.75rem] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25"
                  >
                    Follow scroll
                  </button>
                )}
              </div>

              <div className="pointer-events-auto hidden flex-wrap gap-1.5 sm:flex">
                {WAYPOINTS.map((wp, idx) => {
                  const active = idx === activeLabelIdx;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => selectWaypoint(idx)}
                      style={active ? { backgroundColor: wp.accent, color: "#12082e" } : undefined}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-[0.75rem] font-semibold transition-all ${
                        active
                          ? "scale-[1.03] shadow-[0_0_16px_rgba(255,255,255,0.35)]"
                          : "bg-white/12 text-white backdrop-blur-md hover:bg-white/22"
                      }`}
                    >
                      {wp.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:hidden">
            {WAYPOINTS.map((wp, idx) => {
              const active = idx === activeLabelIdx;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => selectWaypoint(idx)}
                  style={active ? { backgroundColor: wp.accent, color: "#12082e" } : undefined}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[0.75rem] font-semibold transition-all ${
                    active
                      ? "scale-[1.03] shadow-[0_0_16px_rgba(255,255,255,0.35)]"
                      : "bg-white/12 text-white backdrop-blur-md hover:bg-white/22"
                  }`}
                >
                  {wp.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
