out vec3 v_world;
/* 0 at the ground, 1 at the top of the wall */
out float v_level;
out vec4 v_color;

void main() {
  float up = risen(0.0);
  vec3 world = onGround(a_place);
  world.z += a_height * u_heightStep * a_last * up;
  v_world = world;
  v_level = a_last;
  /* The whole height of a wall belongs to the era of the ground it stands on */
  vec4 look = shown(today(world.xy));
  v_color = vec4(look.rgb, look.a * presence(world.xy) * up);
  gl_Position = u_viewProjection * vec4(world, 1.0);
}
