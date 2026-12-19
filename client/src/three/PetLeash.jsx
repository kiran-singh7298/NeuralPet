import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { WALK_SETTINGS } from "../utils/petWalk";

// ==========================================
// NEURALPET - IMPROVED DYNAMIC LEASH
// ==========================================

const LEASH_SEGMENTS = 40;
const LEASH_RADIUS = 0.045;

const OWNER_SCALE = 1.5;

const LEASH_COLORS = {
  relaxed: "#DB528B",
  extended: "#E5A43B",
  tight: "#DC3545",
};

function PetLeash({
  ownerPosition,
  petPosition,
  ownerRotation,
  petRotation,
  visible = true,
}) {
  const leashRef = useRef();

  const ownerClipRef = useRef();
  const petClipRef = useRef();

  const segmentRefs = useRef([]);

  const currentColor = useMemo(
    () => new THREE.Color(LEASH_COLORS.relaxed),
    []
  );

  const targetColor = useMemo(
    () => new THREE.Color(),
    []
  );

  const startPoint = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const endPoint = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const middlePoint = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const direction = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const verticalAxis = useMemo(
    () => new THREE.Vector3(0, 1, 0),
    []
  );

  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3()
      ),
    []
  );

  const points = useMemo(
    () =>
      Array.from(
        { length: LEASH_SEGMENTS + 1 },
        () => new THREE.Vector3()
      ),
    []
  );

  // ==========================================
  // ANIMATE LEASH
  // ==========================================

  useFrame((_, delta) => {
    if (!visible || !leashRef.current) return;

    const owner = ownerPosition?.current;
    const pet = petPosition?.current;

    if (!owner || !pet) return;

    const ownerAngle =
      ownerRotation?.current ?? 0;

    const petAngle =
      petRotation?.current ?? 0;

    // ======================================
    // OWNER'S RIGHT HAND
    // ======================================

    const handOffsetX = 0.35 * OWNER_SCALE;
    const handOffsetZ = 0.17 * OWNER_SCALE;

    const handHeight =
      0.12 + 1.405 * OWNER_SCALE;

    startPoint.set(
      owner.x +
        Math.cos(ownerAngle) * handOffsetX +
        Math.sin(ownerAngle) * handOffsetZ,

      handHeight,

      owner.z -
        Math.sin(ownerAngle) * handOffsetX +
        Math.cos(ownerAngle) * handOffsetZ
    );

    // ======================================
    // BRUNO'S COLLAR ATTACHMENT
    // ======================================

    const collarOffsetZ = 0.34;
    const collarHeight = 1.63;

    endPoint.set(
      pet.x +
        Math.sin(petAngle) * collarOffsetZ,

      collarHeight,

      pet.z +
        Math.cos(petAngle) * collarOffsetZ
    );

    // ======================================
    // LEASH TENSION
    // ======================================

    const distance = Math.hypot(
      owner.x - pet.x,
      owner.z - pet.z
    );

    const tension = THREE.MathUtils.clamp(
      distance /
        WALK_SETTINGS.maximumLeashLength,
      0,
      1
    );

    // More natural downward curve.
    // A relaxed leash hangs lower.
    const sag = THREE.MathUtils.lerp(
      1.2,
      0.04,
      tension
    );

    middlePoint
      .copy(startPoint)
      .add(endPoint)
      .multiplyScalar(0.5);

    middlePoint.y = Math.max(
      0.2,
      middlePoint.y - sag
    );

    curve.v0.copy(startPoint);
    curve.v1.copy(middlePoint);
    curve.v2.copy(endPoint);

    // ======================================
    // GENERATE LEASH CURVE
    // ======================================

    for (
      let index = 0;
      index <= LEASH_SEGMENTS;
      index++
    ) {
      curve.getPoint(
        index / LEASH_SEGMENTS,
        points[index]
      );
    }

    // ======================================
    // LEASH COLOR
    // ======================================

    if (
      distance >=
      WALK_SETTINGS.maximumLeashLength
    ) {
      targetColor.set(LEASH_COLORS.tight);
    } else if (
      distance >= WALK_SETTINGS.leashLength
    ) {
      targetColor.set(LEASH_COLORS.extended);
    } else {
      targetColor.set(LEASH_COLORS.relaxed);
    }

    currentColor.lerp(
      targetColor,
      Math.min(delta * 8, 1)
    );

    // ======================================
    // UPDATE LEASH SEGMENTS
    // ======================================

    for (
      let index = 0;
      index < LEASH_SEGMENTS;
      index++
    ) {
      const segment =
        segmentRefs.current[index];

      if (!segment) continue;

      const from = points[index];
      const to = points[index + 1];

      direction.subVectors(to, from);

      const length = direction.length();

      segment.position
        .copy(from)
        .add(to)
        .multiplyScalar(0.5);

      if (length > 0.0001) {
        direction.normalize();

        segment.quaternion.setFromUnitVectors(
          verticalAxis,
          direction
        );
      }

      segment.scale.set(
        1,
        Math.max(length + 0.012, 0.001),
        1
      );

      segment.material.color.copy(
        currentColor
      );
    }

    // ======================================
    // OWNER'S LEASH HANDLE
    // ======================================

    if (ownerClipRef.current) {
      ownerClipRef.current.position.copy(
        startPoint
      );

      ownerClipRef.current.rotation.y =
        ownerAngle;
    }

    // ======================================
    // BRUNO'S COLLAR CLIP
    // ======================================

    if (petClipRef.current) {
      petClipRef.current.position.copy(
        endPoint
      );

      petClipRef.current.rotation.y =
        petAngle;
    }
  });

  // ==========================================
  // RENDER LEASH
  // ==========================================

  return (
    <group
      ref={leashRef}
      visible={visible}
    >
      {/* Flexible pink leash */}
      {Array.from(
        { length: LEASH_SEGMENTS },
        (_, index) => (
          <mesh
            key={index}
            ref={(element) => {
              segmentRefs.current[index] =
                element;
            }}
          >
            <cylinderGeometry
              args={[
                LEASH_RADIUS,
                LEASH_RADIUS,
                1,
                8,
              ]}
            />

            <meshStandardMaterial
              color={LEASH_COLORS.relaxed}
              roughness={0.65}
              metalness={0.05}
            />
          </mesh>
        )
      )}

      {/* Owner's leash handle */}
      <group ref={ownerClipRef}>
        <mesh
          rotation={[0, Math.PI / 2, 0]}
          scale={[0.8, 1.5, 1]}
        >
          <torusGeometry
            args={[0.15, 0.035, 8, 24]}
          />

          <meshStandardMaterial
            color="#B83E73"
            roughness={0.7}
          />
        </mesh>
      </group>

      {/* Bruno's metallic collar clip */}
      <group ref={petClipRef}>
        <mesh>
          <torusGeometry
            args={[0.075, 0.02, 8, 20]}
          />

          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>

        <mesh position={[0, 0.075, 0]}>
          <sphereGeometry
            args={[0.045, 12, 12]}
          />

          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

export default PetLeash;