// Light that runs inside a cable. It is drawn in the material, so it bends with the cable and costs no draw call. One light every `far`, in one direction or both.
import { T } from "./stage.js";

export const live = (color, glow, hot) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, emissive: glow }), u = { run: { value: new T.Vector4(1, 0, 0, 0) }, hot: { value: new T.Color(hot) }, two: { value: 1 } }; m.defines.USE_UV = ""; m.userData = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 run;uniform vec3 hot;uniform float two;float dot1(float x){x=fract(x+.5)-.5;return exp(-x*x*420.);}").replace("#include <emissivemap_fragment>", "float core=pow(max(0.,dot(normal,normalize(vViewPosition))),1.4);totalEmissiveRadiance+=hot*core*run.w*(dot1(vUv.x*run.x-run.y)+two*dot1(vUv.x*run.x+run.z));"); }; return m; };
