import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

// Each tech has a label and a distinct vibrant color
const techData = [
  { label: "Python",        color: "#3776AB", textColor: "#ffffff" },
  { label: "SQL",           color: "#F29111", textColor: "#ffffff" },
  { label: "R",             color: "#276DC3", textColor: "#ffffff" },
  { label: "NumPy",         color: "#4DABCF", textColor: "#ffffff" },
  { label: "Pandas",        color: "#150458", textColor: "#ffffff" },
  { label: "Spark",         color: "#E25A1C", textColor: "#ffffff" },
  { label: "Scikit\nLearn", color: "#F7931E", textColor: "#ffffff" },
  { label: "Tensor\nFlow",  color: "#FF6F00", textColor: "#ffffff" },
  { label: "Power\nBI",     color: "#F2C811", textColor: "#333333" },
  { label: "Tableau",       color: "#E97627", textColor: "#ffffff" },
  { label: "Excel",         color: "#217346", textColor: "#ffffff" },
  { label: "PyTorch",       color: "#EE4C2C", textColor: "#ffffff" },
  { label: "OpenCV",        color: "#5C3EE8", textColor: "#ffffff" },
  { label: "Keras",         color: "#D00000", textColor: "#ffffff" },
  { label: "Seaborn",       color: "#4C72B0", textColor: "#ffffff" },
];

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

const spheres = [...Array(30)].map(() => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
}));

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  isActive,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive) return;
    delta = Math.min(0.1, delta);
    const impulse = vec
      .copy(api.current!.translation())
      .normalize()
      .multiply(
        new THREE.Vector3(
          -50 * delta * scale,
          -150 * delta * scale,
          -50 * delta * scale
        )
      );

    api.current?.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      new THREE.Vector3(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const [isActive, setIsActive] = useState(false);

  // Generate textures and materials inside the component — each tech gets its own color
  const texturesAndMaterials = useMemo(() => {
    return techData.map(({ label, color, textColor }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d")!;

      // Vibrant colored background
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 512, 512);

      // Slight radial gradient for depth
      const grad = ctx.createRadialGradient(256, 256, 50, 256, 256, 360);
      grad.addColorStop(0, "rgba(255,255,255,0.15)");
      grad.addColorStop(1, "rgba(0,0,0,0.1)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Subtle lighter border
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 12;
      ctx.strokeRect(6, 6, 500, 500);

      // Text in contrasting color
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 80px Inter, sans-serif";

      const lines = label.split("\n");
      if (lines.length === 1) {
        ctx.fillText(label, 256, 256);
      } else {
        ctx.fillText(lines[0], 256, 210);
        ctx.fillText(lines[1], 256, 300);
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.anisotropy = 16;
      texture.colorSpace = THREE.SRGBColorSpace;

      const material = new THREE.MeshPhysicalMaterial({
        map: texture,
        emissive: new THREE.Color(color),
        emissiveMap: texture,
        emissiveIntensity: 0.15,
        metalness: 0.1,
        roughness: 0.35,
        clearcoat: 0.4,
        clearcoatRoughness: 0.2,
        color: new THREE.Color(color),
      });

      return material;
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const threshold = document
        .getElementById("work")!
        .getBoundingClientRect().top;
      setIsActive(scrollY > threshold);
    };
    document.querySelectorAll(".header a").forEach((elem) => {
      const element = elem as HTMLAnchorElement;
      element.addEventListener("click", () => {
        const interval = setInterval(() => {
          handleScroll();
        }, 10);
        setTimeout(() => {
          clearInterval(interval);
        }, 1000);
      });
    });
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="techstack">
      <h2> My Techstack</h2>

      <Canvas
        shadows
        gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
      >
        <ambientLight intensity={1.5} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          intensity={2}
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2.5} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {spheres.map((props, i) => (
            <SphereGeo
              key={i}
              {...props}
              material={
                texturesAndMaterials[
                  Math.floor(Math.random() * texturesAndMaterials.length)
                ]
              }
              isActive={isActive}
            />
          ))}
        </Physics>
        <Environment
          files="/models/char_enviorment.hdr"
          environmentIntensity={1}
          environmentRotation={[0, 4, 2]}
        />
        <EffectComposer enableNormalPass={false}>
          <N8AO color="#0f002c" aoRadius={2} intensity={0.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default TechStack;
