/* The scene's camera: it looks at a fixed target from a compass bearing and a
   tilt, and the picture can sit off centre on screen so the target clears the
   text. Pure math, column-major matrices as WebGL takes them. */

export interface View {
  /** Compass direction the camera looks in, degrees clockwise from north. */
  bearing: number
  /** Degrees away from looking straight down. */
  tilt: number
  /** Metres from the camera to the target. */
  distance: number
  /** The point looked at: metres east, north and up. */
  target: [number, number, number]
  /** Vertical field of view in degrees. */
  fieldOfView: number
  /** Width over height of the picture. */
  aspect: number
  /** How far up the screen the target sits, in half screens: 0 is the middle, 1 the top edge. */
  lift: number
}

const NEAR = 20
const FAR = 6000

const radians = (degrees: number) => (degrees * Math.PI) / 180

/* Where the camera stands, the unit vectors it looks along, to its right and up, and how strongly its lens magnifies */
const pose = ({ bearing, tilt, distance, target, fieldOfView }: View) => {
  const b = radians(bearing)
  const t = radians(tilt)
  const forward = [Math.sin(b) * Math.sin(t), Math.cos(b) * Math.sin(t), -Math.cos(t)]
  const right = [Math.cos(b), -Math.sin(b), 0]
  const up = [Math.sin(b) * Math.cos(t), Math.cos(b) * Math.cos(t), Math.sin(t)]
  const eye = target.map((value, axis) => value - forward[axis] * distance)
  return { forward, right, up, eye, f: 1 / Math.tan(radians(fieldOfView) / 2) }
}

/** World to clip space for a view. */
export const viewProjection = (view: View) => {
  const { forward, right, up, eye, f } = pose(view)
  const { aspect, lift } = view
  const along = (axis: number[]) => -(axis[0] * eye[0] + axis[1] * eye[1] + axis[2] * eye[2])

  const depth = (FAR + NEAR) / (NEAR - FAR)
  const depthOffset = (2 * FAR * NEAR) / (NEAR - FAR)

  /* Clip w is the distance along the view. Adding lift times w to clip y moves the whole picture up the screen */
  const row = (axis: number[], scale: number, w: number) => [
    axis[0] * scale - forward[0] * w,
    axis[1] * scale - forward[1] * w,
    axis[2] * scale - forward[2] * w,
    along(axis) * scale + along(forward) * -w,
  ]
  const x = row(right, f / aspect, 0)
  const y = row(up, f, -lift)
  const z = [-forward[0] * depth, -forward[1] * depth, -forward[2] * depth, -along(forward) * depth + depthOffset]
  const w = [forward[0], forward[1], forward[2], along(forward)]

  return new Float32Array([
    x[0],
    y[0],
    z[0],
    w[0],
    x[1],
    y[1],
    z[1],
    w[1],
    x[2],
    y[2],
    z[2],
    w[2],
    x[3],
    y[3],
    z[3],
    w[3],
  ])
}

/**
 * Metres east and north of the place seen at a point of the picture, for ground at a given height.
 * The point is given from -1 to 1 across and up the picture. Undefined where the view passes over the horizon.
 */
export const groundAt = (view: View, across: number, upward: number, height: number): [number, number] | undefined => {
  const { forward, right, up, eye, f } = pose(view)
  const sideways = (across * view.aspect) / f
  const raised = (upward - view.lift) / f
  const ray = forward.map((value, axis) => value + right[axis] * sideways + up[axis] * raised)
  if (ray[2] > -1e-3) return undefined
  const reach = (height - eye[2]) / ray[2]
  return [eye[0] + ray[0] * reach, eye[1] + ray[1] * reach]
}
