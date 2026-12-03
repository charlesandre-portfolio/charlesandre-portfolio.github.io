(function(){
  const extras={
    'mob-pipe':{game:'mob-control',title:'Mob Control / Through the portal'},
    'mob-winch':{game:'mob-control',title:'Mob Control / Mechanical worlds'},
    'mob-barrels':{game:'mob-control',title:'Mob Control / Chain reaction'},
    'mob-cartoon':{game:'mob-control',title:'Mob Control / A different dimension'},
    'block-forest':{game:'block-jam',title:'Block Jam 3D / Forest tower'},
    'block-boss':{game:'block-jam',title:'Block Jam 3D / Dragon rescue'},
    'block-disco':{game:'block-jam',title:'Block Jam 3D / Neon circuit'},
    'hole-bizarre':{game:'hole',title:'Hole.io / Impossible scale'},
    'hole-master':{game:'hole',title:'Hole.io / A new perspective'},
    'hole-hook':{game:'hole',title:'Hole.io / The first second'},
    'hole-growth':{game:'hole',title:'Hole.io / A world to devour'}
  };
  for(const [key,film]of Object.entries(extras)){
    films[key]={title:film.title,credit:''};order.push(key);
    const figure=document.createElement('figure');
    const button=document.createElement('button');button.className='film';button.dataset.film=key;button.setAttribute('aria-label','Watch '+film.title);
    const img=document.createElement('img');img.src='assets/'+key+'.jpg';img.alt=film.title;img.loading='lazy';img.width=720;img.height=1280;
    const video=document.createElement('video');video.dataset.preview='assets/'+key+'.mp4';video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-hidden','true');
    const play=document.createElement('span');play.className='film-play';play.innerHTML='<img class="icon" src="assets/icons/play.svg" alt="">';
    button.append(img,video,play);figure.append(button);document.querySelector('#'+film.game+' .gallery, #'+film.game+' .duo-gallery').append(figure);
    button.addEventListener('pointerenter',()=>{if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#player').open)return;if(!video.src)video.src=video.dataset.preview;video.play().then(()=>button.classList.add('is-playing')).catch(()=>{})});
    button.addEventListener('pointerleave',()=>{video.pause();button.classList.remove('is-playing')});
  }
  document.querySelector('[data-film="block-colour"]')?.closest('figure').remove();
  order.splice(0,order.length,...Array.from(document.querySelectorAll('.film'),button=>button.dataset.film));
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-in');observer.unobserve(entry.target)}},{threshold:.08});
  document.querySelectorAll('.gallery>figure,.duo-gallery>figure').forEach(figure=>observer.observe(figure));
  const stories=[...document.querySelectorAll('.trailer-story')];
  if(stories.length){const heading=document.createElement('h3');heading.className='gallery-title';heading.textContent='Cinematic films';const gallery=document.createElement('div');gallery.className='cinematic-gallery';gallery.setAttribute('aria-label','Mob Control cinematic films');stories[0].before(heading,gallery);stories.forEach(story=>gallery.append(story));}
  document.querySelectorAll('.gallery,.duo-gallery').forEach(gallery=>{const heading=document.createElement('h3');heading.className='gallery-title';heading.textContent="Top ads I've worked on";gallery.before(heading)});
  const roles={
    'block-jam':'I help grow Block Jam through creative strategy and hands-on ad production: turning its characters and puzzle mechanics into new hooks, polished motion design and 3D gameplay captures. I use creative test results to guide the next production and iteration.',
    'hole':'I contribute to Hole.io\'s growth by turning its simple eat-and-grow mechanic into visually striking campaigns. My work combines creative direction, marketing motion design, 3D gameplay recording and asset generation, with new ideas refined through UA testing.'
  };
  for(const [id,text]of Object.entries(roles)){const copy=document.querySelector('#'+id+' .duo-copy');const layout=document.createElement('div');layout.className='game-object-layout';const role=document.createElement('p');role.className='game-role';role.textContent=text;const stage=document.createElement('div');stage.className='cannon-viewport';stage.dataset.gameObject=id==='block-jam'?'block':'hole';stage.setAttribute('aria-hidden','true');stage.innerHTML='<canvas></canvas><img class="cannon-fallback" src="assets/'+stage.dataset.gameObject+'-object-fallback.png" alt="" loading="lazy">';layout.append(role,stage);copy.append(layout)}
  document.querySelectorAll('.gallery,.duo-gallery,.cinematic-gallery').forEach((gallery,index)=>{
    gallery.classList.add('film-carousel');gallery.id='film-carousel-'+index;
    gallery.querySelectorAll('.film').forEach(old=>{
      const button=old.cloneNode(true);button.querySelector('video')?.remove();old.replaceWith(button);
    });
    const controls=document.createElement('div');controls.className='carousel-controls';
    const count=document.createElement('span');count.className='carousel-count';count.setAttribute('aria-live','polite');
    const buttons=[-1,1].map(direction=>{const button=document.createElement('button');button.className='icon-button';button.type='button';button.title=direction<0?'Previous creatives':'Next creatives';button.setAttribute('aria-label',button.title);button.setAttribute('aria-controls',gallery.id);const icon=document.createElement('img');icon.src='assets/icons/chevron-'+(direction<0?'left':'right')+'.svg';icon.alt='';icon.className='icon';button.append(icon);button.onclick=()=>gallery.scrollBy({left:direction*(gallery.firstElementChild.getBoundingClientRect().width+18),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return button});
    const refresh=()=>{const width=gallery.firstElementChild.getBoundingClientRect().width+18;count.textContent=(Math.round(gallery.scrollLeft/width)+1)+' / '+gallery.children.length;buttons[0].disabled=gallery.scrollLeft<2;buttons[1].disabled=gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-2};
    controls.append(count,...buttons);gallery.after(controls);gallery.addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);refresh();
  });
  document.documentElement.classList.add('gallery-ready');
  const cannon=document.getElementById('cannon-turntable');
  const stage=document.querySelector('.cannon-showcase');
  if(cannon&&stage){
    let queued=false;
    const update=()=>{queued=false;if(!Number.isFinite(cannon.duration))return;const rect=stage.getBoundingClientRect();const distance=stage.offsetHeight-document.querySelector('.cannon-stage').offsetHeight;const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,distance)));cannon.currentTime=matchMedia('(prefers-reduced-motion: reduce)').matches?0:progress*Math.max(0,cannon.duration-.05)};
    addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});
    cannon.addEventListener('loadedmetadata',update);update();
  }
})();
