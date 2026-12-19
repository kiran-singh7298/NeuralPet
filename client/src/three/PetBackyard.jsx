import { useState } from "react";
import { Html } from "@react-three/drei";

// Interactive outdoor objects
function InteractiveArea({
  children,
  position,
  label,
  onClick,
  disabled = false,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (!disabled) setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();

        if (!disabled && event.delta <= 5) {
          onClick?.();
        }
      }}
    >
      {children}

      {hovered && !disabled && (
        <Html
          position={[0, 1.5, 0]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: "#FFFFFF",
              padding: "10px 16px",
              borderRadius: "12px",
              fontWeight: "bold",
              fontSize: "13px",
              whiteSpace: "nowrap",
              color: "#49382D",
              boxShadow:
                "0 4px 15px rgba(0,0,0,0.15)",
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

// Wooden fence
function Fence({ position, rotation = 0, length = 10 }) {
  const posts = Array.from(
    { length: Math.floor(length / 0.5) + 1 },
    (_, index) => index * 0.5 - length / 2
  );

  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
    >
      {posts.map((x, index) => (
        <mesh
          key={index}
          position={[x, 0.75, 0]}
          castShadow
        >
          <boxGeometry args={[0.18, 1.5, 0.18]} />
          <meshStandardMaterial color="#B88756" />
        </mesh>
      ))}

      {[0.4, 1.1].map((height) => (
        <mesh
          key={height}
          position={[0, height, 0]}
          castShadow
        >
          <boxGeometry args={[length, 0.15, 0.12]} />
          <meshStandardMaterial color="#96663D" />
        </mesh>
      ))}
    </group>
  );
}

// Garden tree
function Tree({ position, size = 1 }) {
  return (
    <group position={position} scale={size}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.23, 1.6, 8]} />
        <meshStandardMaterial color="#805432" />
      </mesh>

      <mesh position={[0, 2, 0]} castShadow>
        <sphereGeometry args={[0.85, 16, 16]} />
        <meshStandardMaterial color="#4F9145" />
      </mesh>

      <mesh position={[-0.5, 1.8, 0]} castShadow>
        <sphereGeometry args={[0.55, 12, 12]} />
        <meshStandardMaterial color="#65A952" />
      </mesh>

      <mesh position={[0.5, 1.9, 0]} castShadow>
        <sphereGeometry args={[0.6, 12, 12]} />
        <meshStandardMaterial color="#599B48" />
      </mesh>
    </group>
  );
}

// Garden flowers
function Flower({ position, color }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.3, 6]} />
        <meshStandardMaterial color="#397D39" />
      </mesh>

      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;

        return (
          <mesh
            key={index}
            position={[
              Math.cos(angle) * 0.09,
              0.32,
              Math.sin(angle) * 0.09,
            ]}
          >
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      })}

      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#FFD54F" />
      </mesh>
    </group>
  );
}

function PetBackyard({
  onReturnInside,
  onPottyArea,
  onWalkRequest,
  disabled = false,
}) {
  return (
    <group>
      {/* Grass ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial
          color="#8BBF69"
          roughness={1}
        />
      </mesh>

      {/* Backyard fencing */}
      <Fence position={[0, 0, -5]} />

      <Fence
        position={[-5, 0, 0]}
        rotation={Math.PI / 2}
      />

      <Fence
        position={[5, 0, 0]}
        rotation={Math.PI / 2}
      />

      {/* Garden trees */}
      <Tree position={[-3.8, 0, -3.7]} size={1.1} />
      <Tree position={[3.8, 0, -3.7]} size={0.9} />

      {/* Flower garden */}
      {Array.from({ length: 8 }, (_, index) => (
        <Flower
          key={index}
          position={[
            -4.3 + index * 0.45,
            0,
            -4.3,
          ]}
          color={
            ["#F48FB1", "#FF7043", "#BA68C8", "#FFFFFF"][
              index % 4
            ]
          }
        />
      ))}

      {/* Stepping stone pathway */}
      {Array.from({ length: 7 }, (_, index) => (
        <mesh
          key={index}
          position={[0, 0.025, -3.8 + index * 0.7]}
          receiveShadow
        >
          <cylinderGeometry args={[0.42, 0.46, 0.05, 8]} />
          <meshStandardMaterial color="#D9CBB8" />
        </mesh>
      ))}

      {/* House entrance */}
      <InteractiveArea
        position={[0, 0, -4.7]}
        label="🏠 Return Inside"
        onClick={onReturnInside}
        disabled={disabled}
      >
        {/* House wall */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <boxGeometry args={[3, 3.2, 0.3]} />
          <meshStandardMaterial color="#F4DFC2" />
        </mesh>

        {/* Door frame */}
        <mesh position={[0, 1.15, 0.18]}>
          <boxGeometry args={[1.4, 2.3, 0.15]} />
          <meshStandardMaterial color="#805432" />
        </mesh>

        {/* Door */}
        <mesh position={[0, 1.1, 0.28]}>
          <boxGeometry args={[1.15, 2.15, 0.1]} />
          <meshStandardMaterial color="#A87345" />
        </mesh>

        {/* Door handle */}
        <mesh position={[0.4, 1.05, 0.38]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial
            color="#FFD166"
            metalness={0.5}
          />
        </mesh>

        <Html
          position={[0, 2.65, 0.3]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: "#FFFFFF",
              padding: "6px 12px",
              borderRadius: "8px",
              fontWeight: "bold",
              whiteSpace: "nowrap",
            }}
          >
            🏠 Home
          </div>
        </Html>
      </InteractiveArea>

      {/* Designated potty area */}
      <InteractiveArea
        position={[2.8, 0, 2.5]}
        label="🐾 Use Potty Area"
        onClick={onPottyArea}
        disabled={disabled}
      >
        {/* Gravel surface */}
        <mesh position={[0, 0.035, 0]} receiveShadow>
          <boxGeometry args={[2.5, 0.07, 2.5]} />
          <meshStandardMaterial color="#C9B99D" />
        </mesh>

        {/* Wooden border */}
        {[-1.25, 1.25].map((x) => (
          <mesh
            key={`side-${x}`}
            position={[x, 0.12, 0]}
          >
            <boxGeometry args={[0.12, 0.24, 2.5]} />
            <meshStandardMaterial color="#A87345" />
          </mesh>
        ))}

        {/* Back border */}
        <mesh position={[0, 0.12, 1.25]}>
          <boxGeometry args={[2.5, 0.24, 0.12]} />
          <meshStandardMaterial color="#A87345" />
        </mesh>

        {/* Potty area sign */}
        <mesh position={[0, 0.65, 1.1]}>
          <boxGeometry args={[0.1, 1.3, 0.1]} />
          <meshStandardMaterial color="#805432" />
        </mesh>

        <mesh position={[0, 1.25, 1.1]}>
          <boxGeometry args={[1.3, 0.5, 0.12]} />
          <meshStandardMaterial color="#F5DFC0" />
        </mesh>

        <Html
          position={[0, 1.25, 1.18]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              fontSize: "12px",
              fontWeight: "bold",
              color: "#49382D",
              whiteSpace: "nowrap",
            }}
          >
            🐾 Potty Area
          </div>
        </Html>
      </InteractiveArea>

      {/* Outdoor tennis ball */}
      <mesh position={[-2.5, 0.23, 1.5]} castShadow>
        <sphereGeometry args={[0.23, 16, 16]} />
        <meshStandardMaterial color="#D4E83D" />
      </mesh>

      {/* Outdoor water bowl */}
      <group position={[-2.8, 0, -1.5]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.42, 0.32, 0.24, 24]} />
          <meshStandardMaterial color="#529BD4" />
        </mesh>

        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.025, 24]} />
          <meshStandardMaterial
            color="#A7DDF5"
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Gate for future outdoor walks */}
      <InteractiveArea
        position={[0, 0, 4.8]}
        label="🦮 Go for a Walk"
        onClick={onWalkRequest}
        disabled={disabled}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <mesh
            key={index}
            position={[-0.9 + index * 0.36, 0.65, 0]}
            castShadow
          >
            <boxGeometry args={[0.25, 1.3, 0.12]} />
            <meshStandardMaterial color="#B88756" />
          </mesh>
        ))}

        {[0.3, 1.0].map((height) => (
          <mesh
            key={height}
            position={[0, height, 0]}
          >
            <boxGeometry args={[2, 0.12, 0.15]} />
            <meshStandardMaterial color="#96663D" />
          </mesh>
        ))}

        <Html
          position={[0, 1.7, 0]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: "#FFFFFF",
              padding: "6px 12px",
              borderRadius: "8px",
              fontWeight: "bold",
              whiteSpace: "nowrap",
            }}
          >
            🦮 Walking Gate
          </div>
        </Html>
      </InteractiveArea>
    </group>
  );
}

export default PetBackyard;