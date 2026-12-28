/* The record points and wall corners share: see format.ts */
layout(location = 0) in vec2 a_place;
/* In u_heightStep metres */
layout(location = 1) in float a_height;
/* 0 not a building, 1 a building of unknown year, otherwise the completion year counted from u_yearBase */
layout(location = 2) in float a_year;
layout(location = 3) in float a_last;

uniform float u_heightStep;
uniform float u_yearBase;
/* The year the entrance has reached: what was built by then stands */
uniform float u_year;
/* Buildings up to this year are in the old photo too */
uniform float u_pastYear;
uniform vec3 u_past;
uniform vec3 u_present;

bool isBuilding() { return a_year > 0.5; }
bool isDated() { return a_year > 1.5; }
float completed() { return u_yearBase + a_year; }
/* Stood when the old photo was taken */
bool isOld() { return isDated() && completed() <= u_pastYear + 0.5; }

/* 0 to 1 as an old building rises during the entrance, in the year it was completed. A delay of 1 is seven years late.
   Everything newer stands from the start: it is only ever seen where today shows through */
float risen(float delay) {
  return isOld() ? smoothstep(0.0, 1.0, (u_year - completed()) / 7.0 - delay) : 1.0;
}

/* Colour and strength for a share of today from 0 to 1: the past shows its old buildings in the past colour,
   today shows everything in the present colour */
vec4 shown(float today) {
  return vec4(mix(u_past, u_present, today), isOld() ? 1.0 : today);
}
