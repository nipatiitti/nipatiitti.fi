/* The few WebGL chores every program here shares. */

export interface Program {
  handle: WebGLProgram
  /** Every uniform the linked program actually uses, by name. */
  uniforms: Record<string, WebGLUniformLocation>
}

const compile = (gl: WebGL2RenderingContext, type: GLenum, source: string) => {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Could not create a shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed')
  return shader
}

export const createProgram = (gl: WebGL2RenderingContext, vertex: string, fragment: string): Program => {
  const handle = gl.createProgram()
  gl.attachShader(handle, compile(gl, gl.VERTEX_SHADER, vertex))
  gl.attachShader(handle, compile(gl, gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(handle)
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle) ?? 'Link failed')

  const uniforms: Program['uniforms'] = {}
  for (let index = 0; index < gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS); index++) {
    const name = gl.getActiveUniform(handle, index)?.name
    const location = name && gl.getUniformLocation(handle, name)
    if (name && location) uniforms[name] = location
  }
  return { handle, uniforms }
}

/** A texture on a unit of its own, smooth and clamped at the edges. */
export const createTexture = (gl: WebGL2RenderingContext, unit: number, mipmapped: boolean) => {
  const texture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return texture
}
