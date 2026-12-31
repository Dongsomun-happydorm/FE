import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useBuildingStore } from '@/stores/buildingStore'
import type { Zone } from '@/constants/building'
import type { LocationPin } from './FloorMap'
import ItemList from './ItemList'
import SubButton from './SubButton'
import ConfirmDeleteModal from './ConfirmDeleteModal'

// ─── Geometry constants ────────────────────────────────────────────────────────

const FH = 0.42       // floor slab height
const FG = 0.08       // gap between slabs
const STEP = FH + FG  // 0.5 per floor

const FLOOR_IDX: Record<string, number> = {
  B1: 0, '1F': 1, '2F': 2, '3F': 3, '4F': 4, '5F': 5,
  '6F': 6, '7F': 7, '8F': 8, '9F': 9, '10F': 10,
}

// ─── Building sections ─────────────────────────────────────────────────────────
// Based on floor plans:
//   - 공용 B1/1F  : wide rectangular base
//   - A동 2F-5F   : long horizontal left wing (blue rooms A2xx-A5xx)
//   - B동 2F-10F  : right connecting block + angled wing (~20°) for B2xx-B10xx rooms

interface Section {
  id: string
  zone: Zone
  floors: string[]
  w: number  // width  (X)
  d: number  // depth  (Z)
  px: number // center X
  pz: number // center Z
  ry: number // Y-axis rotation (radians)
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
    w: 3.2, d: 11, px: 7.5, pz: -3.5, ry: Math.PI / 9, // ~20°, matches building angle
  },
]

// Lounge 2D center [x, z] where pins cluster per zone
const LOUNGE: Record<Zone, [number, number]> = {
  '공용': [1, 0],
  'A동':  [3, 0],
  'B동':  [5.5, 0],
}

// ─── Colors ────────────────────────────────────────────────────────────────────

const ZONE_COL: Record<Zone, { dim: string; lit: string; emit: string }> = {
  '공용': { dim: '#94a3b8', lit: '#64748b', emit: '#000000' },
  'A동':  { dim: '#bfdbfe', lit: '#3b82f6', emit: '#1e40af' },
  'B동':  { dim: '#fce7f3', lit: '#ec4899', emit: '#9d174d' },
}

// ─── Types ─────────────────────────────────────────────────────────────────────

type Rstate = 'sharing' | 'reserved' | 'completed'

interface FloorMap3DProps {
  pins?: LocationPin[]
  onPinSelect?: (id: string | null) => void
  onRemovePin?: (id: string) => void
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

// ─── Pin3D ─────────────────────────────────────────────────────────────────────

const FLOAT_HEIGHT = 0.9   // base float distance above slab
const STEM_H = FLOAT_HEIGHT

function Pin3D({
  pin, zone, floor, selected, rState,
  onSelect, onReserve, onComplete, onDelete,
}: {
  pin: LocationPin
  zone: Zone
  floor: string
  selected: boolean
  rState: Rstate
  onSelect: () => void
  onReserve: () => void
  onComplete: () => void
  onDelete: () => void
}) {
  const pinRef = useRef<THREE.Group>(null)

  const [lx, lz] = LOUNGE[zone]
  const idx = FLOOR_IDX[floor] ?? 0
  const slabTop = idx * STEP + FH
  const baseY = slabTop + FLOAT_HEIGHT
  const x = lx + (pin.x - 50) * 0.025
  const z = lz + (pin.y - 50) * 0.025

  // Unique phase offset per pin so they don't all float in sync
  const phase = pin.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)

  useFrame((state) => {
    if (!pinRef.current) return
    pinRef.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 1.8 + phase) * 0.07
  })

  const pinColor = pin.type === 'sharing' ? '#ef4444' : '#9ca3af'

  return (
    <>
      {/* Anchor disc on slab surface */}
      <mesh position={[x, slabTop + 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.08, 16]} />
        <meshStandardMaterial color={pinColor} opacity={0.5} transparent />
      </mesh>

      {/* Thin stem from slab to pin */}
      <mesh position={[x, slabTop + STEM_H / 2, z]}>
        <cylinderGeometry args={[0.015, 0.015, STEM_H, 6]} />
        <meshStandardMaterial color={pinColor} opacity={0.45} transparent />
      </mesh>

      {/* Floating pin group — animated by useFrame */}
      <group ref={pinRef} position={[x, baseY, z]}>
        {/* Cone body — tip points down */}
        <mesh
          position={[0, 0.15, 0]}
          rotation={[Math.PI, 0, 0]}
          onClick={(e) => { e.stopPropagation(); onSelect() }}
        >
          <coneGeometry args={[0.09, 0.3, 8]} />
          <meshStandardMaterial color={pinColor} roughness={0.3} metalness={0.4} />
        </mesh>
        {/* Sphere head */}
        <mesh
          position={[0, 0.38, 0]}
          onClick={(e) => { e.stopPropagation(); onSelect() }}
        >
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color={pinColor} roughness={0.2} metalness={0.5} />
        </mesh>

        {selected && (
          <Html
            position={[1.5, 0.3, 0]}
            style={{ width: '240px', pointerEvents: 'auto' }}
            zIndexRange={[200, 0]}
          >
            <div className="flex flex-col gap-1.5">
              <ul className="overflow-hidden rounded-xl shadow-lg">
                <ItemList
                  name={pin.name}
                  status={
                    rState === 'reserved' ? 'reserved'
                    : rState === 'completed' ? 'completed'
                    : 'sharing'
                  }
                  quantity={pin.quantity}
                  unit={pin.unit}
                  location={pin.location}
                  image={pin.image}
                  isOwner={pin.isOwner}
                  isReserver={rState !== 'sharing'}
                  onClose={onDelete}
                />
              </ul>
              {pin.type === 'sharing' && !pin.isOwner && (
                <div className="flex gap-2">
                  <SubButton
                    label="예약하기"
                    variant="main"
                    className="flex-1"
                    disabled={rState !== 'sharing'}
                    onClick={onReserve}
                  />
                  <SubButton
                    label="수령완료"
                    variant="sub"
                    className="flex-1"
                    disabled={rState !== 'reserved'}
                    onClick={onComplete}
                  />
                </div>
              )}
            </div>
          </Html>
        )}
      </group>
    </>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function FloorMap3D({ pins = [], onPinSelect, onRemovePin }: FloorMap3DProps) {
  const { selectedZone, activeFloor, setZone, setFloor } = useBuildingStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [reservations, setReservations] = useState<Record<string, Rstate>>({})

  function selectPin(id: string) {
    const next = selectedId === id ? null : id
    setSelectedId(next)
    onPinSelect?.(next)
  }

  function deselect() {
    setSelectedId(null)
    onPinSelect?.(null)
  }

  function handleSlabClick(zone: Zone, floor: string) {
    setZone(zone)
    setFloor(floor)
    deselect()
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        camera={{ position: [20, 10, 30], fov: 42 }}
        onClick={deselect}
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

        {pins.map((pin) => {
          const rState: Rstate =
            reservations[pin.id] ?? (pin.type === 'sharing' ? 'sharing' : 'completed')
          return (
            <Pin3D
              key={pin.id}
              pin={pin}
              zone={selectedZone}
              floor={activeFloor}
              selected={pin.id === selectedId}
              rState={rState}
              onSelect={() => selectPin(pin.id)}
              onReserve={() => setReservations((p) => ({ ...p, [pin.id]: 'reserved' }))}
              onComplete={() => setReservations((p) => ({ ...p, [pin.id]: 'completed' }))}
              onDelete={() => setPendingDeleteId(pin.id)}
            />
          )
        })}

        <OrbitControls
          target={[2, 3, -1]}
          maxPolarAngle={Math.PI / 2.1}
          minDistance={8}
          maxDistance={45}
          enablePan={false}
        />
      </Canvas>

      {pendingDeleteId && (
        <ConfirmDeleteModal
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={() => {
            onRemovePin?.(pendingDeleteId)
            setPendingDeleteId(null)
            deselect()
          }}
        />
      )}
    </div>
  )
}
