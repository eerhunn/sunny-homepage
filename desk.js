(()=>{
const desk=document.querySelector('.table');
const canvas=desk.querySelector('.experiment canvas');
const context=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const {train,forward}=window.XorLab;
const history=train();
const w=124,h=78;
const buffer=document.createElement('canvas');
buffer.width=w;buffer.height=h;
const paint=buffer.getContext('2d'),pixels=paint.createImageData(w,h);
function draw(index){
 const p=history[index].p;
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
   const v=forward(p,(k/w-.23)/.56,(j/h-.19)/.6).probability;
   pixels.data[i]=37+182*v;
   pixels.data[i+1]=67+103*v;
   pixels.data[i+2]=65+43*v;
   pixels.data[i+3]=255;
 }
 paint.putImageData(pixels,0,0);
 context.drawImage(buffer,0,0,canvas.width,canvas.height);
}
let frame;
function highlight(name){
 cancelAnimationFrame(frame);
 desk.dataset.active=name;
 if(name!=='lab') return;
 const start=performance.now();
 let prev=-1;
 function tick(now){
  const elapsed=Math.max(0,(now-start-140)/2600);
  const step=reduce.matches?300:Math.min(300,Math.floor(300*elapsed*elapsed));
  if(step!==prev){draw(step);prev=step}
  if(step<300) frame=requestAnimationFrame(tick)
 }
 tick(start)
}
for(const [key,selector] of [['art','.art-link,.plate-hit'],['lab','.lab-link,.lab-hit']]){
 for(const link of desk.querySelectorAll(selector)){
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlight(key)});
  link.addEventListener('pointerleave',()=>highlight(''));
  link.addEventListener('focus',()=>highlight(key));
  link.addEventListener('blur',()=>highlight(''));
 }
}
window.addEventListener('pageshow',()=>highlight(''));
})();

// Map the live prediction surface onto the four photographed corners.
(()=>{
 const table=document.querySelector('.table'), surface=table.querySelector('.experiment');
 function align(){
  const w=table.clientWidth,h=table.clientHeight;
  const tall=getComputedStyle(table).getPropertyValue('--desk').includes('tall');
  const [iw,ih,points]=tall
   ?[941,1672,[[361,878],[839,871],[861,1176],[370,1184]]]
   :[1586,992,[[816,533],[1368,491],[1425,841],[846,881]]];
  const [[x,y],[a,b],[c,d],[e,f]]=points.map(([u,v])=>[u*w/iw,v*h/ih]);
  const dx=a-c,dy=b-d,ux=e-c,uy=f-d,det=dx*uy-ux*dy;
  const p=((x-a+c-e)*uy-(y-b+d-f)*ux)/det;
  const q=((y-b+d-f)*dx-(x-a+c-e)*dy)/det;
  surface.style.width='600px'; surface.style.height='360px';
  surface.style.transform='matrix3d('+[(a-x+p*a)/600,(b-y+p*b)/600,0,p/600,
   (e-x+q*e)/360,(f-y+q*f)/360,0,q/360,0,0,1,0,x,y,0,1].join(',')+')';
 }
 new ResizeObserver(align).observe(table); align();
})();
