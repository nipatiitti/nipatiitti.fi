/* How bright the line along the top is, and the wall under it */
uniform float u_rim;
uniform float u_body;
uniform float u_cover;

in vec3 v_world;
in float v_level;
in vec4 v_color;
out vec4 color;

void main() {
  if (v_color.a < 0.004) discard;
  /* Which way the wall faces, read from how its surface runs across the screen.
     Walls at an angle to each other take the light differently, which is what makes a block read as a block */
  vec3 facing = normalize(cross(dFdx(v_world), dFdy(v_world)));
  float lit = 0.4 + 0.6 * abs(dot(facing.xy, vec2(0.8, 0.6)));
  /* A line along the top, about a pixel and a half wide at any distance, over a wall that thins out toward the ground */
  float rim = 1.0 - smoothstep(0.0, 1.5 * fwidth(v_level), 1.0 - v_level);
  float alpha = v_color.a * min(1.0, u_rim * rim + u_body * lit * v_level * v_level);
  /* Light that adds up, with a little cover: see the points fragment shader */
  color = vec4(v_color.rgb * alpha, alpha * u_cover);
}
