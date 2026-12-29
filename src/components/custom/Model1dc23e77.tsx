/* eslint-disable */
import { useMemo } from 'react';
import * as THREE from 'three';

function applyWorldBoxUVs(geometry: THREE.BufferGeometry, scaleU = 1, scaleV = 1): THREE.BufferGeometry {
  const geo = geometry.index ? geometry.toNonIndexed() : geometry;
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    let u = 0;
    let v = 0;
    if (ny >= nx && ny >= nz) {
      u = x * scaleU;
      v = z * scaleV;
    } else if (nx >= nz) {
      u = z * scaleU;
      v = y * scaleV;
    } else {
      u = x * scaleU;
      v = y * scaleV;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function applyRoofSlopeUVs(
  geometry: THREE.BufferGeometry,
  ridgeAxis: 'x' | 'z',
  yPeak: number,
  scaleAlong = 1.2,
  scaleDown = 1.5
): THREE.BufferGeometry {
  const geo = geometry.index ? geometry.toNonIndexed() : geometry;
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const along = ridgeAxis === 'x' ? x : z;
    const across = Math.abs(ridgeAxis === 'x' ? z : x);
    const dy = yPeak - y;
    const slopeDist = Math.sqrt(across * across + dy * dy);
    uvs[i * 2] = along * scaleAlong;
    uvs[i * 2 + 1] = slopeDist * scaleDown;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createGableWallGeo(
  halfSpan: number,
  yBottom: number,
  yEave: number,
  yPeak: number,
  length: number,
  ridgeAxis: 'x' | 'z'
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, yBottom);
  shape.lineTo(halfSpan, yBottom);
  shape.lineTo(halfSpan, yEave);
  shape.lineTo(0, yPeak);
  shape.lineTo(-halfSpan, yEave);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
  });

  if (ridgeAxis === 'x') {
    extrude.rotateY(Math.PI / 2);
    extrude.translate(-length / 2, 0, 0);
  } else {
    extrude.translate(0, 0, -length / 2);
  }

  return applyWorldBoxUVs(extrude, 0.8, 1.4);
}

function createGableRoofGeo(
  halfSpan: number,
  yEave: number,
  yPeak: number,
  length: number,
  overSpan: number,
  thickness: number,
  ridgeAxis: 'x' | 'z',
  isShingle: boolean
): THREE.BufferGeometry {
  const slope = (yPeak - yEave) / halfSpan;
  const totalHalf = halfSpan + overSpan;
  const eaveY = yPeak - slope * totalHalf;

  const shape = new THREE.Shape();
  shape.moveTo(0, yPeak);
  shape.lineTo(-totalHalf, eaveY);
  shape.lineTo(-totalHalf, eaveY + thickness);
  shape.lineTo(0, yPeak + thickness);
  shape.lineTo(totalHalf, eaveY + thickness);
  shape.lineTo(totalHalf, eaveY);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
  });

  if (ridgeAxis === 'x') {
    extrude.rotateY(Math.PI / 2);
    extrude.translate(-length / 2, 0, 0);
  } else {
    extrude.translate(0, 0, -length / 2);
  }

  if (isShingle) {
    return applyRoofSlopeUVs(extrude, ridgeAxis, yPeak + thickness, 1.1, 1.4);
  }
  return applyWorldBoxUVs(extrude, 1, 1);
}

function useHouseMaterials() {
  return useMemo(() => {
    // 1. Horizontal Clapboard Siding Texture
    const sidingCanvas = document.createElement('canvas');
    sidingCanvas.width = 512;
    sidingCanvas.height = 512;
    const sCtx = sidingCanvas.getContext('2d')!;
    const boards = 8;
    const boardH = sidingCanvas.height / boards;
    for (let i = 0; i < boards; i++) {
      const y = i * boardH;
      const grad = sCtx.createLinearGradient(0, y, 0, y + boardH);
      grad.addColorStop(0, '#cfc7b8');
      grad.addColorStop(0.14, '#ebe5d8');
      grad.addColorStop(0.88, '#e5decfe0');
      grad.addColorStop(1, '#f4efe4');
      sCtx.fillStyle = '#e7e0d2';
      sCtx.fillRect(0, y, 512, boardH);
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, y, 512, boardH);

      sCtx.fillStyle = 'rgba(90, 80, 65, 0.22)';
      sCtx.fillRect(0, y, 512, 3);
      for (let g = 0; g < 12; g++) {
        sCtx.fillStyle = g % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(120,105,85,0.04)';
        sCtx.fillRect(0, y + ((g * 5) % boardH), 512, 1.5);
      }
    }
    const sidingTex = new THREE.CanvasTexture(sidingCanvas);
    sidingTex.wrapS = THREE.RepeatWrapping;
    sidingTex.wrapT = THREE.RepeatWrapping;
    sidingTex.colorSpace = THREE.SRGBColorSpace;

    const sidingBumpCanvas = document.createElement('canvas');
    sidingBumpCanvas.width = 256;
    sidingBumpCanvas.height = 256;
    const sbCtx = sidingBumpCanvas.getContext('2d')!;
    const bH = 256 / boards;
    for (let i = 0; i < boards; i++) {
      const y = i * bH;
      const grad = sbCtx.createLinearGradient(0, y, 0, y + bH);
      grad.addColorStop(0, '#303030');
      grad.addColorStop(0.12, '#909090');
      grad.addColorStop(1, '#f0f0f0');
      sbCtx.fillStyle = grad;
      sbCtx.fillRect(0, y, 256, bH);
    }
    const sidingBump = new THREE.CanvasTexture(sidingBumpCanvas);
    sidingBump.wrapS = THREE.RepeatWrapping;
    sidingBump.wrapT = THREE.RepeatWrapping;

    // 2. Architectural Roof Shingles Texture
    const roofCanvas = document.createElement('canvas');
    roofCanvas.width = 512;
    roofCanvas.height = 512;
    const rCtx = roofCanvas.getContext('2d')!;
    rCtx.fillStyle = '#2a2e34';
    rCtx.fillRect(0, 0, 512, 512);
    const rows = 10;
    const cols = 8;
    const rH = 512 / rows;
    const cW = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = 38 + ((r * 17 + c * 31) % 18);
        rCtx.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 8})`;
        rCtx.fillRect(c * cW + offset + 2, r * rH + 2, cW - 3, rH - 3);
        rCtx.fillStyle = 'rgba(0,0,0,0.35)';
        rCtx.fillRect(c * cW + offset, r * rH + rH - 3, cW, 3);
      }
    }
    const roofTex = new THREE.CanvasTexture(roofCanvas);
    roofTex.wrapS = THREE.RepeatWrapping;
    roofTex.wrapT = THREE.RepeatWrapping;
    roofTex.colorSpace = THREE.SRGBColorSpace;

    // 3. Stone Foundation Ashlar Texture
    const stoneCanvas = document.createElement('canvas');
    stoneCanvas.width = 512;
    stoneCanvas.height = 256;
    const stCtx = stoneCanvas.getContext('2d')!;
    stCtx.fillStyle = '#9a968e';
    stCtx.fillRect(0, 0, 512, 256);
    const sRows = 4;
    const sCols = 6;
    const sh = 256 / sRows;
    const sw = 512 / sCols;
    for (let r = 0; r < sRows; r++) {
      const off = (r % 2) * (sw * 0.5);
      for (let c = -1; c <= sCols; c++) {
        const v = 172 + ((r * 23 + c * 19) % 24);
        stCtx.fillStyle = `rgb(${v}, ${v - 3}, ${v - 9})`;
        stCtx.fillRect(c * sw + off + 3, r * sh + 3, sw - 6, sh - 6);
      }
    }
    const stoneTex = new THREE.CanvasTexture(stoneCanvas);
    stoneTex.wrapS = THREE.RepeatWrapping;
    stoneTex.wrapT = THREE.RepeatWrapping;
    stoneTex.repeat.set(3, 1.5);
    stoneTex.colorSpace = THREE.SRGBColorSpace;

    // 4. Brick Chimney Texture
    const brickCanvas = document.createElement('canvas');
    brickCanvas.width = 256;
    brickCanvas.height = 256;
    const bCtx = brickCanvas.getContext('2d')!;
    bCtx.fillStyle = '#cbbba8';
    bCtx.fillRect(0, 0, 256, 256);
    const bRows = 8;
    const bCols = 4;
    const brH = 256 / bRows;
    const brW = 256 / bCols;
    for (let r = 0; r < bRows; r++) {
      const off = (r % 2) * (brW * 0.5);
      for (let c = -1; c <= bCols; c++) {
        const red = 138 + ((r * 13 + c * 29) % 32);
        const grn = 68 + ((r * 7 + c * 11) % 18);
        const blu = 52 + ((r * 5 + c * 17) % 14);
        bCtx.fillStyle = `rgb(${red}, ${grn}, ${blu})`;
        bCtx.fillRect(c * brW + off + 2.5, r * brH + 2.5, brW - 5, brH - 5);
      }
    }
    const brickTex = new THREE.CanvasTexture(brickCanvas);
    brickTex.wrapS = THREE.RepeatWrapping;
    brickTex.wrapT = THREE.RepeatWrapping;
    brickTex.repeat.set(2, 5);
    brickTex.colorSpace = THREE.SRGBColorSpace;

    // 5. Freshly Mowed Striped Lawn Texture
    const lawnCanvas = document.createElement('canvas');
    lawnCanvas.width = 512;
    lawnCanvas.height = 512;
    const lCtx = lawnCanvas.getContext('2d')!;
    const stripes = 12;
    const strW = 512 / stripes;
    for (let s = 0; s < stripes; s++) {
      lCtx.fillStyle = s % 2 === 0 ? '#468332' : '#53943c';
      lCtx.fillRect(s * strW, 0, strW, 512);
    }
    for (let i = 0; i < 6500; i++) {
      const gx = (i * 73) % 512;
      const gy = (i * 137) % 512;
      lCtx.fillStyle = i % 3 === 0 ? 'rgba(35,70,22,0.22)' : 'rgba(120,185,75,0.18)';
      lCtx.fillRect(gx, gy, 2, 3);
    }
    const lawnTex = new THREE.CanvasTexture(lawnCanvas);
    lawnTex.wrapS = THREE.RepeatWrapping;
    lawnTex.wrapT = THREE.RepeatWrapping;
    lawnTex.repeat.set(2, 2);
    lawnTex.colorSpace = THREE.SRGBColorSpace;

    // 6. Stone Paver Driveway & Walkway Texture
    const paverCanvas = document.createElement('canvas');
    paverCanvas.width = 256;
    paverCanvas.height = 256;
    const pCtx = paverCanvas.getContext('2d')!;
    pCtx.fillStyle = '#8b8882';
    pCtx.fillRect(0, 0, 256, 256);
    const pRows = 8;
    const pCols = 4;
    const pH = 256 / pRows;
    const pW = 256 / pCols;
    for (let r = 0; r < pRows; r++) {
      const off = (r % 2) * (pW * 0.5);
      for (let c = -1; c <= pCols; c++) {
        const tone = 182 + ((r * 19 + c * 23) % 24);
        pCtx.fillStyle = `rgb(${tone}, ${tone - 3}, ${tone - 7})`;
        pCtx.fillRect(c * pW + off + 2, r * pH + 2, pW - 4, pH - 4);
      }
    }
    const paverTex = new THREE.CanvasTexture(paverCanvas);
    paverTex.wrapS = THREE.RepeatWrapping;
    paverTex.wrapT = THREE.RepeatWrapping;
    paverTex.repeat.set(3, 4);
    paverTex.colorSpace = THREE.SRGBColorSpace;

    // 7. Warm Oak Wood Texture
    const oakCanvas = document.createElement('canvas');
    oakCanvas.width = 256;
    oakCanvas.height = 256;
    const oCtx = oakCanvas.getContext('2d')!;
    oCtx.fillStyle = '#996236';
    oCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i++) {
      const y = i * 4;
      oCtx.fillStyle = i % 2 === 0 ? 'rgba(65,35,14,0.18)' : 'rgba(215,155,95,0.14)';
      oCtx.fillRect(0, y, 256, 2);
    }
    const oakTex = new THREE.CanvasTexture(oakCanvas);
    oakTex.wrapS = THREE.RepeatWrapping;
    oakTex.wrapT = THREE.RepeatWrapping;
    oakTex.colorSpace = THREE.SRGBColorSpace;

    return {
      siding: new THREE.MeshStandardMaterial({
        name: 'houseClapboardSiding',
        map: sidingTex,
        bumpMap: sidingBump,
        bumpScale: 0.025,
        roughness: 0.65,
      }),
      trimWhite: new THREE.MeshStandardMaterial({
        name: 'architecturalWhiteTrim',
        color: '#f7f6f2',
        roughness: 0.42,
      }),
      roofShingle: new THREE.MeshStandardMaterial({
        name: 'charcoalRoofShingles',
        map: roofTex,
        bumpMap: roofTex,
        bumpScale: 0.03,
        roughness: 0.78,
      }),
      foundationStone: new THREE.MeshStandardMaterial({
        name: 'limestoneFoundation',
        map: stoneTex,
        bumpMap: stoneTex,
        bumpScale: 0.02,
        roughness: 0.85,
      }),
      concrete: new THREE.MeshStandardMaterial({
        name: 'porchConcreteSlab',
        color: '#d4d0c8',
        roughness: 0.82,
      }),
      pavers: new THREE.MeshStandardMaterial({
        name: 'drivewayStonePavers',
        map: paverTex,
        bumpMap: paverTex,
        bumpScale: 0.015,
        roughness: 0.8,
      }),
      brick: new THREE.MeshStandardMaterial({
        name: 'chimneyBrickwork',
        map: brickTex,
        bumpMap: brickTex,
        bumpScale: 0.025,
        roughness: 0.85,
      }),
      terracotta: new THREE.MeshStandardMaterial({
        name: 'chimneyTerracottaPot',
        color: '#b85d3b',
        roughness: 0.7,
      }),
      oakWood: new THREE.MeshStandardMaterial({
        name: 'warmOakTimber',
        map: oakTex,
        roughness: 0.52,
      }),
      windowGlass: new THREE.MeshPhysicalMaterial({
        name: 'reflectiveWindowGlass',
        color: '#223548',
        roughness: 0.08,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      windowWarmGlow: new THREE.MeshStandardMaterial({
        name: 'interiorCurtainBacking',
        color: '#dcd2be',
        emissive: '#594425',
        emissiveIntensity: 0.25,
        roughness: 0.9,
      }),
      shutterSlate: new THREE.MeshStandardMaterial({
        name: 'windowLouvreShutter',
        color: '#3a4c5a',
        roughness: 0.55,
      }),
      gutterMetal: new THREE.MeshStandardMaterial({
        name: 'darkMetalGutter',
        color: '#2b2f35',
        roughness: 0.4,
        metalness: 0.65,
      }),
      brassHardware: new THREE.MeshStandardMaterial({
        name: 'brassDoorHardware',
        color: '#d4a84f',
        roughness: 0.25,
        metalness: 0.88,
      }),
      lanternGlow: new THREE.MeshStandardMaterial({
        name: 'porchLanternBulb',
        color: '#fff3d1',
        emissive: '#ffbe55',
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
      lawnGrass: new THREE.MeshStandardMaterial({
        name: 'manicuredMowedLawn',
        map: lawnTex,
        bumpMap: lawnTex,
        bumpScale: 0.015,
        roughness: 0.88,
      }),
      soilPlinth: new THREE.MeshStandardMaterial({
        name: 'gardenPlotCurbEdge',
        color: '#6b675e',
        roughness: 0.9,
      }),
      mulchSoil: new THREE.MeshStandardMaterial({
        name: 'flowerbedBarkMulch',
        color: '#463222',
        roughness: 0.95,
      }),
      hedgeGreen: new THREE.MeshStandardMaterial({
        name: 'boxwoodShrubFoliage',
        color: '#2e5e24',
        roughness: 0.82,
      }),
      treeLeaves: new THREE.MeshStandardMaterial({
        name: 'yardTreeCanopy',
        color: '#3f762b',
        roughness: 0.8,
      }),
      treeBark: new THREE.MeshStandardMaterial({
        name: 'yardTreeTrunkBark',
        color: '#5c4635',
        roughness: 0.9,
      }),
      flowerBlue: new THREE.MeshStandardMaterial({
        name: 'hydrangeaBlossomBlue',
        color: '#7a9be0',
        roughness: 0.7,
      }),
      flowerPink: new THREE.MeshStandardMaterial({
        name: 'gardenBlossomPink',
        color: '#e396a8',
        roughness: 0.7,
      }),
      garageDoorPanel: new THREE.MeshStandardMaterial({
        name: 'sectionalGarageDoor',
        color: '#f2efe9',
        roughness: 0.45,
      }),
      ironHardware: new THREE.MeshStandardMaterial({
        name: 'wroughtIronAccent',
        color: '#202226',
        roughness: 0.45,
        metalness: 0.75,
      }),
      mailboxRed: new THREE.MeshStandardMaterial({
        name: 'mailboxSignalFlag',
        color: '#c9382b',
        roughness: 0.5,
      }),
    };
  }, []);
}

interface WindowProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  cols?: number;
  rows?: number;
  shutters?: boolean;
  mats: ReturnType<typeof useHouseMaterials>;
}

function SuburbanWindow({
  position,
  rotation = [0, 0, 0],
  width = 0.95,
  height = 1.15,
  cols = 2,
  rows = 2,
  shutters = true,
  mats,
}: WindowProps) {
  const frameT = 0.065;
  const shutterW = Math.min(0.28, width * 0.3);

  return (
    <group position={position} rotation={rotation}>
      {/* Outer Trim Casing */}
      <mesh position={[0, height / 2 - frameT / 2, 0.025]} material={mats.trimWhite}>
        <boxGeometry args={[width + 0.06, frameT, 0.06]} />
      </mesh>
      <mesh position={[-width / 2 + frameT / 2, 0, 0.02]} material={mats.trimWhite}>
        <boxGeometry args={[frameT, height, 0.05]} />
      </mesh>
      <mesh position={[width / 2 - frameT / 2, 0, 0.02]} material={mats.trimWhite}>
        <boxGeometry args={[frameT, height, 0.05]} />
      </mesh>

      {/* Projecting Window Sill */}
      <mesh position={[0, -height / 2 - 0.02, 0.045]} material={mats.trimWhite}>
        <boxGeometry args={[width + 0.12, 0.055, 0.11]} />
      </mesh>

      {/* Interior Warm Backing & Glass */}
      <mesh position={[0, 0, -0.005]} material={mats.windowWarmGlow}>
        <boxGeometry args={[width - frameT * 1.4, height - frameT * 1.4, 0.01]} />
      </mesh>
      <mesh position={[0, 0, 0.008]} material={mats.windowGlass}>
        <boxGeometry args={[width - frameT * 1.3, height - frameT * 1.3, 0.015]} />
      </mesh>

      {/* Mullion Grid Bars */}
      {Array.from({ length: cols - 1 }).map((_, idx) => {
        const x = -width / 2 + frameT + ((idx + 1) * (width - frameT * 2)) / cols;
        return (
          <mesh key={`vc-${idx}`} position={[x, 0, 0.022]} material={mats.trimWhite}>
            <boxGeometry args={[0.026, height - frameT * 1.4, 0.025]} />
          </mesh>
        );
      })}
      {Array.from({ length: rows - 1 }).map((_, idx) => {
        const y = -height / 2 + frameT + ((idx + 1) * (height - frameT * 2)) / rows;
        return (
          <mesh key={`hr-${idx}`} position={[0, y, 0.022]} material={mats.trimWhite}>
            <boxGeometry args={[width - frameT * 1.4, 0.026, 0.025]} />
          </mesh>
        );
      })}

      {/* Decorative Louvered Shutters */}
      {shutters && (
        <>
          <group position={[-width / 2 - shutterW / 2 - 0.03, 0, 0.02]}>
            <mesh material={mats.shutterSlate}>
              <boxGeometry args={[shutterW, height - 0.02, 0.03]} />
            </mesh>
            {[-0.3, -0.15, 0, 0.15, 0.3].map((ly, i) => (
              <mesh key={i} position={[0, ly * height, 0.018]} material={mats.shutterSlate}>
                <boxGeometry args={[shutterW - 0.05, 0.025, 0.015]} />
              </mesh>
            ))}
          </group>
          <group position={[width / 2 + shutterW / 2 + 0.03, 0, 0.02]}>
            <mesh material={mats.shutterSlate}>
              <boxGeometry args={[shutterW, height - 0.02, 0.03]} />
            </mesh>
            {[-0.3, -0.15, 0, 0.15, 0.3].map((ly, i) => (
              <mesh key={i} position={[0, ly * height, 0.018]} material={mats.shutterSlate}>
                <boxGeometry args={[shutterW - 0.05, 0.025, 0.015]} />
              </mesh>
            ))}
          </group>
        </>
      )}
    </group>
  );
}

function WallLantern({
  position,
  mats,
}: {
  position: [number, number, number];
  mats: ReturnType<typeof useHouseMaterials>;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.015]} material={mats.ironHardware}>
        <boxGeometry args={[0.09, 0.14, 0.03]} />
      </mesh>
      <mesh position={[0, 0.02, 0.06]} material={mats.ironHardware}>
        <boxGeometry args={[0.025, 0.025, 0.09]} />
      </mesh>
      <mesh position={[0, -0.02, 0.11]} material={mats.lanternGlow}>
        <cylinderGeometry args={[0.045, 0.035, 0.13, 6]} />
      </mesh>
      <mesh position={[0, 0.065, 0.11]} material={mats.ironHardware}>
        <coneGeometry args={[0.075, 0.055, 6]} />
      </mesh>
    </group>
  );
}

function ShrubCluster({
  position,
  scale = 1,
  flowerMat,
  mats,
}: {
  position: [number, number, number];
  scale?: number;
  flowerMat?: THREE.Material;
  mats: ReturnType<typeof useHouseMaterials>;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.18, 0]} material={mats.hedgeGreen}>
        <dodecahedronGeometry args={[0.24, 1]} />
      </mesh>
      <mesh position={[0.14, 0.14, 0.08]} material={mats.hedgeGreen}>
        <dodecahedronGeometry args={[0.17, 1]} />
      </mesh>
      <mesh position={[-0.13, 0.15, -0.06]} material={mats.hedgeGreen}>
        <dodecahedronGeometry args={[0.18, 1]} />
      </mesh>
      {flowerMat && (
        <>
          <mesh position={[0.06, 0.34, 0.1]} material={flowerMat}>
            <dodecahedronGeometry args={[0.08, 0]} />
          </mesh>
          <mesh position={[-0.1, 0.3, 0.08]} material={flowerMat}>
            <dodecahedronGeometry args={[0.07, 0]} />
          </mesh>
          <mesh position={[0.14, 0.25, -0.05]} material={flowerMat}>
            <dodecahedronGeometry args={[0.07, 0]} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Model1dc23e77() {
  const mats = useHouseMaterials();

  const geos = useMemo(() => {
    // 1. Main House Volume (X: -3.1 to 1.3 -> length 4.4, Z center -0.4, halfSpan 1.7)
    const mainWalls = createGableWallGeo(1.7, 0.4, 2.95, 4.55, 4.4, 'x');
    const mainRoofSoffit = createGableRoofGeo(1.7, 2.95, 4.55, 4.86, 0.26, 0.06, 'x', false);
    const mainRoofTile = createGableRoofGeo(1.7, 3.01, 4.61, 4.9, 0.28, 0.09, 'x', true);

    // 2. Front Cross-Gable Wing (X center -1.85, halfSpan 1.1, Z: -0.4 to 2.05 -> length 2.45, Z center 0.825)
    const frontWingWalls = createGableWallGeo(1.1, 0.4, 2.95, 4.1, 2.45, 'z');
    const frontWingSoffit = createGableRoofGeo(1.1, 2.95, 4.1, 2.7, 0.22, 0.055, 'z', false);
    const frontWingTile = createGableRoofGeo(1.1, 3.005, 4.155, 2.74, 0.24, 0.08, 'z', true);

    // 3. Front Roof Dormer (X center 0.5, halfSpan 0.44, Z: -0.2 to 0.88 -> length 1.08, Z center 0.34)
    const dormerWalls = createGableWallGeo(0.44, 3.25, 4.02, 4.38, 1.08, 'z');
    const dormerSoffit = createGableRoofGeo(0.44, 4.02, 4.38, 1.24, 0.14, 0.04, 'z', false);
    const dormerTile = createGableRoofGeo(0.44, 4.06, 4.42, 1.27, 0.16, 0.055, 'z', true);

    // 4. Attached Garage Wing (X: 1.25 to 3.6 -> length 2.35, X center 2.425, Z center -0.1, halfSpan 1.65)
    const garageWalls = createGableWallGeo(1.65, 0.22, 2.45, 3.65, 2.35, 'x');
    const garageSoffit = createGableRoofGeo(1.65, 2.45, 3.65, 2.58, 0.24, 0.055, 'x', false);
    const garageTile = createGableRoofGeo(1.65, 2.505, 3.705, 2.62, 0.26, 0.08, 'x', true);

    // 5. Front Porch Shed Roof (X: -0.78 to 1.48 -> width 2.26, Z: 1.25 to 2.32)
    const porchShape = new THREE.Shape();
    porchShape.moveTo(1.25, 2.84);
    porchShape.lineTo(2.32, 2.46);
    porchShape.lineTo(2.32, 2.54);
    porchShape.lineTo(1.25, 2.93);
    porchShape.closePath();
    const porchRoofTile = new THREE.ExtrudeGeometry(porchShape, { depth: 2.26, bevelEnabled: false });
    porchRoofTile.rotateY(Math.PI / 2);
    porchRoofTile.translate(-1.13, 0, 0);
    const porchTileUV = applyRoofSlopeUVs(porchRoofTile, 'x', 2.93, 1.1, 1.4);

    return {
      mainWalls,
      mainRoofSoffit,
      mainRoofTile,
      frontWingWalls,
      frontWingSoffit,
      frontWingTile,
      dormerWalls,
      dormerSoffit,
      dormerTile,
      garageWalls,
      garageSoffit,
      garageTile,
      porchTileUV,
    };
  }, []);

  return (
    <group>
      {/* ==================== SUBURBAN PLOT & MANICURED LAWN ==================== */}
      <mesh position={[0, -0.1, 0.15]} material={mats.soilPlinth}>
        <boxGeometry args={[9.0, 0.2, 8.1]} />
      </mesh>
      <mesh position={[0, 0.025, 0.15]} material={mats.lawnGrass}>
        <boxGeometry args={[8.86, 0.05, 7.96]} />
      </mesh>

      {/* Stone Paver Driveway to Garage */}
      <mesh position={[2.45, 0.055, 2.85]} material={mats.pavers}>
        <boxGeometry args={[1.98, 0.03, 2.65]} />
      </mesh>
      {/* Driveway Curb Apron */}
      <mesh position={[2.45, 0.03, 4.15]} material={mats.concrete}>
        <boxGeometry args={[2.12, 0.05, 0.12]} />
      </mesh>

      {/* Front Stone Walkway & Connecting Path */}
      <mesh position={[0.18, 0.055, 3.4]} material={mats.pavers}>
        <boxGeometry args={[0.92, 0.03, 1.55]} />
      </mesh>
      <mesh position={[1.05, 0.055, 3.25]} material={mats.pavers}>
        <boxGeometry args={[0.95, 0.03, 0.68]} />
      </mesh>

      {/* ==================== 1. MAIN HOUSE VOLUME ==================== */}
      <group position={[-0.9, 0, -0.4]}>
        {/* Limestone Foundation Plinth */}
        <mesh position={[0, 0.225, 0]} material={mats.foundationStone}>
          <boxGeometry args={[4.46, 0.35, 3.46]} />
        </mesh>
        {/* Stone Water-Table Ledge */}
        <mesh position={[0, 0.4, 0]} material={mats.concrete}>
          <boxGeometry args={[4.5, 0.04, 3.5]} />
        </mesh>

        {/* Clapboard Gabled Walls */}
        <mesh geometry={geos.mainWalls} material={mats.siding} />

        {/* Vertical White Corner Trim Boards */}
        {[
          [-2.19, 1.69],
          [-2.19, -1.69],
          [2.19, 1.69],
          [2.19, -1.69],
        ].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 1.68, cz]} material={mats.trimWhite}>
            <boxGeometry args={[0.09, 2.55, 0.09]} />
          </mesh>
        ))}

        {/* Two-Layer Roof (White Soffit/Bargeboard + Dark Shingles + Ridge Cap) */}
        <mesh geometry={geos.mainRoofSoffit} material={mats.trimWhite} />
        <mesh geometry={geos.mainRoofTile} material={mats.roofShingle} />
        <mesh position={[0, 4.69, 0]} material={mats.gutterMetal}>
          <boxGeometry args={[4.92, 0.07, 0.14]} />
        </mesh>

        {/* Eave Gutters & Downspouts */}
        <mesh position={[0, 2.75, 1.98]} material={mats.gutterMetal}>
          <boxGeometry args={[4.88, 0.06, 0.07]} />
        </mesh>
        <mesh position={[0, 2.75, -1.98]} material={mats.gutterMetal}>
          <boxGeometry args={[4.88, 0.06, 0.07]} />
        </mesh>
        <mesh position={[-2.14, 1.42, -1.75]} material={mats.gutterMetal}>
          <cylinderGeometry args={[0.032, 0.032, 2.7, 10]} />
        </mesh>
      </group>

      {/* ==================== 2. FRONT CROSS-GABLE WING ==================== */}
      <group position={[-1.85, 0, 0.825]}>
        <mesh position={[0, 0.225, 0.5]} material={mats.foundationStone}>
          <boxGeometry args={[2.26, 0.35, 1.52]} />
        </mesh>
        <mesh position={[0, 0.4, 0.5]} material={mats.concrete}>
          <boxGeometry args={[2.3, 0.04, 1.56]} />
        </mesh>

        <mesh geometry={geos.frontWingWalls} material={mats.siding} />

        {/* Corner Trim Boards */}
        <mesh position={[-1.09, 1.68, 1.21]} material={mats.trimWhite}>
          <boxGeometry args={[0.09, 2.55, 0.09]} />
        </mesh>
        <mesh position={[1.09, 1.68, 1.21]} material={mats.trimWhite}>
          <boxGeometry args={[0.09, 2.55, 0.09]} />
        </mesh>

        <mesh position={[0, 0, 0.1]} geometry={geos.frontWingSoffit} material={mats.trimWhite} />
        <mesh position={[0, 0, 0.1]} geometry={geos.frontWingTile} material={mats.roofShingle} />
        <mesh position={[0, 4.23, 0.1]} material={mats.gutterMetal}>
          <boxGeometry args={[0.13, 0.065, 2.74]} />
        </mesh>
      </group>

      {/* ==================== 3. FRONT COVERED PORCH & ENTRANCE ==================== */}
      <group>
        {/* Porch Concrete Deck & Foundation */}
        <mesh position={[0.28, 0.225, 1.72]} material={mats.foundationStone}>
          <boxGeometry args={[2.08, 0.35, 0.88]} />
        </mesh>
        <mesh position={[0.28, 0.4, 1.73]} material={mats.concrete}>
          <boxGeometry args={[2.14, 0.05, 0.92]} />
        </mesh>

        {/* Porch Front Steps */}
        <mesh position={[0.18, 0.26, 2.32]} material={mats.concrete}>
          <boxGeometry args={[0.96, 0.22, 0.3]} />
        </mesh>
        <mesh position={[0.18, 0.13, 2.54]} material={mats.concrete}>
          <boxGeometry args={[1.04, 0.15, 0.3]} />
        </mesh>

        {/* Porch Shed Roof */}
        <mesh position={[0.35, 0, 0]} geometry={geos.porchTileUV} material={mats.roofShingle} />
        <mesh position={[0.35, 2.48, 2.3]} material={mats.trimWhite}>
          <boxGeometry args={[2.28, 0.07, 0.06]} />
        </mesh>
        <mesh position={[0.35, 2.44, 1.78]} material={mats.trimWhite}>
          <boxGeometry args={[2.22, 0.1, 0.96]} />
        </mesh>

        {/* Three Craftsman Porch Columns */}
        {[-0.64, 0.58, 1.24].map((px, idx) => (
          <group key={idx} position={[px, 0, 2.08]}>
            <mesh position={[0, 0.68, 0]} material={mats.foundationStone}>
              <boxGeometry args={[0.22, 0.52, 0.22]} />
            </mesh>
            <mesh position={[0, 0.95, 0]} material={mats.concrete}>
              <boxGeometry args={[0.25, 0.04, 0.25]} />
            </mesh>
            <mesh position={[0, 1.68, 0]} material={mats.trimWhite}>
              <boxGeometry args={[0.14, 1.44, 0.14]} />
            </mesh>
            <mesh position={[0, 2.37, 0]} material={mats.trimWhite}>
              <boxGeometry args={[0.19, 0.06, 0.19]} />
            </mesh>
          </group>
        ))}

        {/* Porch Balustrade Railing (Right Section & Side) */}
        <group>
          <mesh position={[0.91, 0.92, 2.08]} material={mats.trimWhite}>
            <boxGeometry args={[0.56, 0.045, 0.06]} />
          </mesh>
          <mesh position={[0.91, 0.5, 2.08]} material={mats.trimWhite}>
            <boxGeometry args={[0.56, 0.04, 0.05]} />
          </mesh>
          {[0.7, 0.78, 0.86, 0.94, 1.02, 1.1].map((bx, i) => (
            <mesh key={i} position={[bx, 0.71, 2.08]} material={mats.trimWhite}>
              <boxGeometry args={[0.028, 0.38, 0.028]} />
            </mesh>
          ))}
          {/* Right End Balustrade */}
          <mesh position={[1.24, 0.92, 1.68]} material={mats.trimWhite}>
            <boxGeometry args={[0.06, 0.045, 0.72]} />
          </mesh>
          <mesh position={[1.24, 0.5, 1.68]} material={mats.trimWhite}>
            <boxGeometry args={[0.05, 0.04, 0.72]} />
          </mesh>
          {[1.4, 1.5, 1.6, 1.7, 1.8, 1.9].map((bz, i) => (
            <mesh key={i} position={[1.24, 0.71, bz]} material={mats.trimWhite}>
              <boxGeometry args={[0.028, 0.38, 0.028]} />
            </mesh>
          ))}
        </group>

        {/* Oak Front Entrance Door + Sidelight */}
        <group position={[0.06, 1.44, 1.31]}>
          {/* White Outer Door Frame */}
          <mesh position={[0, 0.02, 0.015]} material={mats.trimWhite}>
            <boxGeometry args={[1.24, 2.06, 0.05]} />
          </mesh>
          {/* Warm Oak Door Leaf */}
          <mesh position={[-0.12, 0, 0.035]} material={mats.oakWood}>
            <boxGeometry args={[0.84, 1.96, 0.045]} />
          </mesh>
          {/* Upper Door Window Lite */}
          <mesh position={[-0.12, 0.45, 0.055]} material={mats.windowGlass}>
            <boxGeometry args={[0.52, 0.62, 0.015]} />
          </mesh>
          <mesh position={[-0.12, 0.45, 0.062]} material={mats.oakWood}>
            <boxGeometry args={[0.025, 0.62, 0.015]} />
          </mesh>
          <mesh position={[-0.12, 0.45, 0.062]} material={mats.oakWood}>
            <boxGeometry args={[0.52, 0.025, 0.015]} />
          </mesh>
          {/* Sidelight Window */}
          <mesh position={[0.42, 0, 0.035]} material={mats.windowGlass}>
            <boxGeometry args={[0.2, 1.84, 0.02]} />
          </mesh>
          {/* Brass Handle & Lockset */}
          <mesh position={[0.2, -0.05, 0.075]} material={mats.brassHardware}>
            <boxGeometry args={[0.035, 0.18, 0.035]} />
          </mesh>
        </group>

        {/* Doormat & Porch Wall Lantern */}
        <mesh position={[0.02, 0.43, 1.56]} material={mats.mulchSoil}>
          <boxGeometry args={[0.72, 0.02, 0.42]} />
        </mesh>
        <WallLantern position={[0.82, 1.88, 1.31]} mats={mats} />
      </group>

      {/* ==================== 4. FRONT ROOF DORMER ==================== */}
      <group position={[0.52, 0, 0.34]}>
        <mesh geometry={geos.dormerWalls} material={mats.siding} />
        <mesh geometry={geos.dormerSoffit} material={mats.trimWhite} />
        <mesh geometry={geos.dormerTile} material={mats.roofShingle} />
        <SuburbanWindow
          position={[0, 3.68, 0.545]}
          width={0.56}
          height={0.56}
          cols={2}
          rows={2}
          shutters={false}
          mats={mats}
        />
      </group>

      {/* ==================== 5. ATTACHED GARAGE WING ==================== */}
      <group position={[2.425, 0, -0.1]}>
        <mesh position={[0, 0.135, 0]} material={mats.foundationStone}>
          <boxGeometry args={[2.38, 0.18, 3.34]} />
        </mesh>
        <mesh geometry={geos.garageWalls} material={mats.siding} />

        {/* Corner Trim */}
        <mesh position={[1.16, 1.34, 1.64]} material={mats.trimWhite}>
          <boxGeometry args={[0.08, 2.24, 0.08]} />
        </mesh>
        <mesh position={[1.16, 1.34, -1.64]} material={mats.trimWhite}>
          <boxGeometry args={[0.08, 2.24, 0.08]} />
        </mesh>

        <mesh geometry={geos.garageSoffit} material={mats.trimWhite} />
        <mesh geometry={geos.garageTile} material={mats.roofShingle} />
        <mesh position={[0, 3.78, 0]} material={mats.gutterMetal}>
          <boxGeometry args={[2.64, 0.06, 0.13]} />
        </mesh>
        <mesh position={[0, 2.28, 1.9]} material={mats.gutterMetal}>
          <boxGeometry args={[2.6, 0.055, 0.065]} />
        </mesh>
        <mesh position={[1.12, 1.15, 1.71]} material={mats.gutterMetal}>
          <cylinderGeometry args={[0.03, 0.03, 2.2, 10]} />
        </mesh>

        {/* Sectional Carriage Garage Door */}
        <group position={[0.02, 1.14, 1.66]}>
          {/* Outer White Jamb Casing */}
          <mesh position={[0, 0.03, 0]} material={mats.trimWhite}>
            <boxGeometry args={[1.96, 1.98, 0.05]} />
          </mesh>
          {/* Main Door Leaf */}
          <mesh position={[0, 0, 0.025]} material={mats.garageDoorPanel}>
            <boxGeometry args={[1.82, 1.88, 0.04]} />
          </mesh>
          {/* Stamped Horizontal Panel Grooves & Raised Rectangles */}
          {[-0.68, -0.22, 0.24].map((py, rIdx) => (
            <group key={rIdx} position={[0, py, 0.048]}>
              {[-0.64, -0.21, 0.21, 0.64].map((px, cIdx) => (
                <mesh key={cIdx} position={[px, 0, 0]} material={mats.trimWhite}>
                  <boxGeometry args={[0.34, 0.34, 0.018]} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Top Row Garage Glass Lites */}
          {[-0.64, -0.21, 0.21, 0.64].map((px, cIdx) => (
            <mesh key={cIdx} position={[px, 0.68, 0.048]} material={mats.windowGlass}>
              <boxGeometry args={[0.34, 0.26, 0.015]} />
            </mesh>
          ))}
          {/* Carriage Iron Hardware */}
          <mesh position={[0, -0.1, 0.06]} material={mats.ironHardware}>
            <boxGeometry args={[0.04, 0.16, 0.02]} />
          </mesh>
        </group>

        {/* Garage Exterior Lanterns */}
        <WallLantern position={[-1.02, 1.82, 1.66]} mats={mats} />
        <WallLantern position={[1.05, 1.82, 1.66]} mats={mats} />

        {/* Garage Side & Rear Windows */}
        <SuburbanWindow
          position={[1.18, 1.42, 0]}
          rotation={[0, Math.PI / 2, 0]}
          width={0.95}
          height={0.95}
          cols={2}
          rows={2}
          shutters={true}
          mats={mats}
        />
        <SuburbanWindow
          position={[0.1, 1.42, -1.66]}
          rotation={[0, Math.PI, 0]}
          width={0.9}
          height={0.95}
          cols={2}
          rows={2}
          shutters={false}
          mats={mats}
        />
      </group>

      {/* ==================== 6. HOUSE WINDOWS (ALL FACADES) ==================== */}
      {/* Front Cross-Gable Ground Floor Wide Picture Window */}
      <SuburbanWindow
        position={[-1.85, 1.48, 2.06]}
        width={1.25}
        height={1.25}
        cols={3}
        rows={2}
        shutters={true}
        mats={mats}
      />
      {/* Front Cross-Gable Upstairs Window */}
      <SuburbanWindow
        position={[-1.85, 3.05, 2.06]}
        width={0.78}
        height={0.92}
        cols={2}
        rows={2}
        shutters={true}
        mats={mats}
      />

      {/* Left Gable End Windows (Flanking Brick Chimney) */}
      <SuburbanWindow
        position={[-3.11, 1.48, 0.55]}
        rotation={[0, -Math.PI / 2, 0]}
        width={0.88}
        height={1.12}
        cols={2}
        rows={2}
        shutters={false}
        mats={mats}
      />
      <SuburbanWindow
        position={[-3.11, 1.48, -1.32]}
        rotation={[0, -Math.PI / 2, 0]}
        width={0.82}
        height={1.12}
        cols={2}
        rows={2}
        shutters={false}
        mats={mats}
      />
      <SuburbanWindow
        position={[-3.11, 3.15, 0.32]}
        rotation={[0, -Math.PI / 2, 0]}
        width={0.72}
        height={0.88}
        cols={2}
        rows={2}
        shutters={false}
        mats={mats}
      />

      {/* Left Side of Front Wing Window */}
      <SuburbanWindow
        position={[-2.96, 1.48, 1.48]}
        rotation={[0, -Math.PI / 2, 0]}
        width={0.72}
        height={1.1}
        cols={2}
        rows={2}
        shutters={false}
        mats={mats}
      />

      {/* Right Main Upper Gable Window (Above Garage Roof) */}
      <SuburbanWindow
        position={[1.31, 3.85, -0.4]}
        rotation={[0, Math.PI / 2, 0]}
        width={0.65}
        height={0.72}
        cols={2}
        rows={2}
        shutters={false}
        mats={mats}
      />

      {/* Rear Facade Windows & French Patio Doors */}
      <SuburbanWindow
        position={[-2.25, 1.48, -2.11]}
        rotation={[0, Math.PI, 0]}
        width={1.05}
        height={1.12}
        cols={2}
        rows={2}
        shutters={true}
        mats={mats}
      />
      <SuburbanWindow
        position={[0.45, 1.54, -2.11]}
        rotation={[0, Math.PI, 0]}
        width={1.1}
        height={0.95}
        cols={3}
        rows={2}
        shutters={true}
        mats={mats}
      />

      {/* ==================== 7. BRICK CHIMNEY ==================== */}
      <group position={[-3.28, 0, -0.42]}>
        <mesh position={[0, 1.45, 0]} material={mats.brick}>
          <boxGeometry args={[0.44, 2.8, 0.76]} />
        </mesh>
        {/* Stepped Brick Shoulder */}
        <mesh position={[0.04, 2.95, 0]} material={mats.brick}>
          <boxGeometry args={[0.38, 0.25, 0.62]} />
        </mesh>
        {/* Upper Chimney Shaft */}
        <mesh position={[0.06, 4.02, 0]} material={mats.brick}>
          <boxGeometry args={[0.34, 1.95, 0.48]} />
        </mesh>
        {/* Limestone Crown Cap */}
        <mesh position={[0.06, 5.03, 0]} material={mats.concrete}>
          <boxGeometry args={[0.42, 0.08, 0.56]} />
        </mesh>
        {/* Twin Terracotta Flue Pots */}
        <mesh position={[0.06, 5.18, -0.12]} material={mats.terracotta}>
          <cylinderGeometry args={[0.065, 0.08, 0.24, 12]} />
        </mesh>
        <mesh position={[0.06, 5.18, 0.12]} material={mats.terracotta}>
          <cylinderGeometry args={[0.065, 0.08, 0.24, 12]} />
        </mesh>
      </group>

      {/* ==================== 8. BACKYARD OAK DECK & PATIO DOORS ==================== */}
      <group position={[-0.95, 0, -2.1]}>
        {/* French Double Glass Patio Doors */}
        <group position={[0, 1.42, -0.02]}>
          <mesh material={mats.trimWhite}>
            <boxGeometry args={[1.42, 2.02, 0.05]} />
          </mesh>
          <mesh position={[-0.33, 0, -0.015]} material={mats.windowGlass}>
            <boxGeometry args={[0.56, 1.82, 0.02]} />
          </mesh>
          <mesh position={[0.33, 0, -0.015]} material={mats.windowGlass}>
            <boxGeometry args={[0.56, 1.82, 0.02]} />
          </mesh>
          <mesh position={[0, 0, -0.02]} material={mats.trimWhite}>
            <boxGeometry args={[0.06, 1.88, 0.03]} />
          </mesh>
        </group>

        {/* Raised Oak Timber Deck */}
        <mesh position={[0, 0.36, -0.62]} material={mats.oakWood}>
          <boxGeometry args={[2.5, 0.07, 1.24]} />
        </mesh>
        {/* Support Posts */}
        {[
          [-1.18, -1.16],
          [0, -1.16],
          [1.18, -1.16],
          [-1.18, -0.1],
          [1.18, -0.1],
        ].map(([dx, dz], idx) => (
          <mesh key={idx} position={[dx, 0.2, dz]} material={mats.oakWood}>
            <boxGeometry args={[0.1, 0.34, 0.1]} />
          </mesh>
        ))}
        {/* Deck Railing & Steps */}
        <mesh position={[-1.2, 0.82, -0.62]} material={mats.oakWood}>
          <boxGeometry args={[0.07, 0.05, 1.2]} />
        </mesh>
        <mesh position={[0.42, 0.82, -1.2]} material={mats.oakWood}>
          <boxGeometry args={[1.64, 0.05, 0.07]} />
        </mesh>
        <mesh position={[1.2, 0.82, -0.62]} material={mats.oakWood}>
          <boxGeometry args={[0.07, 0.05, 1.2]} />
        </mesh>
        {[-0.25, 0.0, 0.25, 0.5, 0.75, 1.0].map((rx, i) => (
          <mesh key={i} position={[rx, 0.6, -1.2]} material={mats.oakWood}>
            <boxGeometry args={[0.03, 0.42, 0.03]} />
          </mesh>
        ))}
        {/* Back Deck Steps */}
        <mesh position={[-0.75, 0.22, -1.36]} material={mats.oakWood}>
          <boxGeometry args={[0.76, 0.12, 0.26]} />
        </mesh>
        <mesh position={[-0.75, 0.11, -1.58]} material={mats.oakWood}>
          <boxGeometry args={[0.76, 0.11, 0.26]} />
        </mesh>
      </group>

      {/* ==================== 9. SUBURBAN LANDSCAPING, TREE & MAILBOX ==================== */}
      {/* Front Mulched Flowerbed under Picture Window */}
      <mesh position={[-1.85, 0.06, 2.38]} material={mats.mulchSoil}>
        <boxGeometry args={[2.36, 0.04, 0.62]} />
      </mesh>
      <mesh position={[-1.85, 0.08, 2.7]} material={mats.concrete}>
        <boxGeometry args={[2.44, 0.07, 0.07]} />
      </mesh>
      <ShrubCluster position={[-2.62, 0.06, 2.38]} scale={1.05} flowerMat={mats.flowerBlue} mats={mats} />
      <ShrubCluster position={[-1.85, 0.06, 2.4]} scale={0.92} flowerMat={mats.flowerPink} mats={mats} />
      <ShrubCluster position={[-1.12, 0.06, 2.38]} scale={1.0} flowerMat={mats.flowerBlue} mats={mats} />

      {/* Porch Right Flowerbed */}
      <mesh position={[1.05, 0.06, 2.38]} material={mats.mulchSoil}>
        <boxGeometry args={[0.78, 0.04, 0.52]} />
      </mesh>
      <ShrubCluster position={[1.05, 0.06, 2.38]} scale={0.95} flowerMat={mats.flowerPink} mats={mats} />

      {/* Rear Corner Hedges */}
      <ShrubCluster position={[-3.75, 0.05, -3.1]} scale={1.35} mats={mats} />
      <ShrubCluster position={[-3.15, 0.05, -3.2]} scale={1.2} mats={mats} />
      <ShrubCluster position={[3.65, 0.05, -3.0]} scale={1.35} mats={mats} />
      <ShrubCluster position={[3.8, 0.05, -2.35]} scale={1.15} mats={mats} />

      {/* Ornamental Front Yard Suburban Tree */}
      <group position={[-3.45, 0.05, 2.95]}>
        {/* Mulch Ring */}
        <mesh position={[0, 0.015, 0]} material={mats.mulchSoil}>
          <cylinderGeometry args={[0.48, 0.52, 0.03, 16]} />
        </mesh>
        {/* Trunk & Main Limbs */}
        <mesh position={[0, 0.78, 0]} material={mats.treeBark}>
          <cylinderGeometry args={[0.1, 0.16, 1.56, 10]} />
        </mesh>
        <mesh position={[-0.22, 1.58, 0.1]} rotation={[0.2, 0, 0.5]} material={mats.treeBark}>
          <cylinderGeometry args={[0.05, 0.08, 0.7, 8]} />
        </mesh>
        <mesh position={[0.24, 1.62, -0.08]} rotation={[-0.2, 0, -0.45]} material={mats.treeBark}>
          <cylinderGeometry args={[0.05, 0.08, 0.72, 8]} />
        </mesh>
        {/* Layered Leafy Canopy */}
        <mesh position={[0, 2.25, 0]} material={mats.treeLeaves}>
          <dodecahedronGeometry args={[0.78, 1]} />
        </mesh>
        <mesh position={[-0.42, 1.98, 0.22]} material={mats.treeLeaves}>
          <dodecahedronGeometry args={[0.56, 1]} />
        </mesh>
        <mesh position={[0.44, 2.02, -0.18]} material={mats.treeLeaves}>
          <dodecahedronGeometry args={[0.58, 1]} />
        </mesh>
        <mesh position={[0.08, 2.05, 0.42]} material={mats.treeLeaves}>
          <dodecahedronGeometry args={[0.52, 1]} />
        </mesh>
        <mesh position={[-0.12, 2.02, -0.38]} material={mats.treeLeaves}>
          <dodecahedronGeometry args={[0.52, 1]} />
        </mesh>
      </group>

      {/* Classic Suburban Post-Mounted Mailbox */}
      <group position={[-0.58, 0.05, 3.82]}>
        <mesh position={[0, 0.45, 0]} material={mats.trimWhite}>
          <boxGeometry args={[0.08, 0.9, 0.08]} />
        </mesh>
        <mesh position={[0, 0.78, 0.09]} material={mats.trimWhite}>
          <boxGeometry args={[0.07, 0.06, 0.22]} />
        </mesh>
        <mesh position={[0, 0.86, 0.1]} material={mats.ironHardware}>
          <boxGeometry args={[0.18, 0.12, 0.36]} />
        </mesh>
        <mesh position={[0, 0.92, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={mats.ironHardware}>
          <cylinderGeometry args={[0.09, 0.09, 0.36, 12]} />
        </mesh>
        {/* Red Signal Flag */}
        <mesh position={[0.1, 0.95, 0.18]} material={mats.mailboxRed}>
          <boxGeometry args={[0.015, 0.14, 0.03]} />
        </mesh>
        <mesh position={[0.1, 1.01, 0.2]} material={mats.mailboxRed}>
          <boxGeometry args={[0.015, 0.04, 0.06]} />
        </mesh>
      </group>
    </group>
  );
}

export default Model1dc23e77;
