import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = [];
  const gold = new THREE.MeshPhysicalMaterial({color:0xd6b477,metalness:.58,roughness:.28,clearcoat:.8});
  const green = new THREE.MeshPhysicalMaterial({color:0x294d38,roughness:.48,clearcoat:.3});
  const leafMat = new THREE.MeshPhysicalMaterial({color:0x52754d,roughness:.42,clearcoat:.45,side:THREE.DoubleSide});
  const stemMat = new THREE.MeshStandardMaterial({color:0x526e43,roughness:.66});
  const palettes = {
    rose:{light:0xffd1cb,mid:0xd9788b,deep:0x843e55},
    tulip:{light:0xffd8dd,mid:0xd9839b,deep:0x8f405b},
    lily:{light:0xfff8e8,mid:0xe8dcbf,deep:0xa99a78}
  };
  function petalGeometry(length,width,cup=.12,ridge=.08,pointed=.25){
    const rows=18,cols=14,positions=[],uv=[],indices=[];
    for(let i=0;i<=rows;i++){
      const t=i/rows;
      const shape=Math.pow(Math.sin(Math.PI*Math.pow(t,.82)),.72)*(1-pointed*t*.34);
      for(let j=0;j<=cols;j++){
        const u=j/cols*2-1;
        const x=u*width*.5*shape;
        const y=t*length;
        const z=cup*Math.sin(Math.PI*t)+ridge*(1-u*u)*Math.sin(Math.PI*t)+.045*u*u*t;
        positions.push(x,y,z); uv.push(j/cols,t);
      }
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=i*(cols+1)+j,b=a+cols+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function makePetal(material,length,width,cup,ridge,pointed){
    const mesh=new THREE.Mesh(petalGeometry(length,width,cup,ridge,pointed),material);
    mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  function addStem(group,headY=0.45,bend=0){
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,-1.65,0),
      new THREE.Vector3(bend*.25,-1.05,.015),
      new THREE.Vector3(bend*.7,-.25,.02),
      new THREE.Vector3(0,headY,0)
    ]);
    const stem=new THREE.Mesh(new THREE.TubeGeometry(curve,28,.027,8,false),stemMat);
    stem.castShadow=true;group.add(stem);
    [-.88,-.35].forEach((y,i)=>{
      const leaf=makePetal(leafMat,.72,.34,.12,.13,.4);
      leaf.position.set(i?-.02:.015,y,.015);
      leaf.rotation.z=i?-.92:1.0;
      leaf.rotation.x=-.16;
      leaf.scale.set(1,1,.8);
      group.add(leaf);
      const vein=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(leaf.position.x, y, .05),
        new THREE.Vector3(leaf.position.x+(i?-.17:.17),y+.27,.085),
        new THREE.Vector3(leaf.position.x+(i?-.29:.29),y+.62,.04)
      ]),12,.006,5,false),new THREE.MeshStandardMaterial({color:0x9eae76,roughness:.7}));
      group.add(vein);
    });
  }
  function buildBloom(type){
    const group=new THREE.Group(),p=palettes[type]||palettes.rose;
    const materials=[
      new THREE.MeshPhysicalMaterial({color:p.mid,roughness:.3,metalness:.015,clearcoat:.7,clearcoatRoughness:.22,side:THREE.DoubleSide}),
      new THREE.MeshPhysicalMaterial({color:p.light,roughness:.26,metalness:.01,clearcoat:.85,clearcoatRoughness:.2,side:THREE.DoubleSide}),
      new THREE.MeshPhysicalMaterial({color:p.deep,roughness:.36,clearcoat:.55,side:THREE.DoubleSide})
    ];
    if(type==='rose'){
      const rings=[{n:9,r:.12,y:0,len:.82,w:.58,mat:0},{n:8,r:.055,y:.035,len:.65,w:.49,mat:1},{n:6,r:.015,y:.075,len:.48,w:.37,mat:0},{n:4,r:0,y:.11,len:.32,w:.27,mat:1}];
      rings.forEach((ring,ri)=>{for(let i=0;i<ring.n;i++){
        const angle=(i/ring.n)*Math.PI*2+ri*.27;
        const petal=makePetal(materials[ring.mat],ring.len,ring.w,.19,.095,.34);
        petal.position.set(Math.cos(angle)*ring.r,ring.y,Math.sin(angle)*ring.r);
        petal.rotation.z=-angle+Math.PI/2;
        petal.rotation.x=.12*Math.cos(angle);
        petal.rotation.y=.18*Math.sin(angle);
        group.add(petal);
      }});
      const core=new THREE.Mesh(new THREE.SphereGeometry(.105,18,14),new THREE.MeshPhysicalMaterial({color:0xa64e65,roughness:.34,clearcoat:.7}));
      core.position.y=.12;group.add(core);
    } else if(type==='tulip'){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        const petal=makePetal(materials[i%3===1?1:0],1.02,.57,.27,.14,.17);
        petal.position.set(Math.sin(a)*.075,.02,Math.cos(a)*.075);
        petal.rotation.z=-a+Math.PI/2;
        petal.rotation.x=.14*Math.cos(a);
        petal.rotation.y=.2*Math.sin(a);
        group.add(petal);
      }
      const inner=makePetal(materials[1],.85,.4,.3,.16,.12);
      inner.position.y=.035;group.add(inner);
    } else {
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        const petal=makePetal(materials[i%2],1.23,.49,.2,.17,.7);
        petal.position.set(Math.sin(a)*.025,.015,Math.cos(a)*.025);
        petal.rotation.z=-a+Math.PI/2;
        petal.rotation.x=.2*Math.cos(a);
        petal.rotation.y=.22*Math.sin(a);
        group.add(petal);
        const stripe=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
          new THREE.Vector3(0,.03,.055),
          new THREE.Vector3(Math.sin(a)*.16,.38,Math.cos(a)*.16+.07),
          new THREE.Vector3(Math.sin(a)*.24,1.04,Math.cos(a)*.24+.025)
        ]),14,.006,5,false),new THREE.MeshStandardMaterial({color:0xfff8e7,roughness:.4}));
        group.add(stripe);
      }
      const pistil=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),gold);pistil.position.y=.13;group.add(pistil);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.12,0),new THREE.Vector3(Math.cos(a)*.13,.39,Math.sin(a)*.13),new THREE.Vector3(Math.cos(a)*.25,.68,Math.sin(a)*.25)]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.018,6,false),gold));
        const anther=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.12,4,8),new THREE.MeshPhysicalMaterial({color:0x9d5429,roughness:.62}));
        anther.position.set(Math.cos(a)*.25,.69,Math.sin(a)*.25);anther.rotation.z=-.22;group.add(anther);
      }
    }
    return group;
  }
  function makeFlower(type,full=true){
    const root=new THREE.Group();
    const bloom=buildBloom(type);bloom.position.y=full?.48:.03;
    root.add(bloom);
    if(full)addStem(root,.43,(Math.random()-.5)*.16);
    return root;
  }
  function makeScene(){
    const scene=new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfff3df,0x203b2b,2.0));
    const key=new THREE.DirectionalLight(0xffe8ca,3.1);key.position.set(-3,5,6);scene.add(key);
    const fill=new THREE.DirectionalLight(0xf1c7cb,1.25);fill.position.set(4,1,4);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xc4d9b5,2.0);rim.position.set(0,3,-4);scene.add(rim);
    return scene;
  }
  function addTarget(el,type,kind='single'){
    if(!el)return;
    el.dataset.threeFlower=type;
    const scene=makeScene(),root=new THREE.Group();scene.add(root);
    const camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,40);camera.position.set(0,0,8);camera.lookAt(0,0,0);
    if(kind==='single'){
      const flower=makeFlower(type,true);
      flower.scale.setScalar(el.classList.contains('hero-flower')?1.12:.7);
      flower.position.y=el.classList.contains('hero-flower')?-.05:-.12;
      root.add(flower);
    }
    targets.push({el,scene,camera,root,kind,type,hoverX:0,hoverY:0});
  }
  document.querySelectorAll('.hero-flower').forEach(el=>{
    const type=['rose','lily','tulip'].find(t=>el.classList.contains('flower-'+t))||'rose';
    addTarget(el,type);
  });
  document.querySelectorAll('[data-flower-art]').forEach(el=>addTarget(el,el.dataset.flowerArt));
  const bouquetSvg=document.querySelector('#bouquetArtwork');
  const bouquetStage=document.querySelector('#bouquet3d');
  if(bouquetSvg&&bouquetStage){
    bouquetStage.hidden=false;
    const scene=makeScene(),root=new THREE.Group();
    scene.add(root);
    const camera=new THREE.OrthographicCamera(-3.2,3.2,2.05,-2.05,.1,50);
    camera.position.set(0,0,9);camera.lookAt(0,-.1,0);
    const vasePoints=[
      new THREE.Vector2(.38,-1.72),new THREE.Vector2(.52,-1.58),
      new THREE.Vector2(.58,-.88),new THREE.Vector2(.72,-.68),
      new THREE.Vector2(.78,-.62),new THREE.Vector2(.72,-.56),
      new THREE.Vector2(.48,-.62),new THREE.Vector2(.12,-.62)
    ];
    const vaseGeo=new THREE.LatheGeometry(vasePoints,64);
    const vaseMat=new THREE.MeshPhysicalMaterial({color:0xc6d2c0,metalness:.08,roughness:.12,transmission:.78,thickness:.45,transparent:true,opacity:.72,clearcoat:1,side:THREE.DoubleSide});
    const vase=new THREE.Mesh(vaseGeo,vaseMat);vase.position.y=-.05;root.add(vase);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.73,.025,10,64),new THREE.MeshPhysicalMaterial({color:0xe5d4b5,metalness:.38,roughness:.22}));
    rim.position.y=-.67;rim.rotation.x=Math.PI/2;root.add(rim);
    const bowMat=new THREE.MeshPhysicalMaterial({color:0xc98791,roughness:.3,metalness:.12,clearcoat:.8});
    const bow1=new THREE.Mesh(new THREE.TorusGeometry(.18,.035,10,36,.0+Math.PI*1.8),bowMat);
    bow1.position.set(-.15,-1.12,.55);bow1.scale.set(1.25,.7,1);root.add(bow1);
    const bow2=bow1.clone();bow2.position.x=.15;bow2.rotation.z=Math.PI;root.add(bow2);
    const knot=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),gold);knot.position.set(0,-1.12,.6);root.add(knot);
    const bouquet={el:bouquetStage,scene,root,camera,kind:'bouquet',hoverX:0,hoverY:0};
    targets.push(bouquet);
    function setBouquet(flowers=[]){
      root.children.slice().forEach(child=>{if(child.userData.dynamic)root.remove(child);});
      const count=flowers.length;
      const xs=count===1?[0]:count===2?[-.48,.48]:count===3?[-.82,0,.82]:count===4?[-1.12,-.38,.38,1.12]:[-1.3,-.65,0,.65,1.3];
      flowers.forEach((type,i)=>{
        const f=makeFlower(type,true);
        f.userData.dynamic=true;
        const x=xs[i]||0;
        f.scale.setScalar(count>=4?.68:count===3?.75:.82);
        f.position.set(x,-.03+(i%2)*.06,((i%3)-1)*.13);
        f.rotation.z=(i-(count-1)/2)*-.10;
        root.add(f);
      });
      bouquetStage.classList.toggle('has-blooms',count>0);
    }
    window.addEventListener('namya:bouquet-change',e=>setBouquet(e.detail?.flowers||[]));
    setBouquet([...document.querySelectorAll('.flower-option[aria-pressed="true"]')].flatMap(btn=>Array(Number((btn.querySelector('.option-action')?.textContent.match(/\d+/)||[])[0]||1)).fill(btn.dataset.flower)));
    bouquetStage.hidden=false;
    document.body.classList.add('three-flowers-ready');
  }

  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.2));
  renderer.setSize(innerWidth,innerHeight);
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  Object.assign(renderer.domElement.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'6'});
  renderer.domElement.setAttribute('aria-hidden','true');
  document.body.appendChild(renderer.domElement);
  targets.forEach(t=>{
    t.el.classList.add('three-flower-target');
    t.el.addEventListener('pointermove',event=>{
      const rect=t.el.getBoundingClientRect();
      t.hoverY=((event.clientX-rect.left)/Math.max(1,rect.width)-.5)*.34;
      t.hoverX=((event.clientY-rect.top)/Math.max(1,rect.height)-.5)*-.22;
    },{passive:true});
    t.el.addEventListener('pointerleave',()=>{t.hoverX=0;t.hoverY=0;},{passive:true});
  });
  if(bouquetSvg)bouquetSvg.classList.add('three-fallback-art');
  renderer.autoClear=false;
  let frame=0;
  function draw(){
    frame=requestAnimationFrame(draw);
    renderer.clear(true,true,true);
    renderer.setScissorTest(true);
    const dpr=renderer.getPixelRatio();
    targets.forEach(t=>{
      const r=t.el.getBoundingClientRect();
      if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
      const x=Math.max(0,r.left),right=Math.min(innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
      const width=right-x,height=bottom-top;
      if(width<2||height<2)return;
      const vx=x,vy=innerHeight-bottom,vw=width,vh=height;
      renderer.setViewport(vx,vy,vw,vh);renderer.setScissor(vx,vy,vw,vh);
      renderer.clear(true,true,true);
      if(t.kind==='bouquet'){
        t.camera.left=-2.05*(width/height);t.camera.right=2.05*(width/height);
        t.camera.top=2.05;t.camera.bottom=-2.05;t.camera.updateProjectionMatrix();
      } else {
        const span=t.el.classList.contains('hero-flower')?2.8:2.55;
        t.camera.left=-span*(width/height)/2;t.camera.right=span*(width/height)/2;
        t.camera.top=span/2;t.camera.bottom=-span/2;t.camera.updateProjectionMatrix();
      }
      if(!reduced&&t.kind==='single')t.root.rotation.y=Math.sin(performance.now()*.00055)*.035;
      t.root.rotation.x+=(t.hoverX-t.root.rotation.x)*.08;
      if(t.kind==='single')t.root.rotation.y+=((t.hoverY+(reduced?0:Math.sin(performance.now()*.00055)*.035))-t.root.rotation.y)*.08;
      else t.root.rotation.y+=(t.hoverY-t.root.rotation.y)*.08;
      renderer.render(t.scene,t.camera);
    });
    renderer.setScissorTest(false);
  }
  draw();
  addEventListener('resize',()=>renderer.setSize(innerWidth,innerHeight));
  addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer.dispose();});
  if(bouquetStage)document.body.classList.add('three-flowers-ready');
})();

