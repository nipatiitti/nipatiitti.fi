/* The patch of ground where today shows through: its centre in metres east and north of the middle,
   its radius in metres, and how present it is from 0 to 1 */
uniform vec4 u_spot;

/* How much of today shows at a place on the ground: 1 across the patch, 0 outside it, with a soft edge */
float today(vec2 ground) {
  return u_spot.w * (1.0 - smoothstep(0.7, 1.0, distance(ground, u_spot.xy) / u_spot.z));
}
