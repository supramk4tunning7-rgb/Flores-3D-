import * as THREE from "three";

const mount = document.querySelector("#scene");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050a);
scene.fog = new THREE.FogExp2(0x07101d, 0.025);

const camera = new THREE.PerspectiveCamera(42, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0, 6.4, 17.5);
camera.lookAt(0, 2.7, 0);

const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x71849e, 1.25));
const moonLight = new THREE.PointLight(0x9ebce0, 80, 30);
moonLight.position.set(3.7, 7, -3); scene.add(moonLight);
const warm = new THREE.PointLight(0xff9b72, 22, 12);
warm.position.set(0, 1.2, 2); scene.add(warm);

const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const skyGlow = new THREE.Mesh(new THREE.SphereGeometry(1.05,48,32), new THREE.MeshBasicMaterial({color:0xe9eee0}));
skyGlow.position.set(3.7,6.6,-5.8); scene.add(skyGlow);
const halo = new THREE.Mesh(new THREE.SphereGeometry(1.65,40,32), new THREE.MeshBasicMaterial({color:0x425d7b,transparent:true,opacity:.12, side:THREE.BackSide}));
halo.position.copy(skyGlow.position); scene.add(halo);

// Distant mountain silhouettes.
function ridge(points, z, color){
  const shape = new THREE.Shape();
  shape.moveTo(-13,-1);
  for(const [x,y] of points) shape.lineTo(x,y);
  shape.lineTo(13,-1); shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({color, side:THREE.DoubleSide}));
  mesh.position.set(0,0,z); scene.add(mesh);
}
ridge([[-13,3.4],[-9,3.8],[-5,3.45],[-1,3.7],[3,3.55],[7,3.9],[13,3.45]],-5.4,0x24364a);
ridge([[-13,2.3],[-10,2.7],[-7,2.15],[-3,1.5],[0,1.4],[3,1.7],[7,2.6],[10,3.0],[13,2.6]],-4.7,0x0a111c);

// Water: animated shader with moonlit ripples.
const waterGeo = new THREE.PlaneGeometry(34,24,1,1);
const waterMat = new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0},uMoon:{value:new THREE.Vector2(.32,.72)}},
  vertexShader:`varying vec2 vUv; varying vec3 vWorld; uniform float uTime;
    void main(){vUv=uv; vec3 p=position; p.z += sin(p.x*1.4+uTime*1.2)*.035 + cos(p.y*2.0-uTime)*.025; vec4 w=modelMatrix*vec4(p,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec2 vUv; varying vec3 vWorld; uniform float uTime;
    void main(){float wave=sin(vWorld.x*2.0+uTime*1.5)*cos(vWorld.z*2.6-uTime*1.2);float dist=abs(vWorld.x-2.4)/(0.15+abs(vWorld.z)*.22);float path=exp(-dist*dist)*exp(-abs(vWorld.z)*.18);float shimmer=pow(max(0.0,sin(vWorld.x*18.0+uTime*2.4)*sin(vWorld.z*12.0-uTime*1.7)),8.0);vec3 deep=mix(vec3(.018,.045,.065),vec3(.10,.16,.20),vUv.y);vec3 c=deep+vec3(.22,.29,.34)*path*(.25+.25*wave)+vec3(.7,.78,.82)*shimmer*.18;gl_FragColor=vec4(c,1.0);}`
});
const water = new THREE.Mesh(waterGeo,waterMat);
water.rotation.x=-Math.PI/2; water.position.set(0,-.05,-1.5); scene.add(water);

// Stars.
const starPositions=[];
for(let i=0;i<260;i++){starPositions.push((Math.random()-.5)*28,2.5+Math.random()*9,-7-Math.random()*3);}
const starGeo=new THREE.BufferGeometry(); starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xbacbe2,size:.035,transparent:true,opacity:.8}));
scene.add(stars);

// Floating fireflies.
const flies=[];
const flyGeo=new THREE.SphereGeometry(.035,8,8);
for(let i=0;i<42;i++){
 const m=new THREE.MeshBasicMaterial({color:0xffa34d});
 const f=new THREE.Mesh(flyGeo,m); f.userData={x:(Math.random()-.5)*13,y:.5+Math.random()*4,z:(Math.random()-.5)*5,phase:Math.random()*6.28,speed:.5+Math.random()};
 scene.add(f); flies.push(f);
}

// Lotus petals are curved 3D meshes; opening is animated by rotating each petal.
const flowers=[];
const petalMaterial = new THREE.MeshPhysicalMaterial({color:0xf07891,roughness:.34,metalness:.02,side:THREE.DoubleSide,clearcoat:.5,clearcoatRoughness:.25,emissive:0x4d101f,emissiveIntensity:.35});
const innerMaterial = new THREE.MeshPhysicalMaterial({color:0xffd5ae,roughness:.38,side:THREE.DoubleSide,emissive:0x8a3a24,emissiveIntensity:.25});
function makePetal(length,width,angle,material,phase){
 const g=new THREE.BufferGeometry(), verts=[], inds=[], uvs=[];
 const rows=18, cols=8;
 for(let i=0;i<=rows;i++){
  const s=i/rows;
  for(let j=0;j<=cols;j++){
   const v=j/cols*2-1;
   const w=width*Math.pow(Math.sin(Math.PI*Math.pow(s,.78)),.8)*v;
   const cup=.16*v*v*Math.sin(Math.PI*s);
   verts.push(w,cup,length*s); uvs.push(j/cols,s);
  }
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const a=i*(cols+1)+j,b=a+cols+1; inds.push(a,b,a+1,b,b+1,a+1);
 }
 g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
 g.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));g.setIndex(inds);g.computeVertexNormals();
 const pivot=new THREE.Group(); pivot.rotation.y=angle;
 const mesh=new THREE.Mesh(g,material); mesh.rotation.x=-1.42; mesh.userData={closed:-1.42,open:-.16,phase}; pivot.add(mesh);
 return {pivot,mesh};
}
const specs=[
 [-4.8,.12,.56,.75,1.1], [4.8,.1,.65,.85,1.4],[-2.9,.06,.78,.85,1.8],
 [5.7,.02,.72,.9,2.1],[-5.9,.0,.72,.85,2.4],[.2,.16,1.55,1,2.7],[-4.1,.08,.9,.9,3.0]
];
for(let fi=0;fi<specs.length;fi++){
 const [x,y,size,opening,start]=specs[fi];
 const group=new THREE.Group();group.position.set(x,y,.4+(fi%3)*.22);scene.add(group);
 const petals=[];
 const rings=[[8,1,4,.48],[7,.98,22,.58],[6,.92,42,.66],[5,.86,60,.70],[4,.76,74,.70]];
 rings.forEach(([count,len,tilt,w],ri)=>{
  for(let k=0;k<count;k++){
   const angle=(k/count)*Math.PI*2+ri*.31+fi*.47;
   const p=makePetal(size*len,size*w*.47,angle,ri<2?petalMaterial:innerMaterial,k*.17+ri*.4);
   p.pivot.scale.setScalar(1);group.add(p.pivot);petals.push({...p,ring:ri});
  }
 });
 const core=new THREE.Mesh(new THREE.SphereGeometry(size*.17,20,14),new THREE.MeshStandardMaterial({color:0xffc46e,emissive:0xff8a35,emissiveIntensity:1.2,roughness:.4}));
 core.position.y=size*.1;group.add(core);
 const glow=new THREE.PointLight(0xff8e68,1.5,3.5);glow.position.y=.5;group.add(glow);
 flowers.push({group,petals,core,glow,start,opening,size});
 // gentle circular ripples on the water surface
 const rippleMat=new THREE.MeshBasicMaterial({color:0x9bb9c8,transparent:true,opacity:.2,side:THREE.DoubleSide});
 for(let r=0;r<3;r++){const ring=new THREE.Mesh(new THREE.RingGeometry(size*(.55+r*.24),size*(.57+r*.24),64),rippleMat.clone());ring.rotation.x=-Math.PI/2;ring.position.set(x,.012+r*.001,.4+(fi%3)*.22);ring.userData={phase:r*.7,base:size*(.55+r*.24)};group.add(ring);}
}

let elapsed=0, paused=false, dragging=false, lastX=0,lastY=0, yaw=0, pitch=0;
const pauseBtn=document.querySelector("#pause");
pauseBtn.onclick=()=>{paused=!paused;pauseBtn.textContent=paused?"REANUDAR":"PAUSAR";};
document.querySelector("#reset").onclick=()=>{elapsed=0;yaw=0;pitch=0;camera.position.set(0,6.4,17.5);camera.lookAt(0,2.7,0);};
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;yaw+=(e.clientX-lastX)*.004;pitch=Math.max(-.35,Math.min(.35,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY;});
renderer.domElement.addEventListener("wheel",e=>{camera.position.z=Math.max(10,Math.min(24,camera.position.z+e.deltaY*.012));},{passive:true});

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05);if(!paused)elapsed+=dt;
 waterMat.uniforms.uTime.value=elapsed;
 camera.position.x=Math.sin(yaw)*17.5;camera.position.y=6.4+pitch*8;camera.position.z=Math.cos(yaw)*17.5;
 camera.lookAt(0,2.7,0);
 flies.forEach(f=>{const d=f.userData;f.position.set(d.x+Math.sin(elapsed*d.speed+d.phase)*.22,d.y+Math.sin(elapsed*1.2+d.phase)*.24,d.z);f.material.opacity=.55+.45*Math.sin(elapsed*2+d.phase);});
 let bloomSum=0;
 flowers.forEach(f=>{
  const progress=THREE.MathUtils.smoothstep(elapsed,f.start+.35,f.start+1.55);bloomSum+=progress;
  const rise=THREE.MathUtils.smoothstep(elapsed,f.start,f.start+.8);
  f.group.position.y=(.12+(1-rise)*-.8);
  f.petals.forEach(p=>{
   const stagger=p.ring*.10+p.mesh.userData.phase*.04;
   const b=THREE.MathUtils.smoothstep(progress*1.25,stagger,stagger+1);
   p.mesh.rotation.x=THREE.MathUtils.lerp(p.mesh.userData.closed,p.mesh.userData.open,b*f.opening);
  });
  const pulse=1+.1*Math.sin(elapsed*1.6+f.start);f.glow.intensity=pulse*(.4+progress);
  f.core.material.emissiveIntensity=.5+progress;
  f.group.children.filter(o=>o.isMesh&&o.geometry.type==="RingGeometry").forEach(r=>{const phase=(elapsed*.35+r.userData.phase)%1;r.scale.setScalar(1+phase*1.8);r.material.opacity=(1-phase)*.22;});
 });
 document.querySelector("#stats").innerHTML=`bloom ${Math.round(bloomSum/flowers.length*100)}%<br>glow ${Math.round((.8+.2*Math.sin(elapsed)) *100)}%<br>3D SCENE · REALTIME`;
 stars.material.opacity=.65+.2*Math.sin(elapsed*.3);
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
