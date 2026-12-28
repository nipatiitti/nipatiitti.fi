/* Draws the scene: the old photo draped over the terrain, the building walls
   standing on it, then the laser points. Owns every GPU resource and nothing
   else: what the camera does and when a frame is due is the stage's business. */

import type { SceneAssets } from './assets.ts'
import {
  HEIGHT_STEP,
  RECORD_BYTES,
  RECORD_OFFSET,
  SCENE_RADIUS,
  SCENE_SIDE,
  TERRAIN_CELLS,
  WALL_CORNERS,
  YEAR_BASE,
} from './format.ts'
import { createProgram, createTexture, type Program } from './gl.ts'
import type { Palette } from './palette.ts'
import manifest from './scene.json'
import common from './shaders/common.glsl?raw'
import pointsFragment from './shaders/points.frag?raw'
import pointsVertex from './shaders/points.vert?raw'
import record from './shaders/record.glsl?raw'
import spot from './shaders/spot.glsl?raw'
import terrainFragment from './shaders/terrain.frag?raw'
import terrainVertex from './shaders/terrain.vert?raw'
import wallsFragment from './shaders/walls.frag?raw'
import wallsVertex from './shaders/walls.vert?raw'

/* The look of the points. The scan has a point every metre and a half, so a point is drawn about that wide:
   roofs close up into surfaces, and stay thin enough for the photo to show through */
const POINT_METRES = 1.6
const MIN_PIXELS = 1.6
const POINT_OPACITY = 0.6
/* The look of the walls: a clear line along the top, and a body faint enough to see a street through three of them */
const WALL_RIM = 0.45
const WALL_BODY = 0.16
/* How much a point or a wall hides of what is behind it, from 0 for pure light to 1 for paint */
const COVER = 0.3
/* The scene dissolves into the page between these distances from its centre */
const FADE: [number, number] = [SCENE_RADIUS * 0.45, SCENE_RADIUS * 0.97]
/* Squares along one side of the ground mesh */
const MESH = 128

const PAST_UNIT = 0
const PRESENT_UNIT = 1
const TERRAIN_UNIT = 2

export interface Frame {
  viewProjection: Float32Array
  /** Device pixels one metre covers at one metre from the camera. */
  pixelsPerMetre: number
  /** Device pixels per CSS pixel. */
  pixelRatio: number
  seconds: number
  /** Camera bearing in radians. */
  bearing: number
  /** The year the entrance has reached. */
  year: number
  /** 0 to 1 as the scene fades in. */
  reveal: number
  twinkle: boolean
  /** The patch of ground where today shows through: centre in metres east and north of the middle, radius in metres, and presence from 0 to 1. */
  spot: [number, number, number, number]
}

export const createRenderer = (gl: WebGL2RenderingContext, assets: SceneAssets, palette: Palette) => {
  /* Shaders are put together from shared chunks: common opens every vertex shader, and this opens every fragment shader.
     The ground asks about the spot for every pixel, walls and points once for every corner */
  const fragment = '#version 300 es\nprecision highp float;\n'
  const terrain = createProgram(gl, common + terrainVertex, fragment + spot + terrainFragment)
  const walls = createProgram(gl, common + record + spot + wallsVertex, fragment + wallsFragment)
  const points = createProgram(gl, common + record + spot + pointsVertex, fragment + pointsFragment)

  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
  const photo = (unit: number, image: ImageBitmap, format: GLenum, layout: GLenum) => {
    createTexture(gl, unit, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, format, layout, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    /* The ground is seen at a slant: without this the far photo smears */
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  }
  photo(PAST_UNIT, assets.past, gl.R8, gl.RED)
  photo(PRESENT_UNIT, assets.present, gl.RGB8, gl.RGB)

  createTexture(gl, TERRAIN_UNIT, false)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TERRAIN_CELLS, TERRAIN_CELLS, 0, gl.RED, gl.FLOAT, assets.terrain)

  /* The ground: a flat grid of places. The vertex shader lifts each one onto the terrain */
  const places = new Float32Array((MESH + 1) * (MESH + 1) * 2)
  const groundCorners = new Uint16Array(MESH * MESH * 6)
  for (let row = 0; row <= MESH; row++) {
    for (let column = 0; column <= MESH; column++) {
      places.set([column / MESH, row / MESH], (row * (MESH + 1) + column) * 2)
    }
  }
  for (let row = 0; row < MESH; row++) {
    for (let column = 0; column < MESH; column++) {
      const southWest = row * (MESH + 1) + column
      const northWest = southWest + MESH + 1
      groundCorners.set(
        [southWest, southWest + 1, northWest, northWest, southWest + 1, northWest + 1],
        (row * MESH + column) * 6,
      )
    }
  }
  const ground = gl.createVertexArray()
  gl.bindVertexArray(ground)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, places, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, groundCorners, gl.STATIC_DRAW)

  /* Points and wall corners go to the GPU exactly as the files hold them */
  const records = (data: ArrayBuffer) => {
    const array = gl.createVertexArray()
    gl.bindVertexArray(array)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (let attribute = 0; attribute < 4; attribute++) gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, true, RECORD_BYTES, RECORD_OFFSET.position)
    gl.vertexAttribPointer(1, 1, gl.UNSIGNED_SHORT, false, RECORD_BYTES, RECORD_OFFSET.height)
    gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, false, RECORD_BYTES, RECORD_OFFSET.year)
    gl.vertexAttribPointer(3, 1, gl.UNSIGNED_BYTE, true, RECORD_BYTES, RECORD_OFFSET.last)
    return array
  }
  const cloud = records(assets.points)
  const facades = records(assets.walls)
  /* Two triangles for every stretch of wall, out of its four corners */
  const wallCorners = new Uint32Array(manifest.walls * 6)
  for (let wall = 0; wall < manifest.walls; wall++) {
    const first = wall * WALL_CORNERS
    wallCorners.set([first, first + 1, first + 2, first + 2, first + 1, first + 3], wall * 6)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, wallCorners, gl.STATIC_DRAW)
  gl.bindVertexArray(null)

  /* What never changes is set once */
  const everywhere = (program: Program) => {
    gl.useProgram(program.handle)
    gl.uniform1i(program.uniforms.u_terrain, TERRAIN_UNIT)
    gl.uniform1f(program.uniforms.u_side, SCENE_SIDE)
    gl.uniform2fv(program.uniforms.u_fade, FADE)
  }
  const onRecords = (program: Program) => {
    everywhere(program)
    gl.uniform1f(program.uniforms.u_heightStep, HEIGHT_STEP)
    gl.uniform1f(program.uniforms.u_yearBase, YEAR_BASE)
    gl.uniform1f(program.uniforms.u_pastYear, manifest.pastYear)
    gl.uniform3fv(program.uniforms.u_past, palette.past)
    gl.uniform3fv(program.uniforms.u_present, palette.present)
    gl.uniform1f(program.uniforms.u_cover, COVER)
  }
  everywhere(terrain)
  gl.uniform1i(terrain.uniforms.u_pastPhoto, PAST_UNIT)
  gl.uniform1i(terrain.uniforms.u_presentPhoto, PRESENT_UNIT)
  gl.uniform3fv(terrain.uniforms.u_page, palette.page)
  onRecords(walls)
  gl.uniform1f(walls.uniforms.u_rim, WALL_RIM)
  gl.uniform1f(walls.uniforms.u_body, WALL_BODY)
  onRecords(points)
  gl.uniform1f(points.uniforms.u_pointMetres, POINT_METRES)
  gl.uniform1f(points.uniforms.u_opacity, POINT_OPACITY)

  gl.clearColor(...palette.page, 1)
  gl.depthFunc(gl.LEQUAL)
  /* Colour arrives multiplied by its alpha: see the points fragment shader */
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const draw = (frame: Frame) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)

    gl.useProgram(terrain.handle)
    gl.uniformMatrix4fv(terrain.uniforms.u_viewProjection, false, frame.viewProjection)
    gl.uniform1f(terrain.uniforms.u_reveal, frame.reveal)
    gl.uniform4fv(terrain.uniforms.u_spot, frame.spot)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(ground)
    gl.drawElements(gl.TRIANGLES, groundCorners.length, gl.UNSIGNED_SHORT, 0)

    /* Walls and points are light: they hide behind a hill but never behind each other */
    gl.depthMask(false)
    gl.enable(gl.BLEND)

    gl.useProgram(walls.handle)
    gl.uniformMatrix4fv(walls.uniforms.u_viewProjection, false, frame.viewProjection)
    gl.uniform1f(walls.uniforms.u_year, frame.year)
    gl.uniform4fv(walls.uniforms.u_spot, frame.spot)
    gl.bindVertexArray(facades)
    gl.drawElements(gl.TRIANGLES, wallCorners.length, gl.UNSIGNED_INT, 0)

    gl.useProgram(points.handle)
    gl.uniformMatrix4fv(points.uniforms.u_viewProjection, false, frame.viewProjection)
    gl.uniform1f(points.uniforms.u_year, frame.year)
    gl.uniform1f(points.uniforms.u_pixelsPerMetre, frame.pixelsPerMetre)
    gl.uniform1f(points.uniforms.u_minPixels, MIN_PIXELS * frame.pixelRatio)
    gl.uniform1f(points.uniforms.u_seconds, frame.seconds)
    gl.uniform1f(points.uniforms.u_bearing, frame.bearing)
    gl.uniform1f(points.uniforms.u_twinkle, frame.twinkle ? 1 : 0)
    gl.uniform4fv(points.uniforms.u_spot, frame.spot)
    gl.bindVertexArray(cloud)
    gl.drawArrays(gl.POINTS, 0, manifest.points)
    gl.bindVertexArray(null)
  }

  return { draw }
}

/** Metres above the terrain base at a place, in metres east and north of the middle. Places outside the scene take its edge. */
export const heightAt = (terrain: Float32Array, east: number, north: number) => {
  const cell = (metres: number) =>
    Math.min(TERRAIN_CELLS - 1, Math.max(0, Math.floor((metres / SCENE_SIDE + 0.5) * TERRAIN_CELLS)))
  return terrain[cell(north) * TERRAIN_CELLS + cell(east)]
}
