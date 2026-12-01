#!/usr/bin/env bun
/**
 * Builds public/models/crt-tv.glb: the television the intro powers on.
 *
 * The model is three.js geometry only (a rounded cabinet, a convex glass, two
 * dials, a speaker grille and rubber feet) with flat materials and no textures,
 * so it is MIT like the rest of the repository and can be redistributed with
 * the site. `CrtModel.tsx` finds the glass by its `TVScreen` material name and
 * draws the portfolio into that surface's UVs.
 *
 * Run from the project root: bun tools/build-crt-model.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// three's exporter uses the browser's FileReader to package the GLB. Bun has
// Blob but no FileReader, so provide the one method that path calls. The
// microtask keeps the exporter's `onloadend` assignment ahead of the callback.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    constructor() {
      this.result = null
      this.onloadend = null
    }

    readAsArrayBuffer(blob) {
      Promise.resolve()
        .then(() => blob.arrayBuffer())
        .then((buffer) => {
          this.result = buffer
          this.onloadend?.()
        })
    }
  }
}

const here = dirname(fileURLToPath(import.meta.url))
const output = resolve(here, '../public/models/crt-tv.glb')

// The cabinet is 3.0 wide and 2.4 tall, with the glass on +Z. `CrtModel.tsx`
// scales the whole thing to MODEL_HEIGHT and orbits the screen's centre, so
// these proportions are all that matter; the units are arbitrary.

const SCREEN_W = 2.19
const SCREEN_H = 1.65
const SCREEN_Y = 0.18 // the glass sits a little above centre, over a control strip
const PLATE_FRONT = 1.06

const roundedRect = (w, h, r, cy = 0) => {
  const shape = new THREE.Shape()
  const x = -w / 2
  const y = cy - h / 2
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x + w, y + h - r)
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  shape.lineTo(x + r, y + h)
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(x, y + r)
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

const roundedHole = (w, h, r, cy = 0) => {
  const shape = roundedRect(w, h, r, cy)
  const hole = new THREE.Path()
  hole.curves = shape.curves
  return hole
}

const extrude = (shape, depth, bevel = 0.02) =>
  new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  })

/** Share vertices and 16-bit indices: the same shape at a third of the bytes. */
const compact = (geometry) => {
  const merged = mergeVertices(geometry, 1e-4)
  const index = merged.getIndex()
  if (index && merged.getAttribute('position').count < 65535) {
    merged.setIndex(new THREE.Uint16BufferAttribute(Uint16Array.from(index.array), 1))
  }
  return merged
}

const mesh = (geometry, material) => new THREE.Mesh(compact(geometry), material)

/** Put a mesh's front face on z, whichever way its geometry was built. */
const faceAt = (object, z) => {
  object.geometry.computeBoundingBox()
  object.position.z = z - object.geometry.boundingBox.max.z
  return object
}

const standard = (name, color, roughness, metalness = 0.04) =>
  new THREE.MeshStandardMaterial({
    name,
    color: new THREE.Color(color),
    roughness,
    metalness,
  })

const materials = {
  // A putty cabinet with a darker front panel: two warm greys so the plate
  // reads as a separate moulding instead of one flat block of colour.
  case: standard('Case', '#baac95', 0.64, 0.04),
  front: standard('CaseFront', '#a6987f', 0.58, 0.05),
  gasket: standard('Gasket', '#131110', 0.8),
  screen: standard('TVScreen', '#0a0806', 0.3),
  knob: standard('Knob', '#332e27', 0.42, 0.5),
  trim: standard('Trim', '#9a9182', 0.3, 0.9),
  grille: standard('Grille', '#2a251f', 0.7),
  rubber: standard('Rubber', '#191512', 0.9),
  led: new THREE.MeshStandardMaterial({
    name: 'PowerLED',
    color: new THREE.Color('#ffc08a'),
    emissive: new THREE.Color('#ff8a3d'),
    emissiveIntensity: 1.8,
    roughness: 0.4,
  }),
}

const root = new THREE.Group()
root.name = 'CRT_TV'

// Cabinet: a rounded box with a fuller back, so the silhouette is not a slab.
const cabinet = mesh(new RoundedBoxGeometry(2.96, 2.36, 1.8, 3, 0.14), materials.case)
cabinet.position.set(0, 0, -0.06)
root.add(cabinet)

const back = mesh(new RoundedBoxGeometry(2.2, 1.9, 0.5, 3, 0.2), materials.case)
back.position.set(0, 0.04, -0.9)
root.add(back)

// Top vents, mostly read as texture on the cabinet's lid.
const ventGeometries = []
for (let i = 0; i < 6; i++) {
  ventGeometries.push(new THREE.BoxGeometry(0.62, 0.024, 0.024).translate(0, 1.18, -0.58 + i * 0.07))
}
root.add(mesh(mergeGeometries(ventGeometries), materials.grille))

// Front plate: a rounded bezel with the glass opening cut out of it.
const plateShape = roundedRect(3, 2.4, 0.16)
plateShape.holes.push(roundedHole(2.16, 1.62, 0.09, SCREEN_Y))
const plate = faceAt(mesh(extrude(plateShape, 0.2, 0.03), materials.front), PLATE_FRONT)
root.add(plate)

// The convex glass. UVs stay 0..1, which is the rectangle CrtModel rasterises
// into; the bulge only moves z, so the drawn image meets the bezel exactly.
const glassGeometry = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 40, 30)
const positions = glassGeometry.getAttribute('position')
for (let i = 0; i < positions.count; i++) {
  const x = positions.getX(i) / (SCREEN_W / 2)
  const y = positions.getY(i) / (SCREEN_H / 2)
  positions.setZ(i, 0.075 * Math.max(0, 1 - x * x) * Math.max(0, 1 - y * y))
}
glassGeometry.computeVertexNormals()
const screen = mesh(glassGeometry, materials.screen)
screen.name = 'TVScreen'
screen.position.set(0, SCREEN_Y, 0.9)
root.add(screen)

// A near-black gasket covers the opening's inner walls and hides the glass
// edge, so the screen reads as glass set into a frame.
const gasketShape = roundedRect(2.32, 1.78, 0.12, SCREEN_Y)
gasketShape.holes.push(roundedHole(2.15, 1.61, 0.08, SCREEN_Y))
const gasket = faceAt(mesh(extrude(gasketShape, 0.02, 0.006), materials.gasket), 1.075)
root.add(gasket)

// Control strip: speaker slots left, power lamp, then the two dials right.
const grilleGeometries = []
for (let i = 0; i < 10; i++) {
  grilleGeometries.push(new THREE.BoxGeometry(0.022, 0.2, 0.024).translate(-1.16 + i * 0.07, -0.915, 1.062))
}
root.add(mesh(mergeGeometries(grilleGeometries), materials.grille))

const ledRing = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.024, 28), materials.trim)
ledRing.rotation.x = Math.PI / 2
ledRing.position.set(0.62, -0.915, 1.075)
root.add(ledRing)

const led = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.034, 28), materials.led)
led.rotation.x = Math.PI / 2
led.position.set(0.62, -0.915, 1.082)
root.add(led)

const knob = (x, y, radius, depth) => {
  const group = new THREE.Group()

  const collar = mesh(new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.024, 40), materials.trim)
  collar.rotation.x = Math.PI / 2
  collar.position.z = 1.075

  const body = mesh(new THREE.CylinderGeometry(radius, radius * 0.94, depth, 40), materials.knob)
  body.rotation.x = Math.PI / 2
  body.position.z = 1.075 + depth / 2 - 0.006

  const tick = mesh(new THREE.BoxGeometry(0.018, radius * 0.7, 0.008), materials.trim)
  tick.position.set(0, radius * 0.5, 1.075 + depth)

  group.add(collar, body, tick)
  group.position.set(x, y, 0)
  return group
}

root.add(knob(0.92, -0.915, 0.105, 0.085))
root.add(knob(1.19, -0.915, 0.075, 0.075))

// Rubber feet, four of them, so the cabinet stands off the floor.
const footGeometries = []
for (const x of [-0.95, 0.95]) {
  for (const z of [0.3, -0.55]) {
    footGeometries.push(new RoundedBoxGeometry(0.46, 0.18, 0.5, 2, 0.05).translate(x, -1.27, z))
  }
}
root.add(mesh(mergeGeometries(footGeometries), materials.rubber))

root.updateMatrixWorld(true)
const box = new THREE.Box3().setFromObject(root)
const size = box.getSize(new THREE.Vector3())
console.log(`bounds ${size.x.toFixed(2)} x ${size.y.toFixed(2)} x ${size.z.toFixed(2)}`)

const exporter = new GLTFExporter()
const glb = await exporter.parseAsync(root, {
  binary: true,
  onlyVisible: true,
  copyright: 'phosphor-crt, MIT',
})
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, Buffer.from(glb))
console.log(`wrote ${output} (${(glb.byteLength / 1024).toFixed(1)} KB)`)
