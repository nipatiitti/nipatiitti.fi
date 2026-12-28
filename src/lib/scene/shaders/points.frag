/* How much a point hides of what is behind it, from 0 for pure light to 1 for paint */
uniform float u_cover;

in vec4 v_color;
out vec4 color;

void main() {
  vec2 fromCentre = gl_PointCoord * 2.0 - 1.0;
  float soft = 1.0 - dot(fromCentre, fromCentre);
  if (soft <= 0.0) discard;
  float alpha = min(1.0, v_color.a * soft * soft);
  /* Light adds up where points overlap, yet each one also covers a little, so a dense roof settles on its colour */
  color = vec4(v_color.rgb * alpha, alpha * u_cover);
}
