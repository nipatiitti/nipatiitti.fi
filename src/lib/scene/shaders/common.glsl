#version 300 es
precision highp float;
precision highp sampler2D;

uniform mat4 u_viewProjection;
/* Metres above the terrain base, across the whole square */
uniform sampler2D u_terrain;
/* Metres across the scene square */
uniform float u_side;
/* Distance from the centre where the scene starts to dissolve, and where it is gone */
uniform vec2 u_fade;

/* A place on the square, 0 to 1 east and north, as a world position standing on the ground */
vec3 onGround(vec2 place) {
  return vec3((place - 0.5) * u_side, textureLod(u_terrain, place, 0.0).r);
}

/* 1 in the middle of the scene, 0 past its edge */
float presence(vec2 xy) {
  return 1.0 - smoothstep(u_fade.x, u_fade.y, length(xy));
}
