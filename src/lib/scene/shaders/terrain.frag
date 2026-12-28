uniform sampler2D u_pastPhoto;
uniform sampler2D u_presentPhoto;
uniform vec3 u_page;
/* 0 to 1 as the scene fades in */
uniform float u_reveal;

in vec2 v_place;
in vec2 v_ground;
in float v_presence;
out vec4 color;

void main() {
  float gray = texture(u_pastPhoto, v_place).r;
  /* The old photo stays quiet under the points: shadows sink, highlights are held back, a trace of cold in the paper */
  vec3 ground = vec3(0.028, 0.03, 0.034) + vec3(0.7, 0.715, 0.74) * pow(gray, 1.3);

  float through = today(v_ground);
  if (through > 0.0) {
    /* Today in colour on the same ground, a touch muted so it sits in the same picture as the old photo */
    vec3 photo = texture(u_presentPhoto, v_place).rgb;
    photo = mix(vec3(dot(photo, vec3(0.299, 0.587, 0.114))), photo, 0.9) * 0.92;
    ground = mix(ground, photo, through);
  }

  color = vec4(mix(u_page, ground, v_presence * u_reveal), 1.0);
}
