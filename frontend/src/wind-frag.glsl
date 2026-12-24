precision highp float;
uniform vec3 uCizgi, uCizgi2; uniform float uSaydam;
varying float vBoy, vKenar, vTon, vYakin;
void main() {
  float a = smoothstep(0., .55, vBoy) * smoothstep(1., .93, vBoy) * (1. - vKenar * vKenar);
  vec3 c = mix(uCizgi, uCizgi2, step(.86, vTon));
  gl_FragColor = vec4(c, a * uSaydam * (.35 + .65 * vTon + .35 * vYakin));
}
