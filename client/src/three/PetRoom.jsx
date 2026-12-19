import { useState } from "react";
import { Html } from "@react-three/drei";

function InteractiveObject({
  children,
  position,
  rotation,
  activity,
  label,
  onCareAction,
  disabled,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        event.stopPropagation();

        if (!disabled) {
          setHovered(true);
        }
      }}
      onPointerOut={() => {
        setHovered(false);
      }}
      onClick={(event) => {
        event.stopPropagation();

        if (event.delta > 5 || disabled) return;

        onCareAction?.(activity);
        setHovered(false);
      }}
    >
      {children}

      {/* Interactive highlight */}
      {hovered && !disabled && (
        <>
          <mesh
            position={[0, 0.025, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry
              args={
                activity === "sleep"
                  ? [1.15, 1.22, 48]
                  : [0.48, 0.55, 48]
              }
            />

            <meshBasicMaterial
              color="#FFD166"
              transparent
              opacity={0.9}
            />
          </mesh>

          <Html
            position={[
              0,
              activity === "sleep" ? 1.2 : 0.8,
              0,
            ]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                background: "#FFFFFF",
                color: "#49382D",
                padding: "8px 14px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: "bold",
                whiteSpace: "nowrap",
                boxShadow:
                  "0 4px 15px rgba(0,0,0,0.15)",
              }}
            >
              {label}
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

// Interactive outdoor entrance
function OutdoorDoor({ onGoOutside, disabled }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={[-4.78, 0, -0.5]}
      rotation={[0, Math.PI / 2, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();

        if (!disabled) {
          setHovered(true);
        }
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();

        if (disabled || event.delta > 5) return;

        setHovered(false);
        onGoOutside?.();
      }}
    >
      {/* Door frame */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.65, 2.9, 0.18]} />
        <meshStandardMaterial
          color={
            hovered && !disabled
              ? "#D4A653"
              : "#805432"
          }
        />
      </mesh>

      {/* Wooden door */}
      <mesh position={[0, 1.4, 0.12]} castShadow>
        <boxGeometry args={[1.4, 2.75, 0.15]} />
        <meshStandardMaterial color="#B88756" />
      </mesh>

      {/* Upper decorative panel */}
      <mesh position={[0, 2.05, 0.21]}>
        <boxGeometry args={[1.08, 0.95, 0.04]} />
        <meshStandardMaterial color="#96663D" />
      </mesh>

      <mesh position={[0, 2.05, 0.24]}>
        <boxGeometry args={[0.92, 0.79, 0.03]} />
        <meshStandardMaterial color="#C99A6B" />
      </mesh>

      {/* Lower decorative panel */}
      <mesh position={[0, 0.75, 0.21]}>
        <boxGeometry args={[1.08, 0.95, 0.04]} />
        <meshStandardMaterial color="#96663D" />
      </mesh>

      <mesh position={[0, 0.75, 0.24]}>
        <boxGeometry args={[0.92, 0.79, 0.03]} />
        <meshStandardMaterial color="#C99A6B" />
      </mesh>

      {/* Golden handle plate */}
      <mesh position={[0.49, 1.35, 0.24]}>
        <boxGeometry args={[0.14, 0.3, 0.04]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>

      {/* Door handle */}
      <mesh position={[0.49, 1.4, 0.32]}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial
          color="#FFD166"
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Door hinges */}
      {[0.55, 2.25].map((height) => (
        <mesh
          key={height}
          position={[-0.7, height, 0.17]}
        >
          <cylinderGeometry
            args={[0.055, 0.055, 0.25, 12]}
          />
          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.5}
          />
        </mesh>
      ))}

      {/* Permanent backyard sign */}
      <mesh position={[0, 3.15, 0.05]}>
        <boxGeometry args={[1.65, 0.42, 0.12]} />
        <meshStandardMaterial color="#F4DFC2" />
      </mesh>

      <Html
        position={[0, 3.15, 0.16]}
        center
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            color: "#49382D",
            fontSize: "13px",
            fontWeight: "bold",
            whiteSpace: "nowrap",
          }}
        >
          🌳 Backyard
        </div>
      </Html>

      {/* Door hover message */}
      {hovered && !disabled && (
        <Html
          position={[0, 1.7, 0.65]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: "#FFFFFF",
              color: "#49382D",
              padding: "10px 16px",
              borderRadius: "12px",
              fontSize: "13px",
              fontWeight: "bold",
              whiteSpace: "nowrap",
              boxShadow:
                "0 4px 15px rgba(0,0,0,0.15)",
            }}
          >
            🚪 Go Outside
          </div>
        </Html>
      )}
    </group>
  );
}

function PetRoom({
  petName = "Bruno",
  onCareAction,
  onGoOutside,
  disabled = false,
}) {
  return (
    <group>

      {/* Wooden floor */}
      <mesh
        position={[0, -0.12, 0]}
        receiveShadow
      >
        <boxGeometry args={[10, 0.2, 10]} />
        <meshStandardMaterial color="#CDA77D" />
      </mesh>

      {/* Wooden floor lines */}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh
          key={i}
          position={[-4.75 + i * 0.5, -0.017, 0]}
        >
          <boxGeometry args={[0.012, 0.005, 10]} />
          <meshStandardMaterial color="#B38B64" />
        </mesh>
      ))}

      {/* Back wall */}
      <mesh
        position={[0, 2.5, -5]}
        receiveShadow
      >
        <boxGeometry args={[10, 5, 0.2]} />
        <meshStandardMaterial color="#F3E8D8" />
      </mesh>

      {/* Left wall */}
      <mesh
        position={[-5, 2.5, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.2, 5, 10]} />
        <meshStandardMaterial color="#E8DDCC" />
      </mesh>

      {/* Back wall skirting */}
      <mesh position={[0, 0.12, -4.85]}>
        <boxGeometry args={[10, 0.24, 0.1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Left wall skirting */}
      <mesh position={[-4.85, 0.12, 0]}>
        <boxGeometry args={[0.1, 0.24, 10]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Interactive backyard door */}
      <OutdoorDoor
        onGoOutside={onGoOutside}
        disabled={disabled}
      />

      {/* Window */}
      <group position={[1.8, 3.1, -4.85]}>

        <mesh>
          <boxGeometry args={[3, 2.1, 0.15]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        <mesh position={[0, 0, 0.09]}>
          <boxGeometry args={[2.75, 1.85, 0.03]} />
          <meshBasicMaterial color="#A9D9F5" />
        </mesh>

        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[0.09, 1.9, 0.08]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[2.8, 0.09, 0.08]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        <mesh position={[0, -1.05, 0.15]}>
          <boxGeometry args={[3.2, 0.15, 0.45]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

      </group>

      {/* Curtains */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[
            1.8 + side * 1.6,
            3.1,
            -4.55,
          ]}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <mesh
              key={i}
              position={[i * 0.13 - 0.26, 0, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.1, 0.1, 2.5, 12]}
              />
              <meshStandardMaterial color="#D5A5A0" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Sofa */}
      <group position={[-2.3, 0, -3.5]}>

        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[3.3, 0.65, 1.5]} />
          <meshStandardMaterial color="#8FAF98" />
        </mesh>

        <mesh position={[0, 1, -0.65]} castShadow>
          <boxGeometry args={[3.3, 1.2, 0.35]} />
          <meshStandardMaterial color="#8FAF98" />
        </mesh>

        {/* Armrests */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 1.5, 0.8, 0]}
            castShadow
          >
            <boxGeometry args={[0.35, 0.8, 1.5]} />
            <meshStandardMaterial color="#789C83" />
          </mesh>
        ))}

        {/* Seat cushions */}
        {[-0.7, 0.7].map((x) => (
          <mesh
            key={x}
            position={[x, 0.8, 0.05]}
            castShadow
          >
            <boxGeometry args={[1.3, 0.25, 1.1]} />
            <meshStandardMaterial color="#A9C4AE" />
          </mesh>
        ))}

        {/* Decorative pillows */}
        {[-0.95, 0.95].map((x, i) => (
          <mesh
            key={x}
            position={[x, 1.2, -0.3]}
            rotation={[
              0.15,
              0,
              i === 0 ? 0.15 : -0.15,
            ]}
            castShadow
          >
            <boxGeometry args={[0.65, 0.65, 0.22]} />

            <meshStandardMaterial
              color={
                i === 0 ? "#E7B6AC" : "#F1D69A"
              }
            />
          </mesh>
        ))}

      </group>

      {/* Circular carpet */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        receiveShadow
      >
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial color="#E5C9B7" />
      </mesh>

      {/* Carpet border */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.009, 0]}
      >
        <ringGeometry args={[2.05, 2.15, 64]} />
        <meshStandardMaterial color="#C99E8A" />
      </mesh>

      {/* Interactive bed */}
      <InteractiveObject
        position={[3, 0, -2.8]}
        activity="sleep"
        label={`💤 Let ${petName} Sleep`}
        onCareAction={onCareAction}
        disabled={disabled}
      >

        {/* Bed base */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry
            args={[1.05, 1.05, 0.3, 48]}
          />
          <meshStandardMaterial color="#D99DA8" />
        </mesh>

        {/* Soft cushion */}
        <mesh
          position={[0, 0.35, 0]}
          scale={[1, 0.22, 1]}
        >
          <sphereGeometry args={[0.85, 32, 32]} />
          <meshStandardMaterial color="#F8DCE3" />
        </mesh>

        {/* Raised bed border */}
        <mesh
          position={[0, 0.4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <torusGeometry args={[0.9, 0.17, 16, 48]} />
          <meshStandardMaterial color="#C98595" />
        </mesh>

      </InteractiveObject>

      {/* Interactive food and water bowls */}
      {[
        {
          x: -3,
          color: "#E4A15D",
          food: true,
          activity: "feed",
          label: `🍖 Feed ${petName}`,
        },
        {
          x: -2,
          color: "#72B7D5",
          food: false,
          activity: "drink",
          label: "💧 Give Water",
        },
      ].map((bowl) => (
        <InteractiveObject
          key={bowl.x}
          position={[bowl.x, 0, 1.8]}
          activity={bowl.activity}
          label={bowl.label}
          onCareAction={onCareAction}
          disabled={disabled}
        >

          {/* Bowl base */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry
              args={[0.42, 0.32, 0.24, 32]}
            />
            <meshStandardMaterial color={bowl.color} />
          </mesh>

          {/* Bowl rim */}
          <mesh
            position={[0, 0.24, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry
              args={[0.36, 0.06, 12, 32]}
            />
            <meshStandardMaterial color={bowl.color} />
          </mesh>

          {/* Bowl contents */}
          <mesh position={[0, 0.235, 0]}>
            <cylinderGeometry
              args={[0.31, 0.31, 0.02, 32]}
            />

            <meshStandardMaterial
              color={
                bowl.food ? "#80502B" : "#A4E2F4"
              }
              roughness={bowl.food ? 0.9 : 0.15}
            />
          </mesh>

          {/* Puppy food pieces */}
          {bowl.food &&
            Array.from({ length: 12 }, (_, i) => (
              <mesh
                key={i}
                position={[
                  Math.cos(i * 2.4) * 0.22,
                  0.27,
                  Math.sin(i * 2.4) * 0.22,
                ]}
              >
                <sphereGeometry
                  args={[0.055, 10, 10]}
                />
                <meshStandardMaterial color="#A87543" />
              </mesh>
            ))}

        </InteractiveObject>
      ))}

      {/* Interactive tennis ball */}
      <InteractiveObject
        position={[2.8, 0, 1.5]}
        activity="play"
        label={`🎾 Play with ${petName}`}
        onCareAction={onCareAction}
        disabled={disabled}
      >
        <mesh position={[0, 0.23, 0]} castShadow>
          <sphereGeometry args={[0.23, 24, 24]} />
          <meshStandardMaterial color="#B8DB43" />
        </mesh>

        {/* Larger invisible touch area */}
        <mesh position={[0, 0.23, 0]}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

      </InteractiveObject>

      {/* Interactive chew bone */}
      <InteractiveObject
        position={[2.4, 0, 2.5]}
        rotation={[0, 0.5, 0]}
        activity="chew"
        label="🦴 Chew Bone"
        onCareAction={onCareAction}
        disabled={disabled}
      >
        <group position={[0, 0.13, 0]}>

          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[0.09, 0.09, 0.55, 16]}
            />
            <meshStandardMaterial color="#F5E5CC" />
          </mesh>

          {[-1, 1].map((side) =>
            [-1, 1].map((end) => (
              <mesh
                key={`${side}-${end}`}
                position={[
                  side * 0.28,
                  0,
                  end * 0.08,
                ]}
              >
                <sphereGeometry
                  args={[0.13, 16, 16]}
                />
                <meshStandardMaterial color="#F5E5CC" />
              </mesh>
            ))
          )}

        </group>

        {/* Larger invisible touch area */}
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.9, 0.4, 0.5]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

      </InteractiveObject>

      {/* Indoor plant */}
      <group position={[4, 0, -4]}>

        {/* Plant pot */}
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry
            args={[0.4, 0.28, 0.7, 24]}
          />
          <meshStandardMaterial color="#D18D6D" />
        </mesh>

        {/* Soil */}
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry
            args={[0.35, 0.35, 0.03, 24]}
          />
          <meshStandardMaterial color="#65452E" />
        </mesh>

        {/* Stem */}
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry
            args={[0.045, 0.06, 1, 12]}
          />
          <meshStandardMaterial color="#507B3B" />
        </mesh>

        {/* Leaves */}
        {Array.from({ length: 7 }, (_, i) => {
          const angle = (i / 7) * Math.PI * 2;

          return (
            <mesh
              key={i}
              position={[
                Math.cos(angle) * 0.35,
                1.1 + i * 0.1,
                Math.sin(angle) * 0.35,
              ]}
              rotation={[0.4, angle, 0.6]}
              scale={[0.5, 1.2, 0.2]}
              castShadow
            >
              <sphereGeometry
                args={[0.3, 16, 16]}
              />

              <meshStandardMaterial
                color={
                  i % 2 === 0
                    ? "#548B48"
                    : "#79A85A"
                }
              />
            </mesh>
          );
        })}

      </group>

      {/* Wall picture frame */}
      <group position={[-2.5, 3.2, -4.83]}>

        <mesh>
          <boxGeometry args={[1.5, 1.2, 0.12]} />
          <meshStandardMaterial color="#A67C52" />
        </mesh>

        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[1.3, 1, 0.03]} />
          <meshStandardMaterial color="#F8EAD6" />
        </mesh>

        {/* Paw print */}
        <mesh position={[0, -0.15, 0.1]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial color="#B98B63" />
        </mesh>

        {[-0.3, -0.1, 0.1, 0.3].map((x, i) => (
          <mesh
            key={i}
            position={[
              x,
              Math.abs(x) < 0.2 ? 0.23 : 0.12,
              0.1,
            ]}
          >
            <sphereGeometry
              args={[0.085, 16, 16]}
            />
            <meshStandardMaterial color="#B98B63" />
          </mesh>
        ))}

      </group>

    </group>
  );
}

export default PetRoom;