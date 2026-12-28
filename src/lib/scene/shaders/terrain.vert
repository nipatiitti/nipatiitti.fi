layout(location = 0) in vec2 a_place;

out vec2 v_place;
/* Metres east and north of the middle */
out vec2 v_ground;
out float v_presence;

void main() {
  vec3 world = onGround(a_place);
  v_place = a_place;
  v_ground = world.xy;
  v_presence = presence(world.xy);
  gl_Position = u_viewProjection * vec4(world, 1.0);
}
