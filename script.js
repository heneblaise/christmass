'use strict';

// TIMER SETTING — edit only the value between the quotes.
// Use local time in YYYY-MM-DDTHH:mm format. A past date unlocks Welcome.
// Example: const TIMER_DATE = '2026-12-01T00:00';
// Leave empty for the annual December 25 countdown.

//const TIMER_DATE = '2026-12-19';
const TIMER_DATE = '';
const customTarget = TIMER_DATE && Number.isFinite(Date.parse(TIMER_DATE))
 ? new Date(TIMER_DATE) : null;

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], el=id=>$('#'+id);
const icons={
 gift:'M3 10h18V6H3z M5 10v11h14V10 M12 6v15 M12 6C4 7 4 1 8 2Q11 2 12 6C20 7 20 1 16 2Q13 2 12 6',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 off:'M11 4L5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
 on:'M11 4L5 9H2v6h3l6 5z M15 8q4 4 0 8M18 5q7 7 0 14',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',menu:'M3 6h18M3 12h18M3 18h18',
 theme:'M12 22a10 10 0 1 1 10-10q0 4-5 3t-3 4q2 3-2 3M6 11h1M9 7h1M14 7h1M17 10h1',
 lights:'M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0c0 5-4 5-4 8zM10 21h4',
 snow:'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3',
 fire:'M12 2v5m0 10v5M2 12h5m10 0h5M4 4l5 5m6 6 5 5M4 20l5-5m6-6 5-5',
 music:'M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3h3M21 16a3 3 0 1 1-3-3h3',
 letter:'M2 5h20v14H2zM2 5l10 8L22 5',camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 4v4h4V4zM14 10v4h4v-4zM7 16v4h4v-4z'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
el('flake').innerHTML=Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="M0 0V-22M-4-18L0-14 4-18M-6-13L0-7 6-13M0-7L6-3.5"/>').join('');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rand=Math.random, tau=Math.PI*2;
let scene='gate',sound=false,ctx,mutedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const params=new URLSearchParams(location.hash.slice(1));
const field=(k,d='',n=40)=>(params.get(k)||d).trim().slice(0,n)||d;
const to=field('to'),from=field('from','HB Designs'),secret=params.get('hide')==='1';
function show(id){scene=id;all('main>section').forEach(s=>s.hidden=s.id!==id);$('footer').hidden=!['intro','gate'].includes(id)}
function tick(){
 if(scene!=='gate')return;
 const now=new Date(),target=customTarget || new Date(now.getFullYear(),11,25);
 const sec=!customTarget&&now.getMonth()===0&&now.getDate()===1?0:Math.max(0,Math.ceil((target-now)/1000));
 all('#timer b').forEach((b,i)=>b.textContent=String(Math.floor(sec/[86400,3600,60,1][i])%[Infinity,24,60,60][i]).padStart(2,'0'));
 el('welcome').hidden=!!sec;el('unlock').hidden=el('timer').hidden=!sec;
 $('#gate .line').textContent=sec?'Countdown to':'Merry';
}
if(customTarget) $('#unlock p').textContent='Your surprise unlocks on '+customTarget.toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
tick();setInterval(tick,250);document.addEventListener('visibilitychange',tick);
el('welcome').onclick=()=>{
 if(to){el('over').textContent='Hello,';el('title').textContent=to;el('title').style.fontSize='min(16vh,'+Math.min(18,130/Array.from(to).length)+'vw)';el('subtitle').textContent='Someone special has prepared a Christmas surprise just for you. Are you ready to discover it?';el('enter').textContent='Open Your Surprise'}
 show('intro');
};
el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('full').hidden=true}};
if(!document.fullscreenEnabled)el('full').hidden=true;
function soundLabel(){el('audio').innerHTML=icon(sound?'on':'off')+'<span>Sound '+(sound?'On':'Off')+'</span>';el('audio').setAttribute('aria-pressed',sound)}
soundLabel();
async function boot(){
 const messages=['Gathering Christmas magic…','Decorating the Christmas tree…','Wrapping your presents…','Preparing the snow…','Lighting up the stars…','Your surprise is ready!'];
 let count=0;
 await Promise.all([el('land').decode(),...['Script','Cinzel','Poppins','Playfair'].map(f=>document.fonts.load('20px '+f)),document.fonts.ready].map(async task=>{
 try{await task}catch{}const n=Math.round(++count/6*100);$('#loading p').textContent=messages[count-1];$('progress').value=n;$('small').textContent=n+'%';
 }));
 show('gate');await sleep(250);el('loading').style.opacity=0;await sleep(520);el('loading').remove()
}
boot();

// Sound is synthesized locally, starting only with user consent.
const tunes=['Winter bells','Silent night','Music box'];
let tune=tunes.includes(field('music'))?field('music'):tunes[0],beat=0,energy=0;
function bell(note=0,duration=1.3,gain=.08){
 if(!sound||!ctx)return;
 const t=ctx.currentTime;
 for(const harmonic of [1,2,3.01]){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=261.626*2**(note/12)*harmonic;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain/harmonic**2,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration/harmonic);
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+duration)
 }energy=1;
}
el('audio').onclick=async()=>{
 ctx??=new AudioContext();sound=!sound;soundLabel();
 if(sound){await ctx.resume();bell(12)}else await ctx.suspend()
};
setInterval(()=>{
 if(!sound||document.hidden)return;
 const song=[[4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null],[7,9,7,4,null,null,7,9,7,4,null,null,14,14,11,null,12,12,7,null],[0,7,12,16,14,7,4,7,-3,4,9,12,11,7,2,7]][tunes.indexOf(tune)];
 const n=song[beat++%song.length];if(n!==null)bell(n+12,2,.032);if(beat%4===1)bell((n||0)-12,3,.025)
},470);
const themes=['classic','winter','royal','romantic','neon','golden'];
const names=['Classic Christmas','Winter Wonderland','Royal Luxury','Romantic Christmas','Neon Christmas','Golden Christmas'];
const palettes=[
 ['#076142','#ffcf74','#c10e26','#ffd057'],['#abdbeb','#a5e7ff','#e8fbff','#9ccafa'],
 ['#034333','#ffe8b1','#ffbc36','#ffe384'],['#17564a','#ff999c','#ee1545','#ff96b4'],
 ['#102342','#1effff','#a83eff','#00eeff'],['#ba7b12','#ffd754','#ffbd32','#fff192']];
let theme=Math.max(0,themes.indexOf(field('theme'))),snow=clamp(parseInt(field('snow'))||0,0,5),fire=params.get('fire')!=='0';
if(!params.has('snow'))snow=theme===1?3:2;
const paper=/^#[a-f0-9]{6}$/i.test(field('color'))?field('color'):'#bc1023';
document.body.style.setProperty('--paper',paper);
const air=el('air').getContext('2d'),fx=el('fx').getContext('2d'),pine=el('pine');
let gl=pine.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true}),flat=gl?null:pine.getContext('2d');
let w,h,dpr,cx,cy,size,zoom=1,targetZoom=1,yaw=0,velocity=0,lastMove=0,mouse=0,drag=null;
function resize(){
 w=innerWidth;h=innerHeight;cx=w/2;cy=h*(w<h?.51:.47);dpr=Math.min(devicePixelRatio,1.8);
 for(let c of [air.canvas,fx.canvas,pine]){c.width=w*dpr;c.height=h*dpr}
 for(let c of [air,fx,flat])c?.setTransform(dpr,0,0,dpr,0,0);
 gl?.viewport(0,0,pine.width,pine.height);
}
resize();addEventListener('resize',resize);
const flakes=Array.from({length:700},()=>({x:rand(),y:rand(),r:rand()**3*2+.45,t:rand()*tau}));
let sparks=[],meteor={},nextMeteor=4,storm=0,wave=-20,flash=-10;
function glow(c,x,y,r,color,amount=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.globalAlpha=clamp(amount);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1
}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function star(c,x,y,r,color,n=5){
 c.beginPath();for(let i=0;i<2*n;i++){const a=i*Math.PI/n,l=i%2?r*.44:r;c.lineTo(x+l*Math.sin(a),y-l*Math.cos(a))}
 c.closePath();c.fillStyle=color;c.fill()
}
function weather(t,dt){
 air.clearRect(0,0,w,h);
 const count=t<storm?520:[0,48,124,260,570,150][snow];
 for(let i=0;i<Math.max(112,count);i++){
 const f=flakes[i];
 if(i<92){air.globalAlpha=.45+.4*Math.sin(t*1.8+i);dot(air,f.t/tau*w,(i*.618%1)*h*.65,i%6?.75:1.5,'#fff6da')}
 if(i<count){
 f.x=(1+f.x+(mouse*38+Math.sin(t+f.t)*12+(snow===4?110:0))*dt/w)%1;
 f.y=(f.y+dt*(11+f.r*14)*(snow===4?3:1)/h)%1;
 air.globalAlpha=.26+.22*Math.cos(t+f.t)+f.r*.1;dot(air,f.x*w,f.y*h,f.r,snow===5?'#ffdb75':'#ffffff')
 }
 if(i<20){air.globalAlpha=.5+.45*Math.sin(t*1.6+i);star(air,i*.382%1*w,h*(.92-(t*.015+i*.382)% .53),2+i%3,'#ffdc80',4)}
 }
 air.globalAlpha=1;
 if(t>nextMeteor){meteor={start:t,x:w*(.48+rand()*.5),y:h*.09};nextMeteor=t+9+rand()*12}
 const age=t-meteor.start;
 if(age<1.3){meteor.p=meteor.x-age*w*.27;meteor.q=meteor.y+age*h*.21;
 const g=air.createLinearGradient(meteor.p,meteor.q,meteor.p+w*.12,meteor.q-h*.09);g.addColorStop(0,'#fff8cd');g.addColorStop(1,'#fff0');air.strokeStyle=g;air.beginPath();air.moveTo(meteor.p,meteor.q);air.lineTo(meteor.p+w*.12,meteor.q-h*.09);air.stroke();glow(air,meteor.p,meteor.q,7,'#fff4d6')}
}
const rainbow=['#ffe380','#ff4054','#50ffb0','#e698ff','#82dcff','#ffffff'];
function burst(x,y,n=55,kind=0,scale=1){
 for(let i=0;i<n;i++){
 const a=i*tau/n,r=(.15+rand())*scale*Math.min(w,h)*.32;
 let vx=Math.sin(a)*r,vy=Math.cos(a)*r;
 if(kind===2){vx=160*Math.sin(a)**3;vy=-10*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))}
 if(kind===3){const k=70+85*(1+Math.cos(a*5))/2;vx=Math.sin(a)*k;vy=-Math.cos(a)*k}
 if(kind===4){vy=rand()*260-150;vx=(rand()-.5)*(vy+160)*.8}
 sparks.push({x,y,vx,vy,age:0,life:.7+rand()*1.7,r:rand()*3+1,color:kind?rainbow[i%6]:'#ffdb7d',confetti:kind===6})
 }
}
function effects(dt){
 for(const p of sparks){
 p.age+=dt;p.vy+=dt*82;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*.5);
 fx.globalAlpha=clamp(1-p.age/p.life);fx.fillStyle=p.color;
 if(p.confetti){fx.save();fx.translate(p.x,p.y);fx.rotate(p.age*6);fx.fillRect(0,0,p.r*2,9);fx.restore()}
 else{fx.strokeStyle=p.color;fx.beginPath();fx.moveTo(p.x,p.y);fx.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);fx.stroke();star(fx,p.x,p.y,p.r,p.color,4)}
 }
 fx.globalAlpha=1;sparks=sparks.filter(p=>p.age<p.life).slice(-2000)
}
function launch(kind=0,x=rand()*w,y=h*(.12+rand()*.35)){
 if(kind===5){for(let i=0;i<10;i++)setTimeout(()=>launch(theme===5?0:i%5),i*285);return}
 const start=performance.now(),sx=cx+(x-cx)*.65;
 function fly(now){const u=clamp((now-start)/670);if(u<1){burst(sx+(x-sx)*u,h+(y-h)*u,2,0,.09);requestAnimationFrame(fly)}else{burst(x,y,155,kind);bell(-20,.7,.13)}}
 requestAnimationFrame(fly)
}
// A six-sided CSS solid with a shallow, independently animated lid.
all('.solid').forEach((solid,j)=>{
 for(let i=0;i<6;i++){
 const face=document.createElement('span');face.className='face';
 face.style.transform=i<4?'rotateY('+90*i+'deg) translateZ(var(--depth))':'translateY('+(i===4?-50:j?-26:50)+'%) rotateX(90deg)';
 solid.append(face)
 }
});
el('tag').textContent='To: '+(to||'Someone Special')+'\nFrom: '+(secret?'A secret admirer':from);
let taps=0,locked=false,opened=0,twist=0,skipClick=false;
el('enter').onclick=async e=>{
 if(scene!=='intro')return;scene='approach';burst(cx,e.currentTarget.getBoundingClientRect().top,100);bell(7);
 document.body.classList.add('inside');el('intro').animate([{opacity:1},{opacity:0}],{duration:900,fill:'forwards'});
 await sleep(mutedMotion?50:1850);show('box');el('gift').focus({preventScroll:true})
};
el('gift').onpointerdown=e=>{drag={x:e.clientX,yaw:twist};skipClick=false;e.currentTarget.setPointerCapture(e.pointerId)};
el('gift').onpointermove=e=>{if(drag){twist=drag.yaw+(e.clientX-drag.x)*.42;skipClick||=Math.abs(e.clientX-drag.x)>7}};
el('gift').onpointerup=el('gift').onpointercancel=()=>drag=null;
el('gift').onclick=async e=>{
 if((skipClick&&e.detail)||locked||scene!=='box')return;locked=true;
 const n=++taps;all('#dots i')[n-1].className='lit';el('gift').classList.add(['awake','ready','shaking'][n-1]);
 el('instruction').textContent=['Something magical is happening…','Just a little more…','Make a Christmas wish…'][n-1];
 bell(n*5);burst(cx,cy,44*n,0,.8);storm=performance.now()/1000+.4;
 el('gift').animate([{translate:'-5px'},{translate:'5px'}],{duration:65,iterations:n===3?22:4*n,direction:'alternate'});
 if(n<3){await sleep(330);locked=false;return}
 opened=performance.now()/1000;scene='opening';
 await sleep(1000);el('gift').classList.add('open');bell(19);
 await sleep(500);el('gift').classList.add('fly');await sleep(500);burst(cx,cy,300);flash=performance.now()/1000;bell(24,4);
 await sleep(300);burst(cx,cy,320,0,2);await sleep(500);burst(cx,cy,170,6,1.5);
 el('box').animate([{opacity:1},{opacity:0}],{duration:720,fill:'forwards'});
 await sleep(720);el('box').hidden=true;
};

// Normalized tree coordinates, with the tip at y = -.45.
const needles=[],decor=[],dust=[],balls=[],lights=[],rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const radial=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
function branch(a,b,shade){needles.push(...a,shade,...b,shade*1.33)}
for(let l=0;l<24;l++){
 const v=l/24,m=12+Math.floor(v*26),length=.035+.29*v;
 for(let j=0;j<m;j++){
 const a=j*tau/m+l*2.4,r=length*(.73+rand()*.32),base=-.455+.79*v,shade=.48+rand()*.58;
 const position=u=>radial(a,r*u,base+r*(.55*u-.24*u**4));
 branch(position(0),position(1),.4);
 for(let k=0;k<26;k++){
 const u=.14+.84*rand(),p=position(u),s=(rand()-.5)*.11*(1.2-u)*(.35+v);
 const end=[p[0]+Math.cos(a)*s+Math.sin(a)*.017,p[1]-.028*rand(),p[2]-Math.sin(a)*s+Math.cos(a)*.017];
 branch(p,end,shade);if(k%4===0)decor.push([...end,shade]);
 for(let q=0;q<3;q++)branch(end,[end[0]+rand()*.026-.013,end[1]-rand()*.019,end[2]+rand()*.026-.013],k%17===0?2.4:shade*(.6+rand()*.55))
 }
 }
}
for(let i=0;i<2300;i++){
 const v=Math.sqrt(rand()),a=rand()*tau;dust.push({p:radial(a,(.025+.3*v)*Math.sqrt(rand()),v*.91-.45),a,v,r:rand(),speed:rand()+.5})
}
for(let i=0;i<74;i++){
 const v=.084+.89*Math.sqrt(i/74);balls.push({p:radial(i*2.4,.035+.291*v,v*.858-.45),id:i%7,r:.011+rand()*.009})
}
for(let i=0;i<820;i++){const v=i/820;lights.push(radial(7*tau*v,.032+.305*v,v*.824-.445))}
let program,buffer;
if(gl){
 try{
 program=gl.createProgram();
 function shader(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,`attribute vec4 pos;
 uniform vec2 scale;
 uniform float angle,growth,offset;
 uniform vec3 tint;
 varying vec3 color;
 void main(){
 float c=cos(angle),s=sin(angle);
 vec3 p=vec3(pos.x*c+pos.z*s,pos.y,pos.z*c-pos.x*s);
 float k=2.8/(2.8-p.z);
 gl_Position=vec4(p.x*k*scale.x,(.0-p.y*k)*scale.y+offset,-p.z,1.);
 if(p.y<.5-growth) gl_Position.z=1.1;
 float shade=pos.w*(.69+p.z*.95-p.x*.4);
 color=pos.w>2.?vec3(.75,.85,1.)*shade*.46:tint*shade+vec3(.018,.042,.035);
 }`);
 shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}');
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('shader link');
 gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(needles),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);gl.enable(gl.DEPTH_TEST)
 }catch{const fallback=document.createElement('canvas');fallback.id='pine';pine.replaceWith(fallback);flat=fallback.getContext('2d');gl=null;resize()}
}
let S,C;
function project(p){
 const z=p[2]*C-p[0]*S,k=size*2.8/(2.8-z);
 return [cx+(p[0]*C+p[2]*S)*k,cy+p[1]*k,z]
}
let mode=2,brightness=1,speed=1,halo=1,custom='',hit=[],current=rgb(palettes[theme][0]);
function tree(t,growth,lit){
 S=Math.sin(yaw);C=Math.cos(yaw);
 const pal=palettes[theme],col=rgb(pal[0]);current=current.map((v,i)=>v+(col[i]-v)*.08);
 const floor=cy+size*.51,base=cy+size*.43;
 air.save();air.translate(cx,floor);air.scale(1,.17);glow(air,0,0,size*.52,pal[1],.55);air.restore();
 const trunk=air.createLinearGradient(cx-size*.03,0,cx+size*.03,0);['#29180e','#89553a','#291608'].forEach((v,i)=>trunk.addColorStop(i/2,v));air.fillStyle=trunk;air.fillRect(cx-size*.03,base-size*.1,size*.06,size*.18);
 if(gl){
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const uniform=k=>gl.getUniformLocation(program,k);
 gl.uniform2f(uniform('scale'),size*2/w,size*2/h);gl.uniform1f(uniform('offset'),1-2*cy/h);gl.uniform1f(uniform('angle'),yaw);gl.uniform1f(uniform('growth'),growth);gl.uniform3fv(uniform('tint'),current);
 gl.drawArrays(gl.LINES,0,needles.length/4)
 }else{
 flat.clearRect(0,0,w,h);
 for(const p of decor){if(p[1]<.5-growth)continue;const [x,y,z]=project(p);if(z<-.06)continue;flat.globalAlpha=clamp(p[3]);dot(flat,x,y,size*.014,p[3]>2?'#cfedff':pal[0]);flat.strokeStyle=p[3]>1?'#fff2':'#0002';flat.beginPath();flat.moveTo(x,y);flat.lineTo(x+(x-cx)*.044,y-size*.017);flat.stroke()}
 flat.globalAlpha=1
 }
 hit=[];
 if(growth<.96)return;
 const time=t*speed,light=custom||pal[1];let last;
 for(let i=0;i<lights.length;i++){
 const [x,y,z]=project(lights[i]),v=i/lights.length;
 if(z<-.012||v<1-lit){last=null;continue}
 if(last){fx.strokeStyle=pal[1]+'b0';fx.lineWidth=Math.max(1,size*.003);fx.beginPath();fx.moveTo(...last);fx.lineTo(x,y);fx.stroke();fx.lineWidth=1}
 last=[x,y];if(i%5)continue;
 const a=[1,.6+.4*Math.sin(time*2),.68+.32*Math.sin(time*(i%7+1)+i),.5+.5*Math.sin(time*4+v*14),1,.52+.48*Math.cos(i*.03-time*4),.2+energy,.55+.45*Math.sin(time),1,0][mode]*brightness;
 const color=mode===4?rainbow[Math.floor(time*2+i/15)%6]:mode===8&&i%2?pal[2]:light;
 if(a>0){glow(fx,x,y,size*.033*halo+.1,color,a*.88);dot(fx,x,y,size*.0046*clamp(a,.4,1.6),'#fffbe6')}
 }
 for(const [i,b] of balls.entries()){
 const [x,y,z]=project(b.p);if(z<-.012||b.p[1]+.45<1-lit)continue;
 const r=size*b.r*(1+z),color=theme===0&&i<14?['#db142a','#ffbf26','#247dfa','#47bd72','#b6c7d1','#a454cb','#fffdf0'][b.id]:pal[2+i%2];
 fx.fillStyle='#dfa957';fx.fillRect(x-r*.25,y-r*1.2,r*.5,r*.45);
 const g=fx.createRadialGradient(x-r*.36,y-r*.4,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.24,color);g.addColorStop(.78,color);g.addColorStop(1,'#321222');
 if(theme===3){fx.font=r*2.7+'px serif';fx.fillStyle=color;fx.fillText('♥',x-r,y+r*.8)}
 else dot(fx,x,y,r,g);
 hit.push({x,y,r,id:theme===0&&i>=14?i%2:b.id})
 }
 const y=cy-size*.47;
 el('star').style.left=cx+'px';el('star').style.top=y+'px';
 glow(fx,cx,y,size*(t-wave<1?.28:.145),pal[1],.76+.17*Math.sin(t*3));star(fx,cx,y,size*.064,pal[1]);star(fx,cx,y,size*.041,'#ffffdd');
 if(t-wave<1.6)glow(fx,cx,y+(t-wave)*size*.62,size*.27,pal[1],.8);
 if(theme===5)for(let i=0;i<dust.length;i+=3){const [x,y]=project(dust[i].p);dot(fx,x,y,1.2,'#ffdf89')}
}
function formation(age){
 const grow=clamp((age-5)/3.7),lit=clamp(age-8.65);
 if(age>=5)tree(age+opened,grow,lit);
 if(age<9.2){
 const u=clamp((age-2)/2),spin=clamp(age-4),fade=clamp(9.2-age);
 S=Math.sin(yaw);C=Math.cos(yaw);
 for(let i=0;i<dust.length;i+=w<600?2:1){
 const d=dust[i],a=d.a+age*d.speed*2,k=clamp((age-4.7-(1-d.v)*3.5)*1.45),r=size*d.r*(.75-.48*spin)*Math.sin(u*Math.PI*.6);
 const [x,y]=project(d.p);
 fx.globalAlpha=fade*(1-.75*k);dot(fx,(cx+Math.cos(a)*r)*(1-k)+x*k,(cy+Math.sin(a)*r*(1-spin)+(d.v-.5)*size*spin)*(1-k)+y*k,1+d.r*1.4,k>.6?'#50e9a0':'#ffdc86')
 }fx.globalAlpha=1
 }
 if(age>9.65){show('play');burst(cx,cy-size*.47,125,0,.65);wave=age+opened;bell(19,3);if(fire)launch(5);setTimeout(()=>{if(!dlg.open&&!busy)letter()},1700)}
}
let last=0;
function frame(now){
 const t=now/1000,dt=Math.min(.05,t-last);last=t;energy*=.94;
 const age=t-opened;
 weather(t,scene==='opening'&&age<2?dt*.16:dt);fx.clearRect(0,0,w,h);
 if(scene==='approach')glow(air,cx,cy,h*.21,'#ffd575',.65);if(scene==='box'||scene==='opening'){
 el('cube').style.setProperty('--lift',Math.sin(t*1.7)*8+'px');el('cube').style.setProperty('--yaw',(-25+twist+mouse*12+Math.sin(t)*6)+'deg');
 glow(air,cx,cy,h*.42,'#ffbe43',.22+taps*.12);
 if(taps>=2&&age<2||scene==='box'&&taps===2){for(let i=0;i<28;i++){const a=t*2+i*tau/28;star(fx,cx+Math.cos(a)*Math.min(w*.4,h*.26),cy+Math.sin(a)*h*.13+Math.sin(i*3)*9,2+i%3,'#ffe6a7',4)}}if(rand()<.4)burst(cx+(rand()-.5)*h*.46,cy+(rand()-.5)*h*.44,1,0,.15)
 }
 size=Math.min(h*(w<h?.65:.72),w*1.12)*zoom;
 if(scene==='opening'&&age>=2)formation(age);
 if(scene==='play'){
 if(!drag){velocity*=.94;yaw+=velocity;if(!mutedMotion&&t-lastMove>3)yaw+=dt*.16}
 zoom+=(targetZoom-zoom)*.12;tree(t,1,1);
 }
 if(t-flash<1.5){
 for(let i=0;i<3;i++){
 const k=(t-flash-i*.15)/1.18;
 if(k>0&&k<1){fx.globalAlpha=(1-k)**2;fx.strokeStyle='#ffe7a0';fx.lineWidth=3;fx.beginPath();fx.arc(cx,cy,k*h*.7,0,tau);fx.stroke();fx.lineWidth=1;fx.globalAlpha=1}
 }
}
if(scene==='opening'&&age>7.4&&age<8.8){
 const k=(age-7.4)/1.4;
 for(let i=0;i<140;i++){const a=i*2.4+age*4,r=size*(1-k)*dust[i].r*.34;star(fx,cx+Math.sin(a)*r,cy+size*(.3-.77*k)+Math.cos(a)*r,2,'#ffda76',4)}
}
if(scene==='play'&&theme===3){
 fx.fillStyle='#ffb3c6';fx.font='16px serif';
 for(let i=0;i<12;i++)fx.fillText('♥',w*((i*.618)%1),h*(1-(i*.213+t*.04)%1))
}
if(t-flash<1)glow(fx,cx,cy,Math.max(w,h),'#fff9da',1-(t-flash));
 effects(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
addEventListener('pointermove',e=>{mouse=e.clientX/w*2-1;if(!mutedMotion)el('land').style.transform='scale(1.012) translateX('+(-mouse*.45)+'%)'});

// Dialogs and discoveries
const dlg=$('dialog'),content=el('content');
let toastId,typing,returnZoom=null;
function toast(text){clearTimeout(toastId);el('toast').textContent=text;el('toast').hidden=false;toastId=setTimeout(()=>el('toast').hidden=true,4300)}
function node(tag,text,parent=content,cls=''){const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e}
function action(text,fn,parent=content,cls=''){const e=node('button',text,parent,cls);e.onclick=fn;return e}
function panel(title){
 clearInterval(typing);content.replaceChildren();node('h2',title);$('nav').classList.remove('active');if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
el('close').onclick=()=>dlg.close();
dlg.onclose=()=>{clearInterval(typing);if(returnZoom!==null){targetZoom=returnZoom;returnZoom=null}};
dlg.onclick=e=>{if(e.target===dlg&&(!document.elementFromPoint(e.clientX,e.clientY)?.closest('#content'))){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
let found={stars:0,ornaments:[],gifts:[],wishes:0};
try{Object.assign(found,JSON.parse(localStorage.getItem('noel-v1')))}catch{}
function save(){try{localStorage.setItem('noel-v1',JSON.stringify(found))}catch{}}
function discover(key,i){if(found[key].includes(i))return false;found[key].push(i);save();return true}
const blessings=['May your home be full of laughter and your heart full of peace.','May kindness find you in unexpected places.','May this Christmas bring you closer to the people you love.'];
function shine(){
 wave=performance.now()/1000;bell(24,3);found.stars++;save();if(fire)launch(5);
 if(found.stars===5){setTheme(5);toast('Five wishes! Golden Christmas unlocked.')}else toast(blessings[Math.floor(rand()*3)])
}
el('star').onclick=shine;
function ornament(b){
 const id=b.id;bell(9+id);burst(b.x,b.y,id===4?180:38,0,.6);
 if(id===2)storm=performance.now()/1000+5;
 if(id===6)nextMeteor=0;
 const done=discover('ornaments',id)&&found.ornaments.length===7;
 toast(done?'Seven ornaments, one secret. You are someone’s favourite Christmas memory.':['You are loved, today and always.',blessings[1],'A little extra snow for you!','Every small step brings a new beginning.','A pocketful of starlight!','What do snowmen eat for breakfast? Frosted flakes!','Catch the shooting star and make a wish.'][id])
}
const gifts=['Red','Blue','Golden','Green','Purple'],colors=['#c81832','#196aca','#de9620','#08794d','#873bb0'];
const surprises=['The best part of Christmas is sharing it with someone like you. Merry Christmass','Funny enough to know but Christmass is alot better with you in it!','Your 2027 fortune, just for fun — a detour leads to an unexpected friendship.','May you find courage for new beginnings and rest when you need it.','A little sky full of hearts, just for you.'];
let busy=false;
async function present(i){
 if(busy)return;busy=true;if(dlg.open)dlg.close();
 const e=all('.mini')[i];returnZoom=targetZoom;targetZoom=1.12;bell(15);
 await e.animate([{translate:'0 0'},{translate:'0 -25vh',scale:2.4,rotate:'10deg'}],{duration:650,fill:'none'}).finished;
 const done=discover('gifts',i)&&found.gifts.length===5;
 e.classList.add('used');panel(done?'All five gifts discovered!':gifts[i]+' present');
 node('p',surprises[i]);if(done)node('p','Congratulations! You have discovered all the magic of Christmas.');
 const mini=node('div','',content,'mini');mini.style.cssText='margin:36px auto 18px;--color:'+colors[i];mini.animate([{scale:.2},{scale:1.4},{scale:1}],{duration:650});
 if(i===4||done){mini.animate([{rotate:'-16deg'},{rotate:'16deg'}],{iterations:6,direction:'alternate',duration:300});if(fire)launch(done?5:2)}
 action('Back to the tree',()=>dlg.close(),content,'gold').style.margin='auto';busy=false
}
gifts.forEach((g,i)=>{const b=action('',()=>present(i),el('presents'),'mini');b.style.setProperty('--color',colors[i]);b.title=g+' gift';b.setAttribute('aria-label',b.title);node('span','∞',b);if(found.gifts.includes(i))b.classList.add('used')});
// Dragging, pinch zoom and hit testing in screen coordinates
const points=new Map();let pinch=0,lastTap=0;
function setZoom(n){targetZoom=clamp(n,.68,1.55)}
function reset(){yaw=velocity=0;targetZoom=1;lastMove=performance.now()/1000}
all('#zoom button').forEach((e,i)=>e.onclick=()=>i===1?reset():setZoom(targetZoom+(i?-.15:.15)));
const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
function sky(e){return scene==='play'&&!dlg.open&&!e.target.closest('button,nav,dialog')}
addEventListener('pointerdown',e=>{
 if(!sky(e))return;points.set(e.pointerId,e);if(points.size===2)pinch=distance();
 drag={x:e.x,y:e.y,last:e.x,moved:points.size>1};velocity=0;
});
addEventListener('pointermove',e=>{
 if(!points.has(e.pointerId)||!drag)return;
 points.set(e.pointerId,e);lastMove=performance.now()/1000;
 if(points.size>=2){const n=distance();setZoom(targetZoom*n/Math.max(1,pinch));pinch=n;drag.moved=true}
 else{velocity=clamp((e.x-drag.last)*.009,-.12,.12);yaw+=velocity;drag.moved||=Math.hypot(e.x-drag.x,e.y-drag.y)>6}
 drag.last=e.x
});
addEventListener('pointercancel',()=>{points.clear();drag=null});
addEventListener('pointerup',e=>{
 if(!points.delete(e.pointerId)||!drag)return;
 if(points.size){drag.last=points.values().next().value.x;return}
 const moved=drag.moved;drag=null;if(moved||!sky(e))return;
 const t=performance.now(),near=(x,y)=>Math.hypot(x-e.x,y-e.y);
 if(t-lastTap<320){reset();lastTap=0;return}lastTap=t;
 if(t/1000-meteor.start<1.3&&near(meteor.p,meteor.q)<45){found.wishes++;save();toast('Wish made. Keep it close to your heart.');return}
 if(near(w*(w<h?.89:.84),h*(w<h?.12:.128))<Math.max(42,w*.05)){el('world').classList.toggle('alternate');return}
 const b=hit.sort((a,b)=>near(a.x,a.y)-near(b.x,b.y))[0];
 if(b&&near(b.x,b.y)<Math.max(16,b.r+6))ornament(b);else if(fire)launch(0,e.x,e.y)
});
addEventListener('wheel',e=>{if(sky(e))setZoom(targetZoom-e.deltaY*.001)},{passive:true});
addEventListener('keydown',e=>{if(scene!=='play'||dlg.open)return;if(e.key==='ArrowLeft')yaw-=.22;if(e.key==='ArrowRight')yaw+=.22;if(e.key==='Home')reset()});
function control(label,type,value,opts={},parent=content){
 const l=node('label',label,parent),input=node(Array.isArray(type)?'select':type==='textarea'?'textarea':'input','',l);
 if(Array.isArray(type))type.forEach(x=>node('option',x,input));else if(type!=='textarea')input.type=type;
 Object.assign(input,opts);if(type==='checkbox')input.checked=value;else input.value=value;
 return input
}
function setTheme(i){theme=i;custom='';snow=i===1?3:i===5?5:2;el('world').style.opacity=i===5?.16:1;document.body.style.background=i===5?'#050302':'#050b1a';bell(12)}
const savedSnow=snow;setTheme(theme);snow=savedSnow;
const patterns=['Constant','Slow blink','Twinkle','Rising wave','Rainbow','Spiral','Music reactive','Breathing','Alternating','Off'];
const snowModes=['Off','Light','Moderate','Heavy','Snowstorm','Golden'];
const tools=[
 ['theme','Tree theme',()=>{const row=node('div','',content,'row');names.forEach((v,i)=>{const b=action(v,()=>{setTheme(i);dlg.close()},row,theme===i?'gold':'');b.disabled=i===5&&found.stars<5&&theme!==5});if(found.stars<5)node('p','Tap the star five times to unlock Golden Christmas.')}],
 ['lights','Christmas lights',()=>{
 control('Pattern',patterns,patterns[mode]).oninput=e=>mode=e.target.selectedIndex;
 for(const [k,v,fn] of [['Brightness',brightness,x=>brightness=x],['Speed',speed,x=>speed=x],['Glow',halo,x=>halo=x]])control(k,'range',v,{min:0,max:2,step:.05}).oninput=e=>fn(+e.target.value);
 control('Light colour','color',custom||palettes[theme][1]).oninput=e=>custom=e.target.value;
 }],
 ['snow','Snowfall',()=>control('Snowfall',snowModes,snowModes[snow]).oninput=e=>snow=e.target.selectedIndex],
 ['gift','Presents',()=>{const row=node('div','',content,'row');gifts.forEach((v,i)=>action(v+(found.gifts.includes(i)?' ✓':''),()=>present(i),row))}],
 ['fire','Fireworks',()=>{const row=node('div','',content,'row');['Gold','Multicolour','Heart','Star','Christmas tree','Grand finale'].forEach((v,i)=>action(v,()=>{dlg.close();launch(i)},row))}],
 ['music','Music',()=>{control('Melody',tunes,tune).oninput=e=>{tune=e.target.value;beat=0};control('Sound','checkbox',sound).onchange=()=>el('audio').click()}],
 ['letter','Christmas letter',()=>letter()],['camera','Download card',()=>downloadCard()],
 ['settings','Settings',()=>{control('Auto rotation','checkbox',!mutedMotion).onchange=e=>mutedMotion=!e.target.checked;control('Fireworks','checkbox',fire).onchange=e=>fire=e.target.checked;node('p','Drag to turn the tree. Pinch or scroll to zoom. Double-tap to reset. Try the moon, star and ornaments.');node('p',found.ornaments.length+'/7 ornaments • '+found.gifts.length+'/5 gifts • '+found.wishes+' wishes');action('Share this greeting',()=>share(location.href),node('div','',content,'row'))}]
];
tools.forEach(([key,title,fn])=>{
 const b=action('',()=>{$('nav').classList.remove('active');if(key!=='camera')panel(title);fn()},$('nav'));b.innerHTML=icon(key);b.title=title;b.setAttribute('aria-label',title)
});
el('menu').onclick=()=>$('nav').classList.toggle('active');

const greeting=field('message',`As the beautiful lights of Christmas illuminate the night, may your heart be filled with peace, happiness and endless joy.

May every challenge you faced this year become a stepping stone towards something greater.

May your home be filled with laughter, your heart with love and your life with countless blessings.

Merry Christmas and a prosperous New Year!`,700);
const heading='Merry Christmas'+(to?', '+to+' ♥':'');
function letter(){
 panel(heading);$('h2').className='script';
 const page=node('article','',content,'letter'),body=node('div','',page),sign=node('div','With love, '+from,page,'signature');
 const row=node('div','',content,'row'),letters=Array.from(greeting);
 let i=0;sign.hidden=true;
 function finish(){clearInterval(typing);body.textContent=greeting;sign.hidden=false;skip.hidden=true}
 const skip=action('Skip typing',finish,row);
 action('Continue exploring',()=>dlg.close(),row,'gold');
 action('Read again',letter,row);action('Download Christmas card',downloadCard,row);
 action('Create your own',editor,row);action('Share',()=>share(location.href),row);
 if(mutedMotion)finish();else typing=setInterval(()=>{body.textContent+=letters[i++];if(i>=letters.length)finish()},18);
}
function downloadCard(){
 const card=document.createElement('canvas'),c=card.getContext('2d');
 const height=Math.min(1080,1200*h/w),cw=height*w/h;
 card.width=1200;card.height=2900;
 c.fillStyle='#06132b';c.fillRect(0,0,1200,2900);
 if(location.protocol!=='file:')c.drawImage(el('land'),(1200-cw)/2,0,cw,height);
 for(const layer of [air.canvas,el('pine'),fx.canvas])c.drawImage(layer,(1200-cw)/2,0,cw,height);
 c.textAlign='center';c.fillStyle='#ffdc92';c.font='100px Script';c.fillText(heading,600,height+118,1090);
 let y=height+202;c.fillStyle='#fff6df';c.font='35px Playfair';
 for(const paragraph of greeting.replace(/\s+/g,' ').split('\n')){
 let line='';
 for(const ch of Array.from(paragraph)){
 if(c.measureText(line+ch).width>1020){let cut=line.lastIndexOf(' ');if(cut<1)cut=line.length;c.fillText(line.slice(0,cut),600,y);line=line.slice(cut).trimStart();y+=54}
 line+=ch}
 c.fillText(line,600,y);y+=54
 }
 c.fillStyle='#ffdc92';c.font='64px Script';c.fillText('With love, '+from,600,y+45,1080);
 c.font='23px Cinzel';c.fillText('PROJECT NOEL   •   HB DESIGNS',600,y+125);
 const out=document.createElement('canvas');out.width=1200;out.height=y+185;out.getContext('2d').drawImage(card,0,0);
 out.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Project-Noel.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
}
function share(url){
 panel('Share Christmas magic');
 const local=url.startsWith('file:');
 node('p',local?'This preview link only works on this computer. Open the hosted site to create links for other people.':'Anyone with this link can read the greeting and sender name.');
 const link=node('textarea','');link.value=url;link.readOnly=true;link.rows=4;link.setAttribute('aria-label','Greeting link');
 const row=node('div','',content,'row');
 action('Copy link',async e=>{link.select();try{await navigator.clipboard.writeText(url);e.target.textContent='Copied!'}catch{e.target.textContent='Select and copy'}},row,'gold');
 action('Preview',()=>window.open(url,'_blank','noopener'),row);
 if(!local){
 const open=base=>window.open(base+encodeURIComponent(url),'_blank','noopener,noreferrer');
 action('WhatsApp',()=>open('https://wa.me/?text='),row);
 action('Facebook',()=>open('https://www.facebook.com/sharer/sharer.php?u='),row);
 if(navigator.share)action('More apps',()=>navigator.share({title:'Project Noel',url}).catch(()=>{}),row)
 }
}
const templates={
 Friend:'Here’s to the jokes only we understand and all the adventures still ahead. Merry Christmas, my friend!',
 Girlfriend:'My favourite Christmas memory is any moment spent with you. I love you.',
 Boyfriend:'Every winter feels warmer with you beside me. Merry Christmas, my love.',
 Husband:'Thank you for making our home my favourite place to be. Merry Christmas, darling.',
 Wife:'I’d choose you in every season. Here’s to another Christmas together.',
 Mother:'Mum, thank you for the little things you did that made Christmas feel magical.',
 Father:'Dad, I’m grateful for your steady love and the traditions you gave us.',
 Brother:'Here’s to the mischief we got up to and the stories we still laugh about.',
 Sister:'No one knows our Christmas stories quite like you. I’m so glad we share them.',
 Colleague:'Thank you for making work brighter. Enjoy a restful Christmas and a wonderful new year.',
 Family:'Wherever we are this Christmas, our family traditions bring us home.',
 Everyone:'May Christmas bring peace to your home and joy to the people you love.'
};
function editor(){
 panel('Create your own');
 const sample=node('div');sample.id='sample';
 const view=node('canvas','',sample);view.width=680;view.height=200;
 const preview=node('div','',sample);preview.id='preview';
 const sender=control('Your name','text','',{maxLength:40,placeholder:'HB Designs'});
 const recipient=control('Recipient','text','',{maxLength:40,placeholder:'Someone special'});
 const relation=control('Relationship',Object.keys(templates),'Friend');
 const message=control('Your message','textarea',templates.Friend,{rows:4,maxLength:700});
 const boxColor=control('Gift colour','color',paper),style=control('Tree theme',names,names[theme]);
 const song=control('Music',tunes,tune),flakes=control('Snow intensity','range',snow,{min:0,max:5});
 const fireworks=control('Fireworks','checkbox',fire),hide=control('Hide sender until reveal','checkbox',secret);
 node('p','The link contains the message and sender name. Hiding the sender only changes the gift tag.');
 function data(){return new URLSearchParams({to:recipient.value.trim(),from:sender.value.trim(),message:message.value.trim(),theme:themes[style.selectedIndex],music:song.value,snow:flakes.value,color:boxColor.value,fire:+fireworks.checked,hide:+hide.checked})}
 function update(){
 const c=view.getContext('2d'),p=palettes[style.selectedIndex];
 c.drawImage(el('land'),0,0,680,200);c.fillStyle=p[0]+'66';c.fillRect(0,0,680,200);
 for(let i=0;i<5;i++){const r=30+i*15,y=24+i*27;c.fillStyle=p[0];c.beginPath();c.moveTo(340,y-14);c.lineTo(340-r,y+48);c.lineTo(340+r,y+48);c.fill();
 for(let j=0;j<7;j++)dot(c,340+(j-3)*r*.25,y+39-Math.abs(j-3)*3,4,p[1+j%3])}
 star(c,340,20,18,p[1]);c.fillStyle=boxColor.value;c.fillRect(409,136,62,55);c.fillStyle='#ffdb85';c.fillRect(434,136,12,55);c.fillRect(407,145,66,8);
 for(let i=0;i<flakes.value*25;i++)dot(c,i*193%680,i*71%200,2,+flakes.value===5?'#ffd063':'#ffffff');
 preview.textContent='Merry Christmas, '+(recipient.value||'Someone special')+'!\n'+message.value+'\nWith love, '+(sender.value||'HB Designs')
 }
 relation.oninput=()=>message.value=templates[relation.value];all('#content input,#content textarea,#content select').forEach(e=>e.addEventListener('input',update));update();
 action('Generate link',()=>share(location.href.split('#')[0]+'#'+data()),node('div','',content,'row'),'gold')
}
el('create').onclick=editor;
addEventListener('hashchange',()=>location.reload());


