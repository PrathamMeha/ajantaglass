import { productRender } from "./visuals";
import React, { useState, useRef, useMemo, useEffect } from "react";
import { Canvas, useLoader, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Vector3, PlaneGeometry } from "three";
function Block({ at, size, color }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.24} />
    </mesh>
  );
}
function Mirror({ w, h }) {
  const mirror = useMemo(
    () =>
      new Reflector(new PlaneGeometry(w, h), {
        textureWidth: 512,
        textureHeight: 512,
        color: 0xeaeaea,
      }),
    [w, h],
  );
  useEffect(
    () => () => {
      mirror.geometry.dispose();
      mirror.dispose();
    },
    [mirror],
  );
  return <primitive object={mirror} />;
}
function Panel({ w, h, color, motion, mode }) {
  const hinge = useRef(),
    slide = motion === "slide";
  useFrame((_, dt) => {
    const g = hinge.current,
      k = 1 - Math.exp(-5 * dt);
    g.rotation.y += ((mode === "Open" && !slide ? -1.1 : 0) - g.rotation.y) * k;
    g.rotation.x += ((mode === "Tilt" ? 0.27 : 0) - g.rotation.x) * k;
    g.position.x +=
      ((slide && mode === "Open" ? w * 0.92 : 0) - g.position.x) * k;
  });
  return (
    <group ref={hinge}>
      <group position={[w / 2, h / 2, 0]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Block
              at={[0, (s * h) / 2, 0]}
              size={[w + 0.06, 0.06, 0.09]}
              color={color}
            />
            <Block
              at={[(s * w) / 2, 0, 0]}
              size={[0.06, h, 0.09]}
              color={color}
            />
          </group>
        ))}
        {motion === "mirror" ? (
          <Mirror w={w} h={h} />
        ) : (
          <mesh>
            <boxGeometry args={[w, h, 0.025]} />
            <meshPhysicalMaterial
              color="#97c3ce"
              transparent
              opacity={0.28}
              depthWrite={false}
              roughness={0.12}
              metalness={0.2}
            />
          </mesh>
        )}
        {!["fixed", "mirror"].includes(motion) && (
          <Block
            at={[w / 2 - 0.08, 0, 0.08]}
            size={[0.04, 0.27, 0.06]}
            color="#bd9555"
          />
        )}
      </group>
    </group>
  );
}
const point = (a, r, h) => new Vector3(Math.sin(a) * r, h, Math.cos(a) * r);

function Detail({ product, i, mode }) {
  const { camera, gl } = useThree();
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    // Let vertical gestures scroll the form, including when they start on the model.
    const canvas = gl.domElement;
    canvas.style.touchAction = "pan-y";
    const scrollForm = (event) => {
      if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
    };
    canvas.addEventListener("wheel", scrollForm, {
      capture: true,
      passive: true,
    });
    controls.target.set(0, 1.25, 0);
    controls.minDistance = 1;
    controls.maxDistance = 10;
    controls.update();
    return () => {
      canvas.removeEventListener("wheel", scrollForm, true);
      controls.dispose();
    };
  }, [camera, gl]);
  const h =
    product.category === "Windows"
      ? 1.65
      : product.category === "Railings"
        ? 1.12
        : 2.35;
  const w = Math.min(
    4,
    Math.max(0.7, +i.width && +i.height ? (i.width / i.height) * h : 2.28),
  );
  const n = Math.min(
    6,
    Math.max(product.motion === "slide" ? 2 : 1, Math.round(i.panels || 1)),
  );
  const color =
    { White: "#eeeae0", Champagne: "#c4ac85", Bronze: "#855b3f" }[i.finish] ||
    "#343638";
  return (
    <>
      <color attach="background" args={["#e4dfd6"]} />
      <hemisphereLight intensity={2.25} />
      <directionalLight position={[3, 4, 6]} intensity={2.4} />
      <Block at={[0, -0.09, 0]} size={[18, 0.15, 16]} color="#c5bcae" />
      {Array.from({ length: n }, (_, j) => (
        <group
          key={j}
          position={[-w / 2 + (j * w) / n, (2.5 - h) / 2, j % 2 ? -0.12 : 0]}
        >
          <Panel
            w={w / n}
            h={h}
            color={color}
            motion={product.motion}
            mode={!j ? mode : ""}
          />
        </group>
      ))}
    </>
  );
}
export default function Preview({ i, product }) {
  const [mode, set] = useState("");
  useEffect(() => set(""), [product]);
  const supported = useMemo(
    () => !!document.createElement("canvas").getContext("webgl2"),
    [],
  );
  if (!supported)
    return (
      <img className="detail" src={productRender(product)} alt={product.name} />
    );
  return (
    <>
      <div style={{ height: "39vh" }}>
        <Canvas camera={{ position: [1.6, 1.75, 5.2], fov: 42 }}>
          <Detail i={i} product={product} mode={mode} />
        </Canvas>
      </div>
      {["swing", "slide", "tilt"].includes(product.motion) && (
        <button onClick={() => set(mode ? "" : "Open")}>
          {mode ? "Close" : "Open"}
        </button>
      )}
      {product.motion === "tilt" && (
        <button onClick={() => set("Tilt")}>Tilt</button>
      )}
      <small>
        {" "}
        Drag sideways to rotate · Pinch to zoom · Illustrative proportions
      </small>
    </>
  );
}
