import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree, useFrame, useLoader } from "@react-three/fiber";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { features } from "./features";

const textures = {
  plaster: "plastered_wall_02",
  stone: "marble_01",
  oak: "wood_floor_worn",
  teak: "wood_floor_worn",
  grass: "grass_path_2",
};
function Building({ ready }) {
  const { scene } = useLoader(GLTFLoader, "/residence.glb");
  const maps = useLoader(T.TextureLoader, [
    "/sky.jpg",
    ...Object.values(textures).map((x) => "/" + x + ".jpg"),
  ]);
  const world = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    maps.forEach((m) => {
      m.colorSpace = T.SRGBColorSpace;
      m.wrapS = m.wrapT = T.RepeatWrapping;
      m.needsUpdate = true;
    });
    maps[0].mapping = T.EquirectangularReflectionMapping;
    world.environment = maps[0];
    world.environmentIntensity = 0.53;

    world.environmentRotation.y = 1.7;
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material,
        n = m.name,
        j = Object.keys(textures).indexOf(n);
      if (j >= 0) {
        m.map = maps[j + 1];
        m.needsUpdate = true;
        if (n === "stone" || n === "plaster") m.color.multiplyScalar(1.42);
      }
      if (n === "water") {
        m.roughness = 0.09;
        m.metalness = 0.6;
      }
      o.castShadow = o.receiveShadow = true;
    });
    invalidate();
    const t = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(t);
  }, [scene, maps, world]);
  return (
    <>
      <mesh>
        <sphereGeometry args={[78, 48, 32]} />
        <shaderMaterial
          side={T.BackSide}
          depthWrite={false}
          vertexShader={`varying float altitude; void main(){altitude=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying float altitude; void main(){
          gl_FragColor=vec4(mix(vec3(.95,.87,.72),vec3(.245,.50,.78),smoothstep(-.12,.47,altitude)),1.);
          #include <colorspace_fragment>
        }`}
        />
      </mesh>
      <primitive object={scene} />
    </>
  );
}
function Beam({ p, size, color = "#262828" }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={0.32} roughness={0.45} />
    </mesh>
  );
}
function LookingGlass({ w, h }) {
  const obj = useMemo(
    () =>
      new Reflector(new T.PlaneGeometry(w, h), {
        textureWidth: 512,
        textureHeight: 512,
        color: 0xeeeeee,
        clipBias: 0.002,
      }),
    [w, h],
  );
  useEffect(
    () => () => {
      obj.dispose();
      obj.geometry.dispose();
    },
    [obj],
  );
  return <primitive object={obj} />;
}
function Leaf({
  w,
  h,
  id,
  k,
  count,
  active,
  opened,
  finish,
  progress,
  reduced,
}) {
  const hinge = useRef();
  const type = features[id][4],
    slide = type === "slide",
    right = id === 4 && k === 1;
  const fixed = id === 1 || id === 5 || (id === 7 && k === 1);
  const frame = fixed || id === 7 ? 0.012 : id === 6 ? 0.024 : 0.052;
  const x = w * (k - count / 2) + (right ? w : 0);
  const sign = right ? -1 : 1;
  useFrame(({ invalidate }, dt) => {
    const auto = id === 0 && progress > 1.28 && progress < 2.55;
    const open = active ? opened : auto;
    const target =
      open && (count === 4 ? k === 1 || k === 2 : k === 0 || right);
    const g = hinge.current,
      f = reduced ? 1 : 1 - Math.exp(-5 * dt);
    const tx =
      x + (slide && target ? w * (count === 4 && k === 1 ? -0.94 : 0.94) : 0);
    const ry = type === "swing" && target ? -1.15 * sign : 0;
    g.rotation.y += (ry - g.rotation.y) * f;
    g.position.x += (tx - g.position.x) * f;
    if (Math.abs(tx - g.position.x) + Math.abs(ry - g.rotation.y) > 0.001)
      invalidate();
  });
  const color = active ? finish : id === 6 || id === 7 ? "#ac8958" : "#242624";
  return (
    <group
      ref={hinge}
      position={[
        x,
        0,
        slide && (count === 4 ? k === 1 || k === 2 : k % 2) ? 0.066 : 0,
      ]}
    >
      <group position={[(sign * w) / 2, h / 2, 0]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            {id !== 1 && (
              <Beam
                p={[(s * (w - frame)) / 2, 0, 0]}
                size={[frame, h, 0.058]}
                color={color}
              />
            )}
            {
              <Beam
                p={[0, (s * (h - frame)) / 2, 0]}
                size={[w, frame, 0.062]}
                color={color}
              />
            }
          </group>
        ))}
        {id === 6 ? (
          <LookingGlass w={w - frame} h={h - frame} />
        ) : (
          <mesh>
            <boxGeometry args={[w - 0.009, h, 0.012]} />
            <meshStandardMaterial
              color={active ? "#a2d3db" : "#aacbd1"}
              metalness={0.43}
              roughness={0.075}
              envMapIntensity={1.8}
              transparent
              opacity={active ? 0.39 : id === 1 ? 0.47 : 0.26}
              depthWrite={false}
            />
          </mesh>
        )}
        {id === 4 &&
          [-0.46, 0.46].map((y) => (
            <Beam key={y} p={[0, y, 0]} size={[w, 0.028, 0.034]} />
          ))}
        {!fixed && id !== 6 && (
          <Beam
            p={[sign * (w / 2 - 0.085), 0, 0.067]}
            size={[0.025, id === 3 ? 0.92 : 0.32, 0.054]}
            color="#b49362"
          />
        )}
      </group>
    </group>
  );
}
const installations = [
  [0, 0, 0, 0, 5.6, 2.84, 4],
  [1, 0, 3.44, 1.53, 12.37, 1.1, 9],
  [2, 4.3, 0.78, 0, 2, 1.82, 2],
  [3, -4.3, 0, 0, 1.8, 2.84, 1],
  [4, -1.5, 0, -7.94, 2.6, 2.84, 2],
  [5, 3.1, 0, -5.72, 2.3, 3.05, 2, -Math.PI / 2],
  [6, 4.1, 1.14, -7.72, 1.39, 1.23, 1],
  [7, 5.56, 0.1, -6.31, 1.25, 2.15, 2],
  [7, 4.94, 0.1, -7.04, 1.46, 2.15, 2, -Math.PI / 2],
  [2, -3.24, 3.44, -1.8, 4.66, 2.98, 3],
  [2, 3.24, 3.44, -1.8, 4.66, 2.98, 3],
];
// Timestamps follow the chapter positions. The path clears the balcony and crosses the open centre leaves.
const path = [
  [0, [4.3, 3.1, 12.65], [0, 3, 0]],
  [0.49, [-5.7, 2.85, 13.6], [0, 2.94, 0]],
  [1, [-3.7, 5.33, 8], [0.35, 4.31, 0.4]],
  [1.35, [0.35, 1.71, 6.3], [0, 1.51, -2]],
  [1.73, [0, 1.63, -0.8], [-0.8, 1.34, -5]],
  [2, [1.16, 1.63, -0.6], [-1.46, 1.29, -5.69]],
  [2.35, [1.2, 1.5, -2.44], [3.1, 1.44, -4.63]],
  [2.68, [3.9, 1.56, -3.82], [4.88, 1.42, -6.85]],
  [3, [4.14, 1.54, -3.76], [4.97, 1.32, -7.5]],
];
function Camera({ progress, selected, reduced }) {
  const state = useRef({ target: new T.Vector3(0, 3, 0), start: true });
  useFrame(({ camera, invalidate }, dt) => {
    const p = Math.min(3, Math.max(0, progress)),
      j = Math.max(
        1,
        path.findIndex((a) => a[0] >= p),
      );
    const [a, x, y] = path[j - 1],
      [b, u, v] = path[j];
    const part = (p - a) / (b - a);
    const blend = (x, u) => new T.Vector3(...x).lerp(new T.Vector3(...u), part);
    const pos =
      selected == null ? blend(x, u) : new T.Vector3(...features[selected][2]);
    const target =
      selected == null ? blend(y, v) : new T.Vector3(...features[selected][3]);
    if (selected !== null && camera.aspect < 1.1)
      pos.lerp(target, -(1.1 - camera.aspect) * 0.75);
    if (camera.aspect < 1.16 && p < 1.5 && selected == null)
      pos.z +=
        Math.max(0, 1.16 - camera.aspect) *
        9 *
        (1 - Math.min(1, Math.max(0, p - 1) * 2));
    const s = state.current,
      alpha = s.start || reduced ? 1 : 1 - Math.exp(-6 * dt);
    s.start = false;
    camera.position.lerp(pos, alpha);
    s.target.lerp(target, alpha);
    camera.lookAt(s.target);
    if (camera.position.distanceTo(pos) + s.target.distanceTo(target) > 0.002)
      invalidate();
  });
  return null;
}
function ContactShadows() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#211605bc");
    g.addColorStop(0.45, "#21160565");
    g.addColorStop(1, "#21160500");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return [
    [-0.63, 0.046, -5.09, 5.2, 2.05],
    [-0.86, 0.046, -3.42, 1.85, 1.6],
    [0.16, 0.046, -3.74, 1.24, 1.1],
    [2.16, 0.05, -5.22, 1.44, 1.3],
    [-4.8, 0.006, -4, 1.23, 1.19],
    [-5.6, -0.018, 1, 1.72, 1.55],
    [5.56, -0.018, 1, 1.44, 1.28],
    [4.1, 0.018, -7.39, 2.45, 1.88],
    [-5.15, 3.44, 0.64, 1.75, 1.5],
    [4.98, 3.44, 0.7, 1.4, 1.4],
  ].map(([x, y, z, w, d], j) => (
    <mesh key={j} rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  ));
}
function Pool() {
  const pool = useMemo(
    () =>
      new Reflector(new T.PlaneGeometry(9.8, 5.81), {
        textureWidth: 768,
        textureHeight: 384,
        color: 0x60b3bf,
        clipBias: 0.001,
      }),
    [],
  );
  useEffect(() => {
    pool.material.fragmentShader = pool.material.fragmentShader.replace(
      "vec4 base = texture2DProj( tDiffuse, vUv );",
      `
 vec2 uv = vUv.xy/vUv.w;
 float d=sin(uv.y*718.0+sin(uv.x*68.0)*4.0)+sin(uv.y*400.0+uv.x*53.0);
 vec4 base = texture2D(tDiffuse,uv+vec2(.001,.003)*d);
 base.rgb=mix(base.rgb,vec3(.15,.29,.39),.38);`,
    );
    pool.material.needsUpdate = true;
    return () => {
      pool.geometry.dispose();
      pool.dispose();
    };
  }, [pool]);
  return (
    <primitive
      object={pool}
      position={[2, -0.153, 7.53]}
      rotation={[-Math.PI / 2, 0, 0]}
    />
  );
}
function Interior(props) {
  return (
    <>
      <Building ready={props.ready} />
      <ContactShadows />
      {props.progress < 1.35 && <Pool />}
      <hemisphereLight args={["#fffaeb", "#cdbda7", 0.68]} />
      <directionalLight
        castShadow
        position={[6, 7, 11]}
        intensity={2.75}
        color="#fff0d6"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-normalBias={0.018}
      />
      <pointLight
        castShadow
        shadow-bias={-0.0005}
        position={[-1, 2.29, -3]}
        intensity={7}
        color="#ffe2b9"
        distance={8}
      />
      <pointLight
        position={[4.6, 2.65, -5.7]}
        intensity={5}
        color="#fff0dc"
        distance={6}
      />
      {installations.map(([id, x, y, z, width, h, count, angle], j) => (
        <group
          key={j}
          position={[x, y, z]}
          rotation={[0, angle || 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            props.pick(id);
          }}
        >
          {Array.from({ length: count }, (_, k) => (
            <Leaf
              key={k}
              {...props}
              id={id}
              count={count}
              w={width / count}
              h={h}
              k={k}
              active={props.selected === id}
            />
          ))}
        </group>
      ))}
      <Camera {...props} />
    </>
  );
}
export default function House(props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.35]}
      shadows
      camera={{ position: [4, 3, 16], near: 0.04, far: 95, fov: 51 }}
      gl={{ antialias: true }}
    >
      <Interior {...props} />
    </Canvas>
  );
}
