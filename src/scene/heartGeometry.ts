import * as THREE from 'three'

export interface HeartGeometryOptions {
  depth?: number
  bevelSize?: number
  bevelThickness?: number
  bevelSegments?: number
  curveSegments?: number
}

/**
 * Builds an upright 2D heart THREE.Shape centered around (0, 0).
 */
export function createHeartShape(): THREE.Shape {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.42)
  shape.bezierCurveTo(0.24, 0.96, 1.08, 0.96, 1.08, 0.24)
  shape.bezierCurveTo(1.08, -0.32, 0.46, -0.7, 0, -1.06)
  shape.bezierCurveTo(-0.46, -0.7, -1.08, -0.32, -1.08, 0.24)
  shape.bezierCurveTo(-1.08, 0.96, -0.24, 0.96, 0, 0.42)
  return shape
}

/**
 * Builds an upright, centered 3D extruded heart geometry.
 */
export function createHeartGeometry(
  options: HeartGeometryOptions = {},
): THREE.ExtrudeGeometry {
  const {
    depth = 0.36,
    bevelSize = 0.14,
    bevelThickness = 0.14,
    bevelSegments = 8,
    curveSegments = 32,
  } = options

  const shape = createHeartShape()

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments,
    steps: 2,
    bevelSize,
    bevelThickness,
    curveSegments,
  })

  geometry.center()
  geometry.computeVertexNormals()

  return geometry
}
