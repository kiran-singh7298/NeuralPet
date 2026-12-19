import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";

// ==========================================
// NEURALPET - 3D OWNER CHARACTER
// ==========================================

function PetOwner({
  ownerPosition,
  ownerRotation,
  visible = true,
  showLabel = true,
  shirtColor = "#7696C4",
  pantsColor = "#35465C",
  skinColor = "#D6A17C",
  hairColor = "#382A23",
}) {
  const rootRef = useRef();
  const modelRef = useRef();
  const headRef = useRef();

  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const leftLegRef = useRef();
  const rightLegRef = useRef();

  const previousPosition = useRef(null);
  const walkPhase = useRef(0);
  const currentSpeed = useRef(0);

  const shoeColor = "#F5F5F5";

  // ==========================================
  // OWNER MOVEMENT AND ANIMATION
  // ==========================================

  useFrame(({ clock }, delta) => {
    if (!visible || !rootRef.current) return;

    const position = ownerPosition?.current;

    if (!position) return;

    const time = clock.getElapsedTime();

    const dt = Math.max(
      Math.min(delta, 0.05),
      0.001
    );

    const smoothing = Math.min(dt * 12, 1);

    // Calculate movement speed
    if (!previousPosition.current) {
      previousPosition.current = {
        x: position.x,
        z: position.z,
      };
    }

    const distance = Math.hypot(
      position.x - previousPosition.current.x,
      position.z - previousPosition.current.z
    );

    const speed = distance / dt;

    currentSpeed.current +=
      (speed - currentSpeed.current) *
      smoothing;

    previousPosition.current = {
      x: position.x,
      z: position.z,
    };

    const moving =
      currentSpeed.current > 0.08;

    const running =
      currentSpeed.current > 2.4;

    // Update owner position
    rootRef.current.position.set(
      position.x,
      0.12,
      position.z
    );

    rootRef.current.rotation.y =
      ownerRotation?.current ?? 0;

    // Walking cycle
    if (moving) {
      walkPhase.current +=
        dt * (running ? 13 : 8);
    }

    const phase = walkPhase.current;

    const swingAmount = running
      ? 0.85
      : 0.45;

    const legSwing = moving
      ? Math.sin(phase) * swingAmount
      : 0;

    const armSwing = moving
      ? Math.sin(phase) * 0.35
      : 0;

    // Left leg
    if (leftLegRef.current) {
      leftLegRef.current.rotation.x +=
        (legSwing -
          leftLegRef.current.rotation.x) *
        smoothing;
    }

    // Right leg
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x +=
        (-legSwing -
          rightLegRef.current.rotation.x) *
        smoothing;
    }

    // Free arm movement
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x +=
        (-armSwing -
          leftArmRef.current.rotation.x) *
        smoothing;
    }

    // Right arm holds the leash
    if (rightArmRef.current) {
      const leashArmAngle = -0.3;

      rightArmRef.current.rotation.x +=
        (leashArmAngle -
          rightArmRef.current.rotation.x) *
        smoothing;
    }

    // Natural body movement
    if (modelRef.current) {
      const bounce = moving
        ? Math.abs(Math.sin(phase)) *
          (running ? 0.08 : 0.035)
        : 0;

      const bodyLean = running
        ? 0.15
        : moving
          ? 0.05
          : 0;

      modelRef.current.position.y +=
        (bounce -
          modelRef.current.position.y) *
        smoothing;

      modelRef.current.rotation.x +=
        (bodyLean -
          modelRef.current.rotation.x) *
        smoothing;

      modelRef.current.rotation.z =
        moving
          ? Math.sin(phase) * 0.025
          : Math.sin(time * 1.2) * 0.008;
    }

    // Subtle head movement
    if (headRef.current) {
      const headMovement = moving
        ? Math.sin(phase) * 0.025
        : Math.sin(time * 0.7) * 0.04;

      headRef.current.rotation.y =
        headMovement;
    }
  });

  // ==========================================
  // RENDER OWNER CHARACTER
  // ==========================================

  return (
    <group
      ref={rootRef} scale={1.5}
      visible={visible}
    >
      <group ref={modelRef}>

        {/* Owner label */}
        {showLabel && visible && (
          <Html
            position={[0, 2.95, 0]}
            center
            style={{
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background:
                  "rgba(255,255,255,0.95)",
                color: "#35465C",
                padding: "6px 14px",
                borderRadius: "12px",
                fontSize: "12px",
                fontWeight: "bold",
                whiteSpace: "nowrap",
                boxShadow:
                  "0 3px 12px rgba(0,0,0,0.12)",
              }}
            >
              You
            </div>
          </Html>
        )}

        {/* Torso */}
        <mesh
          position={[0, 1.65, 0]}
          scale={[1, 1.35, 0.65]}
          castShadow
        >
          <sphereGeometry
            args={[0.34, 20, 20]}
          />

          <meshStandardMaterial
            color={shirtColor}
            roughness={0.9}
          />
        </mesh>

        {/* Waist */}
        <mesh
          position={[0, 1.2, 0]}
          scale={[1, 0.55, 0.7]}
          castShadow
        >
          <sphereGeometry
            args={[0.29, 16, 16]}
          />

          <meshStandardMaterial
            color={pantsColor}
          />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 2.08, 0]}>
          <cylinderGeometry
            args={[0.1, 0.12, 0.22, 12]}
          />

          <meshStandardMaterial
            color={skinColor}
          />
        </mesh>

        {/* Head */}
        <group
          ref={headRef}
          position={[0, 2.38, 0]}
        >
          {/* Face */}
          <mesh
            scale={[0.9, 1.1, 0.9]}
            castShadow
          >
            <sphereGeometry
              args={[0.28, 24, 24]}
            />

            <meshStandardMaterial
              color={skinColor}
            />
          </mesh>

          {/* Hair */}
          <mesh
            position={[0, 0.15, -0.035]}
            scale={[1, 0.7, 1]}
            castShadow
          >
            <sphereGeometry
              args={[0.285, 20, 20]}
            />

            <meshStandardMaterial
              color={hairColor}
            />
          </mesh>

          {/* Ears */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[
                side * 0.25,
                -0.015,
                0,
              ]}
              scale={[0.6, 1, 0.75]}
            >
              <sphereGeometry
                args={[0.075, 12, 12]}
              />

              <meshStandardMaterial
                color={skinColor}
              />
            </mesh>
          ))}

          {/* Eyes */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[
                side * 0.095,
                0.035,
                0.235,
              ]}
            >
              <mesh
                scale={[1, 0.8, 0.5]}
              >
                <sphereGeometry
                  args={[0.045, 12, 12]}
                />

                <meshStandardMaterial
                  color="#FFFFFF"
                />
              </mesh>

              <mesh
                position={[0, 0, 0.022]}
              >
                <sphereGeometry
                  args={[0.024, 12, 12]}
                />

                <meshStandardMaterial
                  color="#30251F"
                />
              </mesh>
            </group>
          ))}

          {/* Nose */}
          <mesh
            position={[0, -0.025, 0.265]}
            scale={[0.7, 1, 0.8]}
          >
            <sphereGeometry
              args={[0.055, 12, 12]}
            />

            <meshStandardMaterial
              color={skinColor}
            />
          </mesh>

          {/* Smile */}
          <mesh
            position={[0, -0.12, 0.23]}
            rotation={[0, 0, Math.PI]}
          >
            <torusGeometry
              args={[
                0.065,
                0.009,
                8,
                20,
                Math.PI,
              ]}
            />

            <meshStandardMaterial
              color="#805346"
            />
          </mesh>
        </group>

        {/* Animated arms */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={
              side === -1
                ? leftArmRef
                : rightArmRef
            }
            position={[
              side * 0.35,
              1.95,
              0,
            ]}
          >
            {/* Shirt sleeve */}
            <mesh
              position={[0, -0.12, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.13, 0.115, 0.3, 12]}
              />

              <meshStandardMaterial
                color={shirtColor}
              />
            </mesh>

            {/* Forearm */}
            <mesh
              position={[0, -0.38, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.09, 0.075, 0.3, 12]}
              />

              <meshStandardMaterial
                color={skinColor}
              />
            </mesh>

            {/* Hand */}
            <mesh
              position={[0, -0.57, 0]}
              scale={[0.85, 1.1, 0.8]}
            >
              <sphereGeometry
                args={[0.095, 12, 12]}
              />

              <meshStandardMaterial
                color={skinColor}
              />
            </mesh>
          </group>
        ))}

        {/* Animated legs */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={
              side === -1
                ? leftLegRef
                : rightLegRef
            }
            position={[
              side * 0.15,
              1.15,
              0,
            ]}
          >
            {/* Upper leg */}
            <mesh
              position={[0, -0.25, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.14, 0.115, 0.5, 12]}
              />

              <meshStandardMaterial
                color={pantsColor}
              />
            </mesh>

            {/* Lower leg */}
            <mesh
              position={[0, -0.73, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.115, 0.095, 0.5, 12]}
              />

              <meshStandardMaterial
                color={pantsColor}
              />
            </mesh>

            {/* Shoe */}
            <mesh
              position={[0, -1.04, 0.09]}
              scale={[0.8, 0.5, 1.5]}
              castShadow
            >
              <sphereGeometry
                args={[0.16, 16, 16]}
              />

              <meshStandardMaterial
                color={shoeColor}
              />
            </mesh>

            {/* Shoe sole */}
            <mesh
              position={[0, -1.1, 0.09]}
              scale={[0.85, 0.18, 1.55]}
            >
              <sphereGeometry
                args={[0.16, 12, 12]}
              />

              <meshStandardMaterial
                color="#59616B"
              />
            </mesh>
          </group>
        ))}

      </group>
    </group>
  );
}

export default PetOwner;