import * as T from "three";
// Depth-based contact shading for closely spaced metal surfaces.
export function studioPass(renderer, scene, cam) {
  const rt = new T.WebGLRenderTarget(2, 2, {
    samples: 4,
    depthTexture: new T.DepthTexture(2, 2),
    type: T.HalfFloatType,
  });
  const screen = new T.Scene(),
    orth = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    image: { value: rt.texture },
    depthMap: { value: rt.depthTexture },
    texel: { value: new T.Vector2() },
    range: { value: cam.far - cam.near },
    scale: { value: 1 },
  };
  const shader = new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 uv0;
 uniform sampler2D image,depthMap;
 uniform vec2 texel;
 uniform float range,scale;
 void main(){
 vec4 col=texture2D(image,uv0);
 float z=texture2D(depthMap,uv0).x;
 if(z<.99999){
 float occl=0.;
 float ang=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283185;
 vec2 v=vec2(cos(ang),sin(ang));
 for(int i=0;i<14;i++){
 float r=1.6+float(i*i)*.118;
 vec2 d=v*r*texel;
 float a=(z-texture2D(depthMap,uv0+d).x)*range;
 float b=(z-texture2D(depthMap,uv0-d).x)*range;
 float bias=.08*scale*r;
 float m=scale*r*3.+.5;
 float u=clamp((a-bias)/m*3.,-1.,1.)*(1.-smoothstep(m,m*4.,abs(a)));
 float w=clamp((b-bias)/m*3.,-1.,1.)*(1.-smoothstep(m,m*4.,abs(b)));
 occl+=max(0.,u+w);
 v=mat2(-.73737,.67549,-.67549,-.73737)*v;
 }
 col.rgb*=exp(-.146*occl);
 }
 if(col.a>0.)col.rgb/=col.a;
 gl_FragColor=col;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb*=gl_FragColor.a;
 }`,
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  const size = new T.Vector2();
  return () => {
    renderer.getDrawingBufferSize(size);
    if (size.x !== rt.width || size.y !== rt.height) rt.setSize(size.x, size.y);
    uniforms.texel.value.set(1 / size.x, 1 / size.y);
    uniforms.scale.value = (cam.top * 2) / cam.zoom / size.y;
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(screen, orth);
  };
}
