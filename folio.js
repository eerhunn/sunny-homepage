(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function appear(el){
 if(!reduce.matches)el.animate([{transform:'translateY(5px)',opacity:.2},{transform:'translateY(0)',opacity:1}],{duration:360,easing:'ease-out'});
}
const head=$('header'),sections=all('nav > a').map(a=>$(a.hash));
function progress(){
 head.classList.toggle('past',scrollY>55);
 let index=sections.findLastIndex(s=>s.getBoundingClientRect().top<=110);
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)index=2;
 all('nav > a').forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',progress,{passive:true});progress();
const index=$('#index'), link=$('#course');
function menu(open){
 index.hidden=!open;link.setAttribute('aria-expanded',open);
 if(open)appear(index)
}
link.onclick=e=>{e.preventDefault();menu(index.hidden)};
document.addEventListener('click',e=>{if(!link.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!index.hidden){menu(false);link.focus()}});
document.addEventListener('focusin',e=>{if(!index.contains(e.target)&&e.target!==link)menu(false)});
$('#mode').onclick=()=>{
 const dark=document.documentElement.classList.toggle('dark');
 $('#mode').setAttribute('aria-pressed',dark);
 $('#mode').title=dark?'回到白日':'切换夜间阅读';
};
const words=['两首初稿里，你想留下哪一句？','我读到的是人散了，雨还没有走。一个「余」字，给等待留了位置。','我喜欢「爬行」的慢。雨滴走过一块玻璃，时间忽然有了长度。'];
const verses=all('.verses button');
verses.forEach((btn,i)=>btn.onclick=()=>{
 const selected=btn.getAttribute('aria-pressed')!=='true';
 verses.forEach(b=>{const active=b===btn&&selected;b.setAttribute('aria-pressed',active);b.querySelector('span').textContent=active?'✓':'＋'});
 $('#preference').textContent=words[selected?i+1:0];appear($('#preference'));
});
const plates=[
 ['dusk.jpg','一念三境的青绿山水',$('#caption').textContent],
 ['rain.jpg','雨夜的三折诗笺','同一场雨，换成中文、日文和英文，哪些细节留了下来？'],
 ['compare.jpg','逐行修订对照','指定一行试改，其余诗行逐字核对。这里用模拟修订演示。']
];
const tabs=all('.tabs button'),plate=$('#plate img'),dialog=$('#zoom');
tabs.forEach((btn,i)=>btn.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===btn));
 const [file,alt,caption]=plates[i];
 plate.src='assets/'+file;plate.alt=alt;$('#caption').textContent=caption;
 appear(plate);appear($('#caption'));
});
$('#plate').onclick=()=>{const img=$('#zoom img');img.src=plate.src;img.alt=plate.alt;dialog.showModal()};
dialog.onclick=e=>{if(e.target.tagName!=='IMG')dialog.close()};
all('.margins details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)appear(d.querySelector('p'))}));
$('#period').onclick=()=>{
 const note=$('#afterword');note.hidden=!note.hidden;
 $('#period').setAttribute('aria-expanded',!note.hidden);
 $('#period span').textContent=note.hidden?'＋':'−';
 if(!note.hidden)appear(note);
};
// The same two-hidden-unit MLP and four examples as the course page.
const {train,samples,forward}=window.XorLab;
const curve=train(), graph=$('.graph'),field=$('#field'),ctx=field.getContext('2d');
const pins=$('.pins'),line=$('#ruler'),count=$('#count'),run=$('#run'),reset=$('#reset'),task=$('#task');
const points=samples.map(([x,y,t])=>[.22+x*.56,.2+y*.60,t]);
for(const [x,y,t] of points){
 const dot=document.createElement('i');dot.className=t?'warm':'';
 dot.style.left=x*100+'%';dot.style.top=y*100+'%';pins.append(dot)
}
const buffer=document.createElement('canvas');buffer.width=156;buffer.height=104;
const b=buffer.getContext('2d'),texture=b.createImageData(156,104);
let theta=-.28,cx=.50,cy=.46,mode='line',step=0,frame=0,pointer,grab;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
function paint(){
 const isLine=mode==='line',a=Math.cos(theta),d=Math.sin(theta),params=curve[step].p;
 const side=(x,y)=>a*(y-cy)-d*(x-cx)*1.5;
 let correct=0;
 for(const [x,y,t] of points){
 const guess=isLine?side(x,y)>0:forward(params,(x-.22)/.56,(y-.2)/.6).probability>.5;
 correct+=Number(Number(guess)===t);
 }
 const flip=isLine&&correct<2;
 if(flip)correct=4-correct;
 count.textContent=(isLine?'分对 ':('第 '+step+' 轮　分对 '))+correct+' / 4';
 for(let j=0,n=0;j<104;j++)for(let i=0;i<156;i++){
 const x=i/156,y=j/104;
 const value=isLine?((side(x,y)>0)!==flip?.88:.06):forward(params,(x-.22)/.56,(y-.2)/.6).probability;
 const light=1-Math.abs(2*value-1);
 texture.data[n++]=40+156*value+21*light;
 texture.data[n++]=65+90*value+28*light;
 texture.data[n++]=64+33*value+18*light;
 texture.data[n++]=255;
 }
 b.putImageData(texture,0,0);ctx.drawImage(buffer,0,0,520,350);
 ctx.strokeStyle='#f2eee420';ctx.lineWidth=.7;ctx.beginPath();
 for(let i=0;i<=24;i++){ctx.moveTo(i*22,0);ctx.lineTo(i*22,350);ctx.moveTo(0,i*22);ctx.lineTo(520,i*22)}ctx.stroke();
 const bar=line.firstElementChild;
 bar.style.left=cx*100+'%';bar.style.top=cy*100+'%';bar.style.transform='translateX(-50%) rotate('+theta+'rad)';
}
function position(e){
 const r=graph.getBoundingClientRect();
 return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
}
function move(e){
 if(pointer!==e.pointerId)return;
 const [x,y]=position(e);
 if(grab){cx=clamp(x,.05,.95);cy=clamp(y,.05,.95)}
 else theta=Math.atan2(y-cy,(x-cx)*1.5);
 paint()
}
line.onpointerdown=e=>{
 if(pointer!=null)return;
 pointer=e.pointerId;line.setPointerCapture(pointer);
 const [x,y]=position(e);
 grab=Math.hypot(x-cx,y-cy)<.13;
 move(e)
};
line.onpointermove=move;
line.onlostpointercapture=()=>{pointer=null};
line.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','a','d'].includes(e.key))return;
 e.preventDefault();
 cx=clamp(cx+(e.key==='ArrowRight'?.035:e.key==='ArrowLeft'?-.035:0),.05,.95);
 cy=clamp(cy+(e.key==='ArrowDown'?.035:e.key==='ArrowUp'?-.035:0),.05,.95);
 theta+=e.key==='a'?-.08:e.key==='d'?.08:0;paint();
};
const explain=$('#explain'),pin=$('#prediction'),message=$('#explain span');
let probeX=.5,probeY=.5;
function predict(x,y){
 if(mode!=='done')return;
 const sample=points.find(([a,b])=>Math.hypot((a-x)*graph.clientWidth,(b-y)*graph.clientHeight)<=Math.min(12,graph.clientHeight*.026));
 if(sample)[x,y]=sample;
 probeX=Math.round((clamp(x,.02,.98)-.22)/.56*100)/100;
 probeY=Math.round((clamp(y,.03,.97)-.2)/.6*100)/100;
 const prob=forward(curve[step].p,probeX,probeY).probability;
 pin.className='on';
 pin.style.left=(22+probeX*56)+'%';pin.style.top=(20+probeY*60)+'%';
 message.textContent='输入 ('+probeX.toFixed(2)+'，'+probeY.toFixed(2)+')，模型给出 1 的概率为 '+(prob*100).toFixed(1)+'%。'+
  (samples.some(([a,b])=>a===probeX&&b===probeY)?'这是参与训练的样本。':'这个位置没有训练标签，颜色来自模型的推断。');
}
field.onclick=e=>predict(...position(e));
field.onkeydown=e=>{
 const direction=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],Enter:[0,0]})[e.key];
 if(!direction||mode!=='done')return;
 e.preventDefault();
 predict(.22+.56*(probeX+.05*direction[0]),.2+.6*(probeY+.05*direction[1]));
};
function clearNext(){
 field.removeAttribute('tabindex');field.classList.remove('listen');
 field.setAttribute('aria-label','异或分类图，两个同色点分别位于对角线上');
 explain.hidden=true;pin.className='';
}
function finish(){
 mode='done';run.textContent='再训练一次';task.textContent='点四个点之间，看模型怎么判断';
 field.tabIndex=0;field.classList.add('listen');field.setAttribute('aria-label','用方向键查看训练区域内各点的预测，回车查看当前位置');
 probeX=probeY=.5;
 explain.hidden=false;
 message.textContent='训练只给了四个答案。中间的颜色，又是谁规定的？';
}
function play(){
 clearNext();
 mode='play';line.hidden=true;reset.hidden=false;run.textContent='暂停';task.textContent='观察分类边界如何弯曲';
 const start=performance.now()-step*23;
 function draw(now){
 const next=reduce.matches?300:clamp(Math.floor((now-start)/23),step,300);
 if(next!==step){step=next;paint()}
 if(step<300)frame=requestAnimationFrame(draw);
 else finish()
 }
 draw(performance.now())
}
run.onclick=()=>{
 if(mode==='play'){cancelAnimationFrame(frame);mode='pause';run.textContent='继续';task.textContent='训练已暂停';return}
 if(mode==='done')step=0;
 play()
};
reset.onclick=()=>{
 clearNext();cancelAnimationFrame(frame);mode='line';step=0;theta=-.28;cx=.50;cy=.46;
 line.hidden=false;reset.hidden=true;run.textContent='让神经网络试试';task.textContent='拖动中心平移，拖动两侧旋转';paint()
};
paint();
})();


