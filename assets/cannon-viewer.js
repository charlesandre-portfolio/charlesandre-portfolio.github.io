(() => {
  if(!window.THREE||!window.MOC_CANNON_MODEL||!window.PORTFOLIO_GAME_OBJECTS)return;
  const T=window.THREE,reduce=matchMedia('(prefers-reduced-motion: reduce)'),assets=window.PORTFOLIO_GAME_OBJECTS;
  const geometryCache=new Map();
  function geometry(data){if(geometryCache.has(data))return geometryCache.get(data);const result=new T.BufferGeometry();for(const [name,size]of [['position',3],['normal',3],['uv',2]]){let values=data[name];if(typeof values==='string'){const bytes=Uint8Array.from(atob(values.slice(4)),character=>character.charCodeAt(0));values=new Float32Array(bytes.buffer)}result.setAttribute(name,new T.Float32BufferAttribute(values,size))}if(data.index){const bytes=Uint8Array.from(atob(data.index),character=>character.charCodeAt(0));result.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer),1))}geometryCache.set(data,result);return result}
  function start(host,kind){
    const canvas=host.querySelector('canvas');let renderer;
    try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})}catch{return}
    renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(kind==='hole'?32:32,1,.1,80);camera.position.set(kind==='block'?2:6,kind==='hole'?7:4.2,9);camera.lookAt(0,0,0);
    const studio=new T.Scene();studio.background=new T.Color(kind==='block'?0x777777:0x30343a);
    function panel(x,y,z,w,h,color){const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.lookAt(0,0,0);studio.add(mesh)}
    panel(0,6,0,7,5,0xffffff);panel(-5,2,2,3,7,0xbde4ff);panel(4,2,-3,2,6,0xffffff);
    const pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.04);scene.environment=environment.texture;pmrem.dispose();
    scene.add(new T.HemisphereLight(0xe5f2ff,0x26301f,.8));const key=new T.DirectionalLight(0xffffff,2.4);key.position.set(4,7,6);scene.add(key);const rim=new T.DirectionalLight(0x8bcaff,1.1);rim.position.set(-5,2,-4);scene.add(rim);
    const manager=new T.LoadingManager(),loader=new T.TextureLoader(manager);let failed=false,ready=false;
    function texture(url,color=false){const map=loader.load(url);if(color)map.colorSpace=T.SRGBColorSpace;return map}
    function make(name,tint){const data=assets[name],group=new T.Group();const map=data.texture?texture(data.texture,true):null;for(const part of data.meshes){const skin=/body|eyelid/.test(part.name);const material=new T.MeshPhysicalMaterial({color:skin&&tint?tint:part.color,map,metalness:name==='taxi'?.25:.05,roughness:.27,clearcoat:.65,clearcoatRoughness:.14,envMapIntensity:1.15,side:name==='hole'?T.DoubleSide:T.FrontSide});const mesh=new T.Mesh(geometry(part),material);mesh.rotation.x=-Math.PI/2;group.add(mesh)}return group}
    const actors=[];
    function place(object,x,y,z,scale,speed,phase){object.position.set(x,y,z);object.scale.setScalar(scale);scene.add(object);actors.push({object,y,speed,phase,angle:phase});return object}
    if(kind==='mob'){
      const source=window.MOC_CANNON_MODEL;
      const material=new T.MeshPhysicalMaterial({map:texture(source.textures.diffuse,true),normalMap:texture(source.textures.normal),normalScale:new T.Vector2(.45,.45),metalnessMap:texture(source.textures.metal),metalness:.8,roughness:.28,clearcoat:.6,clearcoatRoughness:.16,envMapIntensity:1.35});
      const cannon=new T.Group();for(const part of source.meshes){const mesh=new T.Mesh(geometry(part),material);mesh.rotation.x=-Math.PI/2;cannon.add(mesh)}
      place(cannon,.15,-.35,.8,.82,.13,0);
      place(make('normie'),-1.6,.65,-1.3,.44,-.07,-.6);
      place(make('normie'),1.8,.1,-1.8,.34,.06,.65);
    }else if(kind==='block'){
      place(make('blockie','#f3c920'),0,-.2,.7,1,.12,0);
      place(make('blockie','#1ea5e8'),-1.7,.6,-1.5,.48,-.06,-.6);
      place(make('blockie','#ed579e'),1.8,-.25,-1.6,.4,.07,.8);
    }else{
      const hole=place(make('hole'),0,-.9,0,1.15,.06,0);
      hole.children.forEach(mesh=>{mesh.material.color.set('#324e39');mesh.material.roughness=.21;mesh.material.metalness=.45;const edge=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,40),new T.LineBasicMaterial({color:0xb6ed74}));mesh.add(edge)});
      const taxi=place(make('taxi'),0,.6,.1,1,.11,.4);taxi.rotation.z=-.22;
    }
    let visible=false,frame=0,last=0,elapsed=0;
    const render=()=>renderer.render(scene,camera);
    manager.onError=()=>{failed=true;host.classList.remove('is-ready')};
    function complete(){if(failed)return;ready=true;host.classList.add('is-ready');render();resume()}
    manager.onLoad=complete;
    function resize(){const rect=host.getBoundingClientRect();renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();render()}
    new ResizeObserver(resize).observe(host);
    function tick(time){frame=0;if(!visible||document.hidden||!ready||failed)return;const dt=Math.min((time-(last||time))/1000,.05);last=time;if(!reduce.matches)elapsed+=dt;for(const actor of actors){actor.object.rotation.y=actor.angle+elapsed*actor.speed;actor.object.position.y=actor.y+(reduce.matches?0:Math.sin(elapsed*.8+actor.phase)*.08)}render();if(!reduce.matches)frame=requestAnimationFrame(tick)}
    function resume(){if(!frame&&visible&&!document.hidden&&ready)frame=requestAnimationFrame(tick)}
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)resume();else{cancelAnimationFrame(frame);frame=0}},{rootMargin:'60px'}).observe(host);
    document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else resume()});reduce.addEventListener('change',()=>{cancelAnimationFrame(frame);frame=0;resume()});
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(frame);frame=0;host.classList.remove('is-ready')});canvas.addEventListener('webglcontextrestored',()=>{if(!failed){host.classList.add('is-ready');render();resume()}});
    resize();if(kind==='block')complete();
  }
  document.querySelectorAll('[data-game-object]').forEach(host=>start(host,host.dataset.gameObject));
})();
