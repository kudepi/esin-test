// Rüzgâr tüneli: her çizgi, ürünün çevresinden geçen gerçek bir akım çizgisidir.
// Silindir çevresinde potansiyel akış:  y (1 - a² / (x² + y²)) = y0
precision highp float;
attribute vec4 tohum;   // x: faz, y: sapma, z: hız, w: kalınlık
attribute vec2 serit;   // x: boy (0 kuyruk, 1 baş), y: kenar (-1, 1)
uniform float uFaz, uOran, uYaricap, uTitre, uBoy, uKalin, uZaman;
uniform vec2 uYon, uEngel, uFare; uniform float uFareGuc;
varying float vBoy, vKenar, vTon, vYakin;

vec2 akis(float s, float y0) {
  float a = uYaricap, y = y0 + (y0 >= 0. ? a : -a);
  for (int i = 0; i < 6; i++) {
    float q = s * s + y * y + 1e-4;
    float f = y - a * a * y / q - y0, d = 1. - a * a * (s * s - y * y) / (q * q);
    y -= f / (abs(d) < .12 ? .12 : d);
  }
  float iz = smoothstep(0., a * 3., s) * exp(-pow(y0 / (a * 1.1 + .001), 2.));
  y += sin(s * 7. - uZaman * 2.2 + y0 * 9.) * iz * a * .42;
  y += (sin(s * 2.1 + y0 * 3. - uZaman * .35) + .5 * sin(s * 4.7 - y0 * 5. + uZaman * .5)) * uTitre;
  return vec2(s, y);
}
vec2 nokta(float s, float y0) {
  vec2 p = akis(s, y0);
  p = uEngel + vec2(p.x * uYon.x - p.y * uYon.y, p.x * uYon.y + p.y * uYon.x);
  vec2 d = p - uFare; float r = length(d) + .001;
  return p + d / r * uFareGuc * exp(-r * r * 9.);
}
void main() {
  float L = 2.6 + uOran * .6;
  float boy = uBoy * (.5 + tohum.z);
  float bas = mix(-L, L + boy, fract(tohum.x + uFaz * (.55 + .9 * tohum.z)));
  float s = bas - (1. - serit.x) * boy;
  vec2 p = nokta(s, tohum.y), q = nokta(s + .012, tohum.y);
  vec2 t = normalize(q - p + 1e-6), n = vec2(-t.y, t.x);
  float kal = uKalin * (.35 + 1.9 * tohum.w * tohum.w) * (.25 + .75 * serit.x);
  kal = max(kal, uKalin * .72) * max(smoothstep(.015, .06, abs(tohum.y)), step(uYaricap, .05));
  p += n * serit.y * kal;
  vBoy = serit.x; vKenar = serit.y; vTon = tohum.w; vYakin = smoothstep(uYaricap * 2.6, uYaricap * .9, abs(tohum.y));
  gl_Position = vec4(p.x / uOran, p.y, 0., 1.);
}
