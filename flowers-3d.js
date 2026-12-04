import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const targets=[], dpr=Math.min(devicePixelRatio||1,1.5);
const palette={
 rose:{light:0xffd6d2,mid:0xd8758c,deep:0x78394f},
 tulip:{light:0xffdbe0,mid:0xd97e99,deep:0x8e405d},
 lily:{light:0xfff8e9,mid:0xe8ddc3,deep:0xaaa080}
};
const physical=(color,roughness=.32,extra={})=>new THREE.MeshPhysicalMaterial({color,roughness,metalness:.015,clearcoat:.78,clearcoatRoughness:.2,side:THREE.DoubleSide,...extra});
const stemMat=physical(0x426446,.56),leafMat=physical(0x587b50,.44),veinMat=physical(0xa8b17b,.5),gold=physical(0xd7ad70,.28,{metalness:.4});
function petalGeometry(type,length,width,curl=0){
 const rows=28,cols=20,pos=[],col=[],idx=[],p=palette[type];
 const deep=new THREE.Color(p.deep),mid=new THREE.Color(p.mid),light=new THREE.Color(p.light);
 for(let i=0;i<=rows;i++){const t=i/rows,env=Math.pow(Math.sin(Math.PI*Math.pow(t,.84)),.68);
  for(let j=0;j<=cols;j++){const u=j/cols*2-1,shape=env*(.96+.04*Math.cos(u*Math.PI));
   const x=u*width*.5*shape,y=t*length,z=(.09+.12*(1-u*u))*Math.sin(Math.PI*t)+.055*(1-u*u)*Math.sin(Math.PI*t)+curl*t*t*Math.pow(Math.abs(u),3);
   pos.push(x,y,z);const mix=Math.min(1,t*.72+(1-Math.abs(u))*.28),c=deep.clone().lerp(mid,mix).lerp(light,Math.max(0,(mix-.45)*.7));col.push(c.r,c.g,c.b);
  }
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function makePetal(type,len,w,curl=0){const m=physical(0xffffff,.29,{vertexColors:true,clearcoat:.9});const o=new THREE.Mesh(petalGeometry(type,len,w,curl),m);o.castShadow=true;o.receiveShadow=true;return o;}
function tube(points,r,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,8,false),material);}
function addLeaf(g,x,y,z,a,scale=1){const p=makePetal('lily',.76,.34,.025);p.material=leafMat;p.position.set(x,y,z);p.rotation.z=a;p.rotation.x=-.12;p.scale.set(scale,scale,.6);g.add(p);g.add(tube([[x,y,z+.04],[x+Math.sin(a)*.16,y+.3*scale,z+.07],[x+Math.sin(a)*.28,y+.68*scale,z+.04]],.006,veinMat));}
function addStem(g){g.add(tube([[0,-1.55,0],[.02,-.9,.01],[.06,-.2,.02],[0,.55,0]],.026,stemMat));addLeaf(g,-.02,-.96,.02,1.02,.92);addLeaf(g,.02,-.48,.03,-.9,.78);}
function roseHead(){
 const g=new THREE.Group(),rings=[{n:9,r:.2,y:-.02,l:.78,w:.58,c:.2},{n:8,r:.14,y:.025,l:.68,w:.5,c:.16},{n:7,r:.08,y:.07,l:.55,w:.42,c:.1},{n:6,r:.025,y:.11,l:.43,w:.33,c:.05},{n:5,r:0,y:.14,l:.32,w:.25,c:.02}];
 rings.forEach((q,ri)=>{for(let i=0;i<q.n;i++){const a=i/q.n*Math.PI*2+ri*.3,p=makePetal('rose',q.l,q.w,q.c);p.position.set(Math.cos(a)*q.r,q.y,Math.sin(a)*q.r);p.rotation.z=a;p.rotation.x=.12*Math.cos(a);p.rotation.y=.18*Math.sin(a);g.add(p);}});
 const core=new THREE.Mesh(new THREE.SphereGeometry(.105,24,18),physical(0x9f4b63,.32));core.scale.set(.9,.72,.9);core.position.y=.14;g.add(core);return g;
}
function tulipHead(){
 const g=new THREE.Group();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,p=makePetal('tulip',.98,.56,.24);p.position.set(Math.sin(a)*.06,.02,Math.cos(a)*.06);p.rotation.z=a;p.rotation.x=.18*Math.cos(a);p.rotation.y=.18*Math.sin(a);g.add(p);}
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3+.5,p=makePetal('tulip',.8,.42,.17);p.position.set(Math.sin(a)*.03,.06,Math.cos(a)*.03);p.rotation.z=a+.12;g.add(p);}
 const core=new THREE.Mesh(new THREE.SphereGeometry(.13,20,14),physical(0xa64f6a,.4));core.scale.y=.6;core.position.y=.04;g.add(core);return g;
}
function lilyHead(){
 const g=new THREE.Group();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,p=makePetal('lily',1.24,.48,.12);p.position.set(Math.sin(a)*.02,.01,Math.cos(a)*.02);p.rotation.z=a;p.rotation.x=.19*Math.cos(a);p.rotation.y=.22*Math.sin(a);g.add(p);g.add(tube([[0,.05,.04],[Math.sin(a)*.12,.42,.09+Math.cos(a)*.12],[Math.sin(a)*.18,1.02,.03+Math.cos(a)*.18]],.006,physical(0xc7ad79,.46)));}
 g.add(new THREE.Mesh(new THREE.SphereGeometry(.075,18,14),gold)).position.y=.12;
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;g.add(tube([[0,.12,0],[Math.cos(a)*.12,.38,Math.sin(a)*.12],[Math.cos(a)*.23,.68,Math.sin(a)*.23]],.014,gold));const an=new THREE.Mesh(new THREE.CapsuleGeometry(.027,.105,4,8),physical(0x92502c,.55));an.position.set(Math.cos(a)*.23,.69,Math.sin(a)*.23);an.rotation.z=-.24;g.add(an);}
 return g;
}
function flower(type,stem=true){const g=new THREE.Group(),head=type==='rose'?roseHead():type==='lily'?lilyHead():tulipHead();head.position.y=stem?.55:.02;g.add(head);if(stem)addStem(g);return g;}
function scene(){const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xfff2df,0x183529,1.55));const k=new THREE.DirectionalLight(0xffe6c5,2.8);k.position.set(-3,4,5);s.add(k);const f=new THREE.DirectionalLight(0xf4c8d0,1.15);f.position.set(4,1,4);s.add(f);const r=new THREE.DirectionalLight(0xc9dfc0,2.1);r.position.set(0,3,-4);s.add(r);return s;}
function target(el,type,kind){const s=scene(),root=new THREE.Group();s.add(root);const obj=flower(type,kind==='hero');obj.scale.setScalar(kind==='hero'?1.04:.76);obj.position.y=kind==='hero'?0:-.1;root.add(obj);const cam=new THREE.OrthographicCamera(-2,2,2,-2,.1,30);cam.position.set(0,0,9);cam.lookAt(0,0,0);el.classList.add('three-flower-target');targets.push({el,scene:s,root,camera:cam,kind});}
document.querySelectorAll('.hero-flower').forEach(el=>target(el,['rose','lily','tulip'].find(t=>el.classList.contains('flower-'+t))||'rose','hero'));
document.querySelectorAll('[data-flower-art]').forEach(el=>target(el,el.dataset.flowerArt,'card'));
const stage=document.querySelector('#bouquet3d'),svg=document.querySelector('#bouquetArtwork'),empty=document.querySelector('#canvasEmpty');
let bouquet=null;
function buildVase(root){
 const pts=[new THREE.Vector2(.36,-1.65),new THREE.Vector2(.48,-1.52),new THREE.Vector2(.55,-.8),new THREE.Vector2(.69,-.62),new THREE.Vector2(.7,-.57),new THREE.Vector2(.45,-.58),new THREE.Vector2(.1,-.58)];
 const vase=new THREE.Mesh(new THREE.LatheGeometry(pts,64),physical(0xd8d9c8,.13,{transparent:true,opacity:.38,metalness:.08}));vase.position.y=-.1;root.add(vase);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.69,.022,12,64),physical(0xe6d5b7,.22,{metalness:.3}));rim.rotation.x=Math.PI/2;rim.position.y=-.67;root.add(rim);
 const bow=physical(0xc9818e,.3);for(const x of [-.16,.16]){const loop=new THREE.Mesh(new THREE.TorusGeometry(.17,.027,10,36),bow);loop.scale.set(1.3,.65,1);loop.position.set(x,-1.08,.48);if(x>0)loop.rotation.z=Math.PI;root.add(loop);}
 const knot=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),gold);knot.position.set(0,-1.08,.53);root.add(knot);
}
if(stage){const s=scene(),root=new THREE.Group();s.add(root);buildVase(root);const cam=new THREE.OrthographicCamera(-3,3,2,-2,.1,40);cam.position.set(0,0,9);cam.lookAt(0,-.1,0);bouquet={el:stage,scene:s,root,camera:cam,kind:'bouquet'};targets.push(bouquet);}
function setBouquet(flowers=[]){
 if(!bouquet)return;bouquet.root.children.filter(c=>c.userData.bloom).forEach(c=>bouquet.root.remove(c));const n=Math.min(5,flowers.length),xs=n===1?[0]:n===2?[-.48,.48]:n===3?[-.82,0,.82]:n===4?[-1.05,-.36,.36,1.05]:[-1.25,-.62,0,.62,1.25];
 flowers.slice(0,5).forEach((type,i)=>{const f=flower(type,true);f.userData.bloom=true;f.scale.setScalar(n>=4?.62:n===3?.72:.8);f.position.set(xs[i],-.02+(i%2)*.05,((i%3)-1)*.12);f.rotation.z=(i-(n-1)/2)*-.085;bouquet.root.add(f);});
 stage.hidden=n===0;stage.classList.toggle('has-blooms',n>0);if(svg)svg.style.opacity=n?'0':'1';if(empty)empty.style.opacity=n?'0':'1';document.body.classList.toggle('three-flowers-ready',n>0);
}
if(stage){window.addEventListener('namya:bouquet-change',e=>setBouquet(e.detail?.flowers||[]));}
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
Object.assign(renderer.domElement.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'8'});renderer.domElement.setAttribute('aria-hidden','true');document.body.appendChild(renderer.domElement);renderer.autoClear=false;
let frame=0;function draw(){frame=requestAnimationFrame(draw);renderer.setScissorTest(true);renderer.clear(true,true,true);targets.forEach(t=>{const r=t.el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;const l=Math.max(0,r.left),rr=Math.min(innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom),w=rr-l,h=bottom-top;if(w<2||h<2)return;renderer.setViewport(l,innerHeight-bottom,w,h);renderer.setScissor(l,innerHeight-bottom,w,h);renderer.clear(true,true,true);const a=w/h;if(t.kind==='bouquet'){t.camera.left=-1.95*a;t.camera.right=1.95*a;t.camera.top=1.95;t.camera.bottom=-1.95;}else{const span=t.kind==='hero'?2.55:2.25;t.camera.left=-span*a/2;t.camera.right=span*a/2;t.camera.top=span/2;t.camera.bottom=-span/2;}t.camera.updateProjectionMatrix();if(!reduced&&t.kind!=='bouquet')t.root.rotation.y=Math.sin(performance.now()*.00045)*.045;renderer.render(t.scene,t.camera);});renderer.setScissorTest(false);}
draw();addEventListener('resize',()=>renderer.setSize(innerWidth,innerHeight));addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer.dispose();});
})();