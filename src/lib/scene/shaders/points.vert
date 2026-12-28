/* Device pixels one metre covers at one metre from the camera */
uniform float u_pixelsPerMetre;
uniform float u_pointMetres;
uniform float u_minPixels;
uniform float u_opacity;
uniform float u_seconds;
/* Camera bearing in radians: glints depend on where you stand */
uniform float u_bearing;
uniform float u_twinkle;

out vec4 v_color;

/* Two steady random numbers for every point */
vec2 chance(uint n) {
  n ^= n >> 16; n *= 0x7feb352dU; n ^= n >> 15; n *= 0x846ca68bU; n ^= n >> 16;
  return vec2(float(n & 0xffffU), float(n >> 16)) / 65535.0;
}

void main() {
  vec2 random = chance(uint(gl_VertexID));

  float up = risen(random.y * 0.7);

  vec3 world = onGround(a_place);
  world.z += a_height * u_heightStep * up;
  gl_Position = u_viewProjection * vec4(world, 1.0);

  /* A slow pulse of its own for every point, and a glint that comes and goes as the camera turns.
     Twinkling points rest dimmer and flash brighter: over time they give off the light of calm ones */
  float pulse = pow(0.5 + 0.5 * sin(u_seconds * (0.5 + random.x * 1.7) + random.y * 6.2832), 10.0);
  float glint = pow(0.5 + 0.5 * cos(u_bearing * (6.0 + random.y * 10.0) + random.x * 6.2832), 16.0);
  float sparkle = mix(1.0, 0.38 + 1.9 * pulse + 2.4 * glint, u_twinkle);

  float pixels = u_pointMetres * u_pixelsPerMetre / gl_Position.w;
  /* A point smaller than a pixel is drawn as one pixel and dimmed by the area it lost */
  float shrunk = min(1.0, pixels / u_minPixels);
  gl_PointSize = max(pixels, u_minPixels) * (1.0 + u_twinkle * 0.5 * glint);

  /* Buildings carry the picture. Trees and the rest stay quiet, so they never bury the photo under them */
  float strength = isBuilding() ? 1.0 : 0.35;
  vec4 look = shown(today(world.xy));
  float alpha = strength * (0.55 + 0.45 * a_last) * sparkle * shrunk * shrunk * presence(world.xy) * up * u_opacity;
  v_color = vec4(look.rgb, look.a * alpha);
}
