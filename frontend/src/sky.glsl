precision highp float;
uniform vec3 uUst, uAlt, uIsik; uniform vec2 uEngel; uniform float uOran, uZaman, uBulut;
varying vec2 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
void main() {
  vec2 p = vec2(vP.x * uOran, vP.y);
  float t = smoothstep(-1.1, 1.1, vP.y + .25 * (fbm(p * .7 + uZaman * .02) - .5));
  vec3 c = mix(uAlt, uUst, t);
  float b = fbm(vec2(p.x * .8 - uZaman * .03, p.y * 2.) + fbm(p * 1.3 + uZaman * .015) * 1.4);
  c = mix(c, uIsik, smoothstep(.42, .95, b) * uBulut);
  c = mix(c, uIsik, exp(-dot(p - uEngel, p - uEngel) * 1.5) * uBulut * .9);
  c += (h(gl_FragCoord.xy) - .5) / 160.;
  gl_FragColor = vec4(c, 1.);
}
