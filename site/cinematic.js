'use strict';
(() => {
 const root=document.documentElement, hero=document.querySelector('.hero');
 const themeButton=document.querySelector('.theme-toggle'), themeLabel=themeButton.querySelector('.theme-label');
 const mode=matchMedia('(prefers-reduced-motion: reduce)');
 const motionButton=document.querySelector('.motion-toggle'), motionLabel=motionButton.querySelector('.motion-label');
 const canvas=document.querySelector('.motion-field'), ctx=canvas.getContext('2d',{alpha:true});
 const strip=document.querySelector('.signal-strip'), track=strip.querySelector('.signal-track');
 const progress=document.createElement('div');
 progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 let paused=false,inView=true,frame=0,lastFrame=0,scrollQueued=false,elapsed=0,w=1,h=1,dpr=1;
 let pointer={x:0,y:0,active:false}, smooth={x:0,y:0};
 const C={dark:['#cde96d','#a6c9ff','#73e0cf','#f0f7dd'],light:['#2373bf','#4a76ba','#3a9c8b','#739b35']};
 let palette=C[root.dataset.theme]||C.dark;
 const meta=document.querySelector('meta[name="theme-color"]');
 function updateTheme(){
   const dark=root.dataset.theme!=='light';
   themeButton.setAttribute('aria-pressed',String(dark));
   themeButton.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
   themeLabel.textContent=dark?'Light':'Dark';
   meta?.setAttribute('content',dark?'#111410':'#f7f9f5');
   palette=C[dark?'dark':'light'];
   draw(elapsed);
 }
 themeButton.addEventListener('click',()=>{
   root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
   try{localStorage.setItem('mg-theme',root.dataset.theme)}catch{}
   updateTheme();
 });
 // A seeded procedural torus with individual fixed particle positions.
 // It does not fetch data, fingerprint clients, or use external libraries.
 const seeded = (()=>{let n=92813;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}})();
 const tau=Math.PI*2;
 const dots=Array.from({length:2400},(_,i)=>({
   a:seeded()*tau,b:seeded()*tau,d:seeded(),s:.9+seeded()*2.7,
   phase:seeded()*tau,shade:i%4,band:i%3,opacity:.32+seeded()*.57
 }));
 function draw(t){
   if(!ctx)return;
   ctx.clearRect(0,0,w,h);
   const dark=root.dataset.theme==='dark';
   const isMobile=w<750;
   const cx=w*.5+smooth.x*.09,cy=h*.48+smooth.y*.08;
   const radiusX=isMobile?w*.59:w*.50;
   const radiusY=isMobile?h*.44:h*.46;
   const count=isMobile?1050:2400;
   // Two airy ellipses drift in and out of phase. Short dashes and dots
   // suggest a moving stream of packets rather than a stock star field.
   const yaw=t*.25+smooth.x/w*.34, pitch=.52+Math.sin(t*.31)*.27+smooth.y/h*.27;
   const cp=Math.cos(pitch),sp=Math.sin(pitch),ca=Math.cos(yaw),sa=Math.sin(yaw);
   for(let i=0;i<count;i++){
     const p=dots[i],a=p.a+t*(p.band===1?-.05:.065);
     const b=p.b+t*.12;
     const ring=(.74+.22*Math.cos(b))*(.92+p.d*.18);
     let x=Math.cos(a)*ring,y=Math.sin(a)*ring,z=Math.sin(b)*.35;
     const xr=x*ca-z*sa,zr=x*sa+z*ca;
     const yr=y*cp-zr*sp,depth=y*sp+zr*cp;
     const wiggle=.023*Math.sin(p.phase+t*.7+p.a*3);
     const scale=1/(1.22-depth*.25);
     let sx=cx+(xr+wiggle)*radiusX*scale,sy=cy+(yr+wiggle)*radiusY*scale;
     if(pointer.active&&!mode.matches&&!paused){
       const mx=sx-pointer.x,my=sy-pointer.y,dist=Math.hypot(mx,my),range=isMobile?80:130;
       if(dist<range&&dist>.1){
         const kick=(1-dist/range)**2*(isMobile?16:48);
         sx+=mx/dist*kick;sy+=my/dist*kick;
       }
     }
     const alpha=(dark?.86:.78)*p.opacity*(.67+.32*Math.sin(p.phase+t*.7)*.5+.18*(depth+.8));
     ctx.globalAlpha=Math.min(1,Math.max(.13,alpha));
     ctx.fillStyle=palette[p.shade];
     const size=p.s*(.76+depth*.32);
     ctx.fillRect(sx,sy,Math.max(.65,size*(p.band===1?1.8:1)),Math.max(.65,size));
   }
   // Sparse outer stars create a wider cinematic atmosphere.
   for(let i=0;i<(isMobile?60:180);i++){
     const p=dots[i],x=(Math.sin(p.a*23.2)+1)*w*.5,y=(Math.cos(p.b*19.8)+1)*h*.5;
     ctx.fillStyle=palette[i%4];ctx.globalAlpha=(dark?.29:.21)*(.55+.45*Math.sin(t*.8+p.phase)**2);
     ctx.fillRect(x+Math.sin(t*.16+p.phase)*7,y+Math.cos(t*.22+p.phase)*7,1.2,1.2);
   }
   ctx.globalAlpha=1;
 }
 function resize(){
   const rect=hero.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);
   dpr=Math.min(1.75,devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ctx?.setTransform(dpr,0,0,dpr,0,0);
   draw(elapsed);
 }
 function shouldRun(){return !!ctx&&!paused&&!mode.matches&&inView&&!document.hidden}
 function tick(now){
   frame=0;if(!shouldRun())return;
   if(!lastFrame)lastFrame=now;
   const delta=now-lastFrame;
   if(delta>=24){
     elapsed+=Math.min(.07,delta/1000);lastFrame=now;
     smooth.x+=(pointer.active?pointer.x-w*.5-smooth.x:-smooth.x)*.06;
     smooth.y+=(pointer.active?pointer.y-h*.5-smooth.y:-smooth.y)*.06;
     draw(elapsed);
   }
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   if(shouldRun()){
     if(!frame){lastFrame=0;frame=requestAnimationFrame(tick)}
   }else{
     if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;
     draw(elapsed);
   }
 }
 function updateMotion(){
   const off=paused||mode.matches;
   root.classList.toggle('motion-paused',off);
   motionButton.setAttribute('aria-pressed',String(off));
   motionButton.setAttribute('aria-label',off?'Resume background animation':'Pause background animation');
   motionLabel.textContent=mode.matches?'Reduced motion':paused?'Play motion':'Pause motion';
   motionButton.querySelector('span:first-child').textContent=off?'▷':'Ⅱ';
   motionButton.disabled=mode.matches;
   sync();scrollUpdate();
 }
 motionButton.addEventListener('click',()=>{paused=!paused;updateMotion()});
 mode.addEventListener?.('change',updateMotion);
 hero.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   const r=hero.getBoundingClientRect();
   pointer={x:e.clientX-r.left,y:e.clientY-r.top,active:true};
 });
 hero.addEventListener('pointerleave',()=>{pointer.active=false});
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(hero);
 else addEventListener('resize',resize,{passive:true});
 if('IntersectionObserver'in window){
   const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()},{threshold:0});
   observer.observe(hero);
   const items=[...document.querySelectorAll('.system-copy,.system-stage .art,main>section[id]:not(.system-stage) h2,#work details,.experiment,.source-list a,.forks a,.writing-note,.highlights article,#contact .portrait')];
   const reveal=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target)}
   },{threshold:.04,rootMargin:'0px 0px -3% 0px'});
   items.forEach((node,i)=>{
     node.classList.add('cinematic-reveal');
     node.style.setProperty('--reveal-delay',((i%3)*45)+'ms');
     if(node.getBoundingClientRect().top<innerHeight)node.classList.add('is-visible');
     else reveal.observe(node);
   });
   root.classList.add('cinematic-ready');
 }
 function revealTarget(){
   const id=location.hash.slice(1);const target=id&&document.getElementById(id);
   if(target){target.classList.add('is-visible');target.querySelectorAll('.cinematic-reveal').forEach(n=>n.classList.add('is-visible'))}
 }
 addEventListener('hashchange',revealTarget);revealTarget();
 function scrollUpdate(){
   scrollQueued=false;
   const limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);
   progress.style.setProperty('--progress',String(Math.min(1,Math.max(0,scrollY/limit))));
   let offset=0;
   if(!mode.matches&&!paused){
     const rect=strip.getBoundingClientRect();
     const t=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));
     offset=-Math.min(420,Math.max(0,track.scrollWidth-innerWidth))*t;
   }
   track.style.setProperty('--signal-offset',offset+'px');
 }
 addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(scrollUpdate)}},{passive:true});
 addEventListener('resize',scrollUpdate,{passive:true});document.addEventListener('visibilitychange',sync);
 updateTheme();resize();updateMotion();
 console.info('motion field ready — no external animation libraries.');
})();
