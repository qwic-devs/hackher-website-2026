import * as THREE from 'three'

// Paints skin, eyes and lips directly onto the 3D head, so the colours move with it.
// The numbers below are positions measured on head.glb. A different head needs new ones.
const vertexHead = `
uniform mat4 uToHead;
varying vec3 vHead;
`

const fragmentHead = `
uniform vec3 uSkin, uEye, uLip;
varying vec3 vHead;

const vec2 LIPS[14] = vec2[14](
  vec2(0.925,0.303), vec2(1.050,0.356), vec2(1.175,0.417), vec2(1.233,0.425),
  vec2(1.292,0.400), vec2(1.356,0.425), vec2(1.411,0.414), vec2(1.528,0.356),
  vec2(1.639,0.306), vec2(1.544,0.228), vec2(1.439,0.164), vec2(1.292,0.133),
  vec2(1.147,0.164), vec2(1.022,0.228));

bool onLips(vec2 p) {
  bool inside = false;
  for (int i = 0, j = 13; i < 14; j = i++) {
    vec2 a = LIPS[i], b = LIPS[j];
    if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x)
      inside = !inside;
  }
  return inside;
}

// One eyeball: white, then iris, then pupil.
void paintEye(inout vec3 color, vec3 centre, float irisX) {
  if (distance(vHead, centre) > 0.343) return;
  color = vec3(0.82, 0.79, 0.8);
  if (vHead.z < 2.8) return;
  float d = distance(vHead.xy, vec2(irisX, 1.44));
  if (d < 0.16) color = uEye * mix(1.0, 0.45, smoothstep(0.12, 0.16, d));
  if (d < 0.065) color = vec3(0.005);
  if (distance(vHead.xy, vec2(irisX - 0.045, 1.49)) < 0.025) color = vec3(1.0);
}
`

const paint = `
vec3 face = uSkin;
if (vHead.z > 2.5 && onLips(vHead.xy)) face = uLip;
paintEye(face, vec3(0.705, 1.465, 2.68), 0.655);
paintEye(face, vec3(1.875, 1.465, 2.68), 1.925);
diffuseColor.rgb = face;
`

export function makeFaceMaterial(colors, toHead) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, colors, { uToHead: { value: toHead } })
    shader.vertexShader = vertexHead + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvHead = (uToHead * vec4(position, 1.0)).xyz;',
    )
    shader.fragmentShader = fragmentHead + shader.fragmentShader.replace(
      '#include <color_fragment>',
      paint,
    )
  }
  return material
}
