import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useBuildingStore } from '@/stores/buildingStore'
import type { Zone } from '@/constants/building'

// ─── Geometry constants ────────────────────────────────────────────────────────

const FH = 0.42
const FG = 0.08
const STEP = FH + FG

const FLOOR_IDX: Record<string, number> = {
  B1: 0, '1F': 1, '2F': 2, '3F': 3, '4F': 4, '5F': 5,
  '6F': 6, '7F': 7, '8F': 8, '9F': 9, '10F': 10,
}

// ─── Building sections ─────────────────────────────────────────────────────────

interface Section {
  id: string
  zone: Zone
  floors: string[]
  w: number
  d: number
  px: number
  pz: number
  ry: number
}

const SECTIONS: Section[] = [
  {
    id: 'base', zone: '공용', floors: ['B1', '1F'],
    w: 16, d: 5, px: 0, pz: 0, ry: 0,
  },
  {
    id: 'a-wing', zone: 'A동', floors: ['2F', '3F', '4F', '5F'],
    w: 12.5, d: 2.5, px: -1.5, pz: 0, ry: 0,
  },
  {
    id: 'b-core', zone: 'B동',
    floors: ['2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F'],
    w: 3.5, d: 2.8, px: 5, pz: 0, ry: 0,
  },
  {
    id: 'b-wing', zone: 'B동',
    floors: ['2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F'],
    w: 3.2, d: 11, px: 7.5, pz: -3.5, ry: Math.PI / 9,
  },
]

// ─── Colors ────────────────────────────────────────────────────────────────────

const ZONE_COL: Record<Zone, { dim: string; lit: string; emit: string }> = {
  '공용': { dim: '#94a3b8', lit: '#64748b', emit: '#000000' },
  'A동':  { dim: '#b7dcff', lit: '#309ceb', emit: '#0283cd' }, // secondary
  'B동':  { dim: '#ffc9bb', lit: '#ff5b3a', emit: '#de4024' }, // primary
}

// ─── FloorSlab ─────────────────────────────────────────────────────────────────

function FloorSlab({
  section, floor, active, onPress,
}: {
  section: Section
  floor: string
  active: boolean
  onPress: () => void
}) {
  const [hov, setHov] = useState(false)
  const y = (FLOOR_IDX[floor] ?? 0) * STEP + FH / 2
  const { dim, lit, emit } = ZONE_COL[section.zone]

  return (
    <mesh
      position={[section.px, y, section.pz]}
      rotation={[0, section.ry, 0]}
      onClick={(e) => { e.stopPropagation(); onPress() }}
      onPointerEnter={() => setHov(true)}
      onPointerLeave={() => setHov(false)}
    >
      <boxGeometry args={[section.w, FH - 0.02, section.d]} />
      <meshStandardMaterial
        color={active || hov ? lit : dim}
        emissive={active ? emit : '#000000'}
        emissiveIntensity={active ? 0.2 : 0}
        roughness={0.65}
        metalness={0.05}
      />
    </mesh>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function FloorMap3D() {
  const { selectedZone, activeFloor, setZone, setFloor } = useBuildingStore()

  function handleSlabClick(zone: Zone, floor: string) {
    setZone(zone)
    setFloor(floor)
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        camera={{ position: [20, 10, 30], fov: 42 }}
        onPointerMissed={() => {}}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[10, 16, 8]} intensity={0.9} />
        <directionalLight position={[-6, 10, -4]} intensity={0.3} />

        {SECTIONS.map((sec) =>
          sec.floors.map((floor) => (
            <FloorSlab
              key={`${sec.id}-${floor}`}
              section={sec}
              floor={floor}
              active={sec.zone === selectedZone && floor === activeFloor}
              onPress={() => handleSlabClick(sec.zone, floor)}
            />
          ))
        )}

        <OrbitControls
          target={[2, -1, -1]}
          maxPolarAngle={Math.PI / 2.1}
          minDistance={8}
          maxDistance={45}
          enablePan={false}
        />
      </Canvas>
    </div>
  )
}
