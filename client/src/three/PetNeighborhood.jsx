import { useState } from "react";
import { Html } from "@react-three/drei";

import {
  WALK_LOCATIONS,
  SNIFF_LOCATIONS,
} from "../utils/petWalk";

// ==========================================
// SAFE INTERACTION POSITIONS
// ==========================================

const INTERACTION_LOCATIONS = {
  tree: {
    id: 1,
    name: "Explore Tree",
    x: -7,
    z: 10,
    ownerTarget: { x: -4.3, z: 12 },
    petTarget: { x: -5.7, z: 10 },
    message: "Bruno is sniffing the tree.",
  },

  flowers: {
    id: 2,
    name: "Flower Garden",
    x: -8,
    z: -5,
    ownerTarget: { x: -4.3, z: -5 },
    petTarget: { x: -5.6, z: -5 },
    message: "Bruno is smelling the flowers.",
  },

  restingArea: {
    ...WALK_LOCATIONS.restingArea,
    ownerTarget: { x: 8, z: -7.2 },
    petTarget: { x: 10, z: -7.2 },
  },

  waterStation: {
    ...WALK_LOCATIONS.waterStation,
    ownerTarget: { x: 10, z: -8.2 },
    petTarget: { x: 12, z: -8.65 },
  },

  pottyArea: {
    ...WALK_LOCATIONS.pottyArea,
    ownerTarget: { x: 14, z: -12.7 },
    petTarget: { x: 14, z: -15.7 },
  },
};

// ==========================================
// INTERACTIVE LOCATION
// ==========================================

function InteractiveLocation({
  position,
  label,
  icon,
  onSelect,
  disabled = false,
  children,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();

        if (disabled || event.delta > 5) return;

        onSelect?.();
      }}
    >
      {children}

      {hovered && !disabled && (
        <>
          <mesh
            position={[0, 0.08, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.8, 0.9, 32]} />
            <meshBasicMaterial color="#FFD700" />
          </mesh>

          <Html
            position={[0, 2.5, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                background: "#FFFFFF",
                padding: "9px 15px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: "bold",
                color: "#49382D",
                whiteSpace: "nowrap",
                boxShadow:
                  "0 4px 15px rgba(0,0,0,0.15)",
              }}
            >
              {icon} {label}
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

// ==========================================
// REUSABLE GEOMETRY
// ==========================================

function Box({
  position = [0, 0, 0],
  size,
  color,
  rotation = [0, 0, 0],
  onClick,
  castShadow = false,
  receiveShadow = false,
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      onClick={onClick}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Sphere({
  position = [0, 0, 0],
  radius,
  color,
  castShadow = false,
}) {
  return (
    <mesh
      position={position}
      castShadow={castShadow}
    >
      <sphereGeometry args={[radius, 12, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Cylinder({
  position = [0, 0, 0],
  args,
  color,
  castShadow = false,
}) {
  return (
    <mesh
      position={position}
      castShadow={castShadow}
    >
      <cylinderGeometry args={args} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// ==========================================
// LOCATION SIGN
// ==========================================

function LocationSign({
  position,
  text,
  color = "#4F9145",
}) {
  return (
    <group position={position}>
      <Box
        position={[0, 0.7, 0]}
        size={[0.12, 1.4, 0.12]}
        color="#795638"
      />

      <Box
        position={[0, 1.5, 0]}
        size={[2.2, 0.65, 0.12]}
        color={color}
      />

      <Html
        position={[0, 1.5, 0.09]}
        center
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            background: color,
            color: "#FFFFFF",
            padding: "6px 10px",
            borderRadius: "5px",
            fontSize: "12px",
            fontWeight: "bold",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </div>
      </Html>
    </group>
  );
}

// ==========================================
// TREE
// ==========================================

function Tree({
  position,
  size = 1,
  color = "#639C48",
}) {
  return (
    <group position={position} scale={size}>
      <Cylinder
        position={[0, 0.9, 0]}
        args={[0.15, 0.23, 1.8, 8]}
        color="#805A36"
        castShadow
      />

      <Sphere
        position={[0, 2.3, 0]}
        radius={1.05}
        color={color}
        castShadow
      />

      <Sphere
        position={[-0.55, 2.1, 0.2]}
        radius={0.7}
        color="#79B45B"
        castShadow
      />

      <Sphere
        position={[0.55, 2.25, -0.2]}
        radius={0.7}
        color="#56883D"
        castShadow
      />
    </group>
  );
}

// ==========================================
// FLOWER
// ==========================================

function Flower({
  position,
  color = "#E88CA5",
}) {
  return (
    <group position={position}>
      <Cylinder
        position={[0, 0.17, 0]}
        args={[0.025, 0.025, 0.34, 6]}
        color="#4F9145"
      />

      {[0, 1, 2, 3, 4].map((index) => {
        const angle =
          (index / 5) * Math.PI * 2;

        return (
          <Sphere
            key={index}
            position={[
              Math.cos(angle) * 0.095,
              0.35,
              Math.sin(angle) * 0.095,
            ]}
            radius={0.075}
            color={color}
          />
        );
      })}

      <Sphere
        position={[0, 0.38, 0]}
        radius={0.065}
        color="#FFD45B"
      />
    </group>
  );
}

// ==========================================
// HOUSE
// ==========================================

function House({
  position,
  color = "#E8D0B2",
  roofColor = "#A85D4A",
  rotation = 0,
}) {
  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
    >
      <Box
        position={[0, 1.5, 0]}
        size={[4, 3, 3.5]}
        color={color}
        castShadow
        receiveShadow
      />

      <mesh
        position={[0, 3.55, 0]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
      >
        <coneGeometry args={[3.05, 1.6, 4]} />
        <meshStandardMaterial color={roofColor} />
      </mesh>

      <Box
        position={[0, 0.9, 1.77]}
        size={[0.85, 1.8, 0.1]}
        color="#795638"
      />

      <Sphere
        position={[0.28, 0.9, 1.85]}
        radius={0.055}
        color="#D4AF37"
      />

      {[-1.2, 1.2].map((x) => (
        <group
          key={x}
          position={[x, 1.9, 1.78]}
        >
          <Box
            size={[0.9, 0.9, 0.1]}
            color="#FFFFFF"
          />

          <Box
            position={[0, 0, 0.06]}
            size={[0.75, 0.75, 0.04]}
            color="#9ACDE7"
          />

          <Box
            position={[0, 0, 0.1]}
            size={[0.06, 0.8, 0.03]}
            color="#FFFFFF"
          />

          <Box
            position={[0, 0, 0.1]}
            size={[0.8, 0.06, 0.03]}
            color="#FFFFFF"
          />
        </group>
      ))}

      <Box
        position={[0, 0.08, 2.1]}
        size={[1.4, 0.16, 0.8]}
        color="#C5B8A5"
        receiveShadow
      />
    </group>
  );
}

// ==========================================
// STREETLIGHT
// ==========================================

function StreetLight({ position }) {
  return (
    <group position={position}>
      <Cylinder
        position={[0, 1.65, 0]}
        args={[0.07, 0.1, 3.3, 8]}
        color="#505A60"
      />

      <Box
        position={[0.3, 3.25, 0]}
        size={[0.7, 0.08, 0.08]}
        color="#505A60"
      />

      <mesh position={[0.6, 3.15, 0]}>
        <boxGeometry args={[0.4, 0.18, 0.3]} />

        <meshStandardMaterial
          color="#FFF0B0"
          emissive="#FFE9A0"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

// ==========================================
// PARK BENCH
// ==========================================

function Bench({ position }) {
  return (
    <group position={position}>
      {[-0.65, 0.65].map((x) => (
        <Box
          key={x}
          position={[x, 0.25, 0]}
          size={[0.12, 0.5, 0.6]}
          color="#535B60"
        />
      ))}

      <Box
        position={[0, 0.55, 0]}
        size={[1.7, 0.12, 0.65]}
        color="#A87949"
      />

      <Box
        position={[0, 0.95, -0.28]}
        size={[1.7, 0.6, 0.1]}
        color="#A87949"
      />
    </group>
  );
}

// ==========================================
// FENCE
// ==========================================

function Fence({
  position,
  length = 10,
  rotation = 0,
}) {
  const postCount = Math.max(
    1,
    Math.floor(length / 1.2)
  );

  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
    >
      {Array.from(
        { length: postCount + 1 },
        (_, index) => (
          <Box
            key={index}
            position={[
              -length / 2 +
                (index / postCount) * length,
              0.65,
              0,
            ]}
            size={[0.13, 1.3, 0.13]}
            color="#D8C5A8"
          />
        )
      )}

      {[0.4, 0.95].map((height) => (
        <Box
          key={height}
          position={[0, height, 0]}
          size={[length, 0.12, 0.1]}
          color="#D8C5A8"
        />
      ))}
    </group>
  );
}

// ==========================================
// WATER STATION
// ==========================================

function WaterStation() {
  return (
    <group>
      <Box
        position={[0, 0.07, 0]}
        size={[1.8, 0.14, 1.8]}
        color="#D4D7D9"
      />

      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry
          args={[0.55, 0.4, 0.3, 24]}
        />

        <meshStandardMaterial
          color="#7D9EAE"
          metalness={0.35}
        />
      </mesh>

      <mesh position={[0, 0.405, 0]}>
        <cylinderGeometry
          args={[0.45, 0.45, 0.025, 24]}
        />

        <meshStandardMaterial
          color="#67C8EF"
          roughness={0.15}
          transparent
          opacity={0.85}
        />
      </mesh>

      <LocationSign
        position={[0, 0, -0.9]}
        text="💧 Water Station"
        color="#438FB9"
      />
    </group>
  );
}

// ==========================================
// OUTDOOR POTTY AREA
// ==========================================

function OutdoorPottyArea() {
  return (
    <group>
      <Box
        position={[0, 0.04, 0]}
        size={[3.2, 0.08, 3.2]}
        color="#D7C7A6"
        receiveShadow
      />

      {[-1.6, 1.6].map((x) => (
        <Box
          key={x}
          position={[x, 0.13, 0]}
          size={[0.14, 0.26, 3.2]}
          color="#A58C68"
        />
      ))}

      <Box
        position={[0, 0.13, -1.6]}
        size={[3.2, 0.26, 0.14]}
        color="#A58C68"
      />

      <LocationSign
        position={[0, 0, -1.5]}
        text="🌿 Potty Area"
      />

      <Cylinder
        position={[2.1, 0.45, -1]}
        args={[0.32, 0.28, 0.9, 12]}
        color="#4F8050"
      />

      <Cylinder
        position={[2.1, 0.93, -1]}
        args={[0.36, 0.36, 0.1, 12]}
        color="#344F35"
      />
    </group>
  );
}

// ==========================================
// DOG PARK
// ==========================================

function DogPark({ petName }) {
  return (
    <group position={[10, 0, -12]}>
      <Box
        position={[0, 0.025, 0]}
        size={[14, 0.05, 16]}
        color="#8FC66D"
        receiveShadow
      />

      <Fence
        position={[0, 0, -8]}
        length={14}
      />

      <Fence
        position={[-7, 0, 0]}
        length={16}
        rotation={Math.PI / 2}
      />

      <Fence
        position={[7, 0, 0]}
        length={16}
        rotation={Math.PI / 2}
      />

      <Fence
        position={[-4.5, 0, 8]}
        length={5}
      />

      <Fence
        position={[4.5, 0, 8]}
        length={5}
      />

      {/* Keep the sign clear of the entrance */}

      <LocationSign
        position={[-3.3, 0, 8.2]}
        text={`🐾 ${petName}'s Dog Park`}
      />

      <Tree
        position={[-5, 0, -5]}
        size={1.1}
      />

      <Tree
        position={[0, 0, -4]}
        size={1.2}
      />

      <Tree
        position={[5, 0, 5]}
        size={0.9}
      />

      {/* Agility tunnel */}

      <group
        position={[-3, 0.6, -1]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <mesh>
          <cylinderGeometry
            args={[0.65, 0.65, 2.2, 24, 1, true]}
          />

          <meshStandardMaterial
            color="#E4A84F"
            side={2}
          />
        </mesh>
      </group>

      {/* Agility jump */}

      <group position={[-2, 0, 3]}>
        {[-0.8, 0.8].map((x) => (
          <Box
            key={x}
            position={[x, 0.55, 0]}
            size={[0.12, 1.1, 0.12]}
            color="#F4F4F4"
          />
        ))}

        <Box
          position={[0, 0.55, 0]}
          size={[1.6, 0.12, 0.12]}
          color="#E38C55"
        />
      </group>

      <Sphere
        position={[1, 0.2, 1]}
        radius={0.2}
        color="#CBEA45"
      />
    </group>
  );
}

// ==========================================
// MAIN NEIGHBORHOOD
// ==========================================

function PetNeighborhood({
  petName = "Bruno",
  onMoveTo,
  onLocationSelect,
  onReturnHome,
  disabled = false,
}) {
  // ========================================
  // NORMAL GROUND MOVEMENT
  // ========================================

  function handleGroundClick(event) {
    event.stopPropagation();

    if (disabled || event.delta > 5) return;

    onMoveTo?.({
      x: event.point.x,
      z: event.point.z,
    });
  }

  // ========================================
  // ACTIVITY SELECTION
  // ========================================

  function selectLocation(locationId) {
    if (disabled) return;

    const location =
      INTERACTION_LOCATIONS[locationId] ||
      WALK_LOCATIONS[locationId];

    if (!location) return;

    // Do not move the owner onto the object.
    // Let the walking controller handle
    // the owner's and Bruno's destinations.

    onLocationSelect?.(
      locationId,
      location
    );
  }

  // ========================================
  // SNIFFING LOCATIONS
  // ========================================

  function selectSniffLocation(location) {
    if (disabled) return;

    let target;

    if (location.id === 1) {
      target = INTERACTION_LOCATIONS.tree;
    } else if (location.id === 2) {
      target = INTERACTION_LOCATIONS.flowers;
    } else {
      target = {
        ...location,

        ownerTarget: {
          x: location.x,
          z: location.z + 3.2,
        },

        petTarget: {
          x: location.x,
          z: location.z + 1.2,
        },
      };
    }

    onLocationSelect?.(
      "sniffing",
      target
    );
  }

  return (
    <group>
      {/* Main grass ground */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleGroundClick}
      >
        <planeGeometry args={[40, 48]} />
        <meshStandardMaterial color="#A2C982" />
      </mesh>

      {/* Main road */}

      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleGroundClick}
      >
        <planeGeometry args={[6, 46]} />
        <meshStandardMaterial color="#92979A" />
      </mesh>

      {/* Road markings */}

      {Array.from(
        { length: 15 },
        (_, index) => (
          <mesh
            key={index}
            position={[
              0,
              0.025,
              -21 + index * 3,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.12, 1.5]} />
            <meshStandardMaterial color="#FFF4CC" />
          </mesh>
        )
      )}

      {/* Footpaths */}

      {[-4.3, 4.3].map((x) => (
        <Box
          key={x}
          position={[x, 0.06, 0]}
          size={[2.5, 0.12, 46]}
          color="#DED3C0"
          receiveShadow
          onClick={handleGroundClick}
        />
      ))}

      {/* Pedestrian crossing */}

      {Array.from(
        { length: 7 },
        (_, index) => (
          <mesh
            key={index}
            position={[
              -2.55 + index * 0.85,
              0.035,
              4,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.4, 2]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        )
      )}

      {/* Neighborhood houses */}

      <House
        position={[-13, 0, 12]}
        color="#F0D7BD"
        roofColor="#B46A52"
        rotation={Math.PI / 2}
      />

      <House
        position={[-13, 0, 2]}
        color="#D9E4EF"
        roofColor="#607B96"
        rotation={Math.PI / 2}
      />

      <House
        position={[-13, 0, -9]}
        color="#F1E2B5"
        roofColor="#9D7853"
        rotation={Math.PI / 2}
      />

      <House
        position={[-13, 0, -19]}
        color="#E5D7E8"
        roofColor="#8B6B91"
        rotation={Math.PI / 2}
      />

      <House
        position={[13, 0, 13]}
        color="#F3D4C6"
        roofColor="#A65F54"
        rotation={-Math.PI / 2}
      />

      {/* Streetlights */}

      {[-18, -9, 0, 9, 18].map((z) => (
        <group key={z}>
          <StreetLight position={[-5.7, 0, z]} />
          <StreetLight position={[5.7, 0, z]} />
        </group>
      ))}

      {/* Decorative trees */}

      <Tree position={[-8, 0, 18]} />

      <Tree
        position={[-9, 0, 6]}
        size={0.9}
      />

      <Tree
        position={[-9, 0, -14]}
        size={1.1}
      />

      <Tree
        position={[9, 0, 7]}
        size={1.1}
      />

      <Tree position={[15, 0, 18]} />

      {/* Interactive exploration tree */}

      <InteractiveLocation
        position={[-7, 0, 10]}
        label={`Let ${petName} Sniff the Tree`}
        icon="🌳"
        disabled={disabled}
        onSelect={() =>
          selectLocation("tree")
        }
      >
        <Tree position={[0, 0, 0]} />
      </InteractiveLocation>

      {/* Interactive flower garden */}

      <InteractiveLocation
        position={[-8, 0, -5]}
        label={`Let ${petName} Smell the Flowers`}
        icon="🌷"
        disabled={disabled}
        onSelect={() =>
          selectLocation("flowers")
        }
      >
        <Box
          position={[0, 0.08, 0]}
          size={[3, 0.16, 2.5]}
          color="#89613D"
        />

        {Array.from(
          { length: 12 },
          (_, index) => (
            <Flower
              key={index}
              position={[
                -1.1 + (index % 4) * 0.7,
                0.16,
                -0.7 +
                  Math.floor(index / 4) * 0.7,
              ]}
              color={
                [
                  "#E88CA5",
                  "#F4C95D",
                  "#B39DDB",
                  "#FFFFFF",
                ][index % 4]
              }
            />
          )
        )}
      </InteractiveLocation>

      {/* Dog park */}

      <DogPark petName={petName} />

      {/* Interactive park ground */}

      <mesh
        position={[10, 0.056, -12]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleGroundClick}
      >
        <planeGeometry args={[14, 16]} />

        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Resting area */}

      <InteractiveLocation
        position={[8, 0, -8]}
        label="Rest Together"
        icon="🪑"
        disabled={disabled}
        onSelect={() =>
          selectLocation("restingArea")
        }
      >
        <Bench position={[0, 0, -0.8]} />

        <LocationSign
          position={[0, 0, -1.5]}
          text="Rest Area"
        />
      </InteractiveLocation>

      {/* Water station */}

      <InteractiveLocation
        position={[12, 0, -10]}
        label={`Give ${petName} Water`}
        icon="💧"
        disabled={disabled}
        onSelect={() =>
          selectLocation("waterStation")
        }
      >
        <WaterStation />
      </InteractiveLocation>

      {/* Outdoor potty area */}

      <InteractiveLocation
        position={[14, 0, -16]}
        label={`${petName}'s Toilet Break`}
        icon="🌿"
        disabled={disabled}
        onSelect={() =>
          selectLocation("pottyArea")
        }
      >
        <OutdoorPottyArea />
      </InteractiveLocation>

      {/* Exploration markers */}

      {SNIFF_LOCATIONS.map((location) => (
        <InteractiveLocation
          key={location.id}
          position={[
            location.x,
            0.08,
            location.z,
          ]}
          label={location.name}
          icon="🐾"
          disabled={disabled}
          onSelect={() =>
            selectSniffLocation(location)
          }
        >
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.45, 0.52, 24]} />

            <meshBasicMaterial
              color="#F6D365"
              transparent
              opacity={0.85}
            />
          </mesh>
        </InteractiveLocation>
      ))}

      {/* Bruno's home */}

      <House
        position={[0, 0, 22]}
        color="#F2D8B8"
        roofColor="#B97558"
        rotation={Math.PI}
      />

      {/* Home entrance */}

      <InteractiveLocation
        position={[0, 0, 18]}
        label="Return Home"
        icon="🏡"
        disabled={disabled}
        onSelect={onReturnHome}
      >
        <Box
          position={[0, 0.07, 0]}
          size={[3, 0.14, 2]}
          color="#C9B99E"
          receiveShadow
        />

        <LocationSign
          position={[1.8, 0, 0]}
          text={`🏡 ${petName}'s Home`}
          color="#A67C52"
        />
      </InteractiveLocation>
    </group>
  );
}

export default PetNeighborhood;