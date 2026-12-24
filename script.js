const turn=()=>touchSteer||(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
const isTouch=document.body.classList.contains('touch');
let paused=false,bestLap=0;
try{bestLap=+localStorage.getItem('neonRushLap')||0;}catch(e){}
const map=$('map').getContext('2d');
function drawMap(){
    const px=s=>8+s/FINISH*164,py=s=>50+cx(s)*.7;
    map.clearRect(0,0,180,100);map.strokeStyle='#dde';map.lineWidth=5;map.beginPath();
    for(let s=0;s<=FINISH;s+=50)map.lineTo(px(s),py(s));map.stroke();
    map.fillStyle='#fff';map.fillText('🏁',px(FINISH)-8,py(FINISH)-6);
    for(const c of[...rivals,me]){map.fillStyle=c==me?'#ffd21f':'#21e6ff';map.beginPath();map.arc(px(Math.max(0,Math.min(FINISH,c.s))),py(c.s),c==me?5:3,0,7);map.fill();}
}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶️':'❚❚';$('pause').blur();};
addEventListener('keydown',e=>{if(e.code=='KeyP')$('pause').onclick();if(e.code=='Space')e.preventDefault();});
for(const b of document.querySelectorAll('[data-k]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true;};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.k]=false;
    b.oncontextmenu=e=>e.preventDefault();
}
let camAng=0,state='menu',timer=0,nitro=100,hit=0,done=0,goT=0;
const keys={};
let wheelDeg=0,manual=false,gear=1;
const gearTop=[14,23,34,45,53,60],portrait=matchMedia('(orientation:portrait) and (pointer:coarse)');
const wheel=$('wheel');
const pointAt=e=>{const r=wheel.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
const setWheel=d=>{wheelDeg=Math.max(-120,Math.min(120,d));touchSteer=Math.max(-1,Math.min(1,wheelDeg/90));wheel.style.transform=`rotate(${wheelDeg}deg)`};
wheel.onpointerdown=e=>{if(grab)return;wheel.setPointerCapture(e.pointerId);grab={id:e.pointerId,a:pointAt(e)}};
wheel.onpointermove=e=>{if(!grab||e.pointerId!=grab.id)return;const a=pointAt(e);setWheel(wheelDeg+((a-grab.a+540)%360-180));grab.a=a};
wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=e=>{if(grab&&e.pointerId==grab.id){grab=null;setWheel(0)}};
wheel.oncontextmenu=e=>e.preventDefault();
const autoGear=()=>[0,45,80,120,160,200].filter(x=>Math.abs(me.v)*3.6>=x).length;
function shift(d){if(!manual){manual=true;gear=autoGear()}gear=Math.max(1,Math.min(6,gear+d));$('gmode').textContent='Manual'}
$('gup').onpointerdown=()=>shift(1);$('gdn').onpointerdown=()=>shift(-1);
$('gmode').onclick=()=>{manual=!manual;gear=Math.max(1,autoGear());$('gmode').textContent=manual?'Manual':'Auto';$('gmode').blur()};
addEventListener('keydown',e=>{if(!e.repeat&&(e.code=='Period'||e.code=='Comma'))shift(e.code=='Period'?1:-1)});
const names=['RacerPro','Speedster','ThunderX','NovaRider','DriftKing','PixelRacer','TurboGirl'];
let raceT=0;
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const sparks=Array.from({length:60},()=>{
    const m=new T.Mesh(new T.BoxGeometry(.18,.18,.18),basic(Math.random()<.5?0xffb341:0xff3311));
    m.visible=false;scene.add(m);return {m,life:0,vel:new T.Vector3()};
});
function crash(r){
    me.crash=1.4;r.crash=1.4;hit=2.4;
    for(const p of sparks){
        place(p.m,(me.s+r.s)/2,(me.off+r.off)/2,1);p.m.visible=true;p.life=.6+Math.random()*.6;
        p.vel.set((Math.random()-.5)*18,3+Math.random()*10,(Math.random()-.5)*18-me.v*.5);
    }
}
function reset(){
    Object.assign(me,{s:0,off:2,v:0,ang:0,crash:0,time:0,out:false,life:1,drift:100,shield:100,shieldT:0,magT:0,slowT:0,inv:{n:1,s:1,m:1,w:1},lap:1,lapT:0,lapNow:0});
    const grid=[[8,-6],[8,-2],[16,2],[16,6],[0,-2],[8,6],[16,-6]];
    rivals.forEach((r,i)=>Object.assign(r,{s:grid[i][0],off:grid[i][1],lane:grid[i][1],v:0,max:48+i*2,fin:false,cool:0,crash:0,time:0}));
    raceT=0;$('final').textContent='';sparks.forEach(p=>{p.life=0;p.m.visible=false;});
    nitro=100;done=0;hit=0;camAng=0;gear=1;grab=null;setWheel(0);
}
function start(){reset();paused=false;$('pause').textContent='❚❚';gifts.forEach(g=>{g.got=false;g.off=g.home;g.m.visible=true;});state='count';timer=3;goT=0;$('screen').style.display='none';$('records').hidden=true;$('rec').textContent='Records';$('go').blur();}
$('go').onclick=async()=>{start();
    if(matchMedia('(pointer:coarse)').matches)try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code=='KeyR'&&state!='menu'&&!e.repeat)start();});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});

function update(dt){
    if(state=='count'){timer-=dt;if(timer<=0){state='race';goT=1;}return;}
    if(state!='race'&&state!='crashed'&&!(state=='end'&&!me.out))return;
    goT-=dt;hit-=dt;
    const playing=state=='race';
    if(playing){
        raceT+=dt;
        const use=keys.Space&&me.drift>0;
        me.drift=Math.max(0,Math.min(100,me.drift+(use?-35:8)*dt));
        const use1=(key,item,ready,fn)=>{if(keys[key]&&me.inv[item]&&ready){me.inv[item]--;fn();}};
        use1('KeyX','n',nitro<80,()=>nitro=100);
        use1('KeyE','s',me.shieldT<=0,()=>me.shieldT=5);
        use1('KeyQ','m',me.magT<=0,()=>me.magT=6);
        use1('KeyF','w',me.slowT<=0,()=>me.slowT=5);
        me.shieldT-=dt;me.magT-=dt;me.slowT-=dt;
        const lap=Math.min(3,1+Math.floor(Math.max(0,me.s)/1000));
        if(lap>me.lap){
            me.lapNow=raceT-me.lapT;me.lapT=raceT;me.lap=lap;
            bestLap=Math.min(bestLap||1e9,me.lapNow);
            try{localStorage.setItem('neonRushLap',bestLap);}catch(e){}
        }
        for(const g of gifts){
            if(g.got)continue;
            const ds=g.s-me.s;
            if(me.magT>0&&ds>-3&&ds<30)g.off+=(me.off-g.off)*Math.min(1,6*dt);
            if(Math.abs(ds)<3&&Math.abs(g.off-me.off)<1.8){g.got=true;g.m.visible=false;me.inv['nsmw'[Math.random()*4|0]]++;}
            place(g.m,g.s,g.off,.8);
        }
    }
    me.crash=Math.max(0,me.crash-dt);
    const live=playing&&!me.crash;
    const gas=live&&(keys.KeyW||keys.ArrowUp||(isTouch&&!keys.KeyS)), brake=live&&(keys.KeyS||keys.ArrowDown);
    const boost=live&&(keys.ShiftLeft||keys.ShiftRight)&&nitro>0;
    nitro=Math.max(0,Math.min(100,nitro+(boost?-30:7)*dt));
    const top=boost?82:manual?gearTop[gear-1]:60;
    // manual: low gears pull harder; too high a gear at low speed bogs down
    const pull=!manual||boost?1:[1.8,1.5,1.25,1.05,.9,.8][gear-1]*(gear>2&&me.v<gearTop[gear-3]?.45:1);
    if(brake)me.v-=(me.v>0?45:14)*dt;
    else if((gas||boost)&&me.v<top)me.v+=(me.v<0?45:boost?38:22*pull)*dt;
    else me.v-=Math.sign(me.v)*Math.min(Math.abs(me.v),(Math.abs(me.v)>top?20:8)*dt);
    me.v=Math.max(-18,me.v);
    const steer=live?turn():0;
    me.ang+=steer*(keys.Space&&me.drift>0?3.4:2)*Math.min(1,Math.abs(me.v)/8)*(me.v<0?-1:1)/(1+Math.abs(me.v)/45)*dt;
    me.ang=Math.atan2(Math.sin(me.ang),Math.cos(me.ang));
    if(!steer&&Math.abs(me.ang)<.5)me.ang-=me.ang*Math.min(1,2.5*dt); // gentle self-straighten
    me.v-=8*(getRoadHeight(me.s+2)-getRoadHeight(me.s-2))/4*Math.sign(Math.abs(me.v))*dt; // hills slow you, dips speed you up
    me.s=Math.max(-30,me.s+me.v*Math.cos(me.ang)*dt);
    me.off+=me.v*Math.sin(me.ang)*dt;
    if(Math.abs(me.off)>6.8){ // slide along the barrier
        me.off=Math.sign(me.off)*6.8;
        const along=Math.cos(me.ang)<0?Math.PI*(Math.sign(me.ang)||1):0;
        me.ang+=(along-me.ang)*Math.min(1,4*dt);
        me.v*=1-.6*dt;
    }
    keepSide(me);
    for(const r of rivals){
        keepSide(r);
        r.cool-=dt;r.crash=Math.max(0,r.crash-dt);
        const gap=r.s-me.s;
        const want=r.crash?15:r.max+(gap<-60?7:gap>90?-7:0);
        r.v+=Math.sign(want-r.v)*Math.min(Math.abs(want-r.v),(17+r.max/12)*dt);
        const blocked=[me,...rivals].some(o=>o!==r&&o.s>r.s&&o.s-r.s<16&&Math.abs(o.off-r.lane)<2.5);
        if(blocked&&r.cool<=0){r.lane+=r.lane>=6?-4:r.lane<=-6?4:Math.random()<.5?-4:4;r.cool=1.2;}
        const near=me.s-r.s;
        if(near>0&&near<11&&Math.abs(me.off-r.off)<2.4)r.v=Math.min(r.v,me.v*.95);
        if(!(Math.abs(near)<7&&Math.abs(r.lane-me.off)<Math.abs(r.off-me.off)&&Math.abs(r.off-me.off)<4.5))
            r.off+=Math.sign(r.lane-r.off)*Math.min(Math.abs(r.lane-r.off),6*dt);
        r.s+=r.v*dt*(me.slowT>0?.5:1);
        if(!r.fin&&r.s>=FINISH){r.fin=true;done++;r.time=raceT;}
        const ds=r.s-me.s,dx=r.off-me.off;
        if(Math.abs(ds)<4.6&&Math.abs(dx)<2.1){
            const push=(dx>0?1:-1)*(2.1-Math.abs(dx));
            me.off-=push/2;r.off+=push/2;
            if(state=='race'&&hit<=0){
                if(me.shieldT>0){r.v*=.6;hit=1;}
                else{me.v*=.3;r.v*=.45;crash(r);window.hurt(25);}
            }
        }
    }
    if(state=='crashed'&&!me.crash){ // crash = race over
        state='end';
        $('title').textContent='You lose';
        $('msg').textContent='You crashed at '+(me.s/1000).toFixed(2)+' km. Press R or restart.';
        $('go').textContent='Restart race';
        saveRecord('Crashed');bests=bestTimes();shown=-1;showBoard();
        $('screen').style.display='flex';$('screen').style.overflow='auto';$('screen').style.justifyContent='safe center';
    }
    if(playing&&!me.out&&me.s>=FINISH){
        state='end';
        const p=done+1;me.time=raceT;bestLap=Math.min(bestLap||1e9,raceT-me.lapT);try{localStorage.setItem('neonRushLap',bestLap);}catch(e){}
        const best=bestTimes(raceT);
        saveRecord(p);bests=best;shown=-1;showBoard();
        $('screen').style.overflow='auto';$('screen').style.justifyContent='safe center';
        $('title').textContent=p==1?'Victory':'Defeat';
        $('msg').textContent=p==1?'You won the race.':'You finished in position '+p+' of 5. Save nitro for the straights.';
        $('go').textContent='Restart race';
        $('screen').style.display='flex';
    }
}
reset();
const clock=new T.Clock(),look=new T.Vector3();
function frame(){
    requestAnimationFrame(frame);
    let dt=Math.min(clock.getDelta(),.05);
    if(paused||portrait.matches)dt=0;
    update(dt);
    if(state=='end')showBoard();
    for(const c of[me,...rivals]){
        place(c.mesh,c.s,c.off);
        c.wheels.forEach(w=>w.rotation.x-=c.v*dt/.45);
    }
    me.mesh.rotation.y-=me.ang;
    for(const c of[me,...rivals])if(c.crash){
        const k=1-c.crash/1.4;
        c.mesh.rotation.y+=k*Math.PI*4;
        c.mesh.position.y+=Math.abs(Math.sin(k*Math.PI*3))*(1-k)*1.4;
        c.mesh.rotation.z=Math.sin(k*20)*(1-k)*.3;
    }else c.mesh.rotation.z=0;
    for(const p of sparks){
        if(p.life<=0)continue;
        p.life-=dt;p.vel.y-=22*dt;p.m.position.addScaledVector(p.vel,dt);p.m.visible=p.life>0;
    }
    $('flash').style.opacity=me.crash>1.1?(me.crash-1.1)*1.6:0;
    updateBoard();
    const steer=turn();
    me.front.forEach(p=>p.rotation.y=-steer*.35);
    const boost=me.v>61;
    flames.forEach(f=>{f.visible=boost;f.scale.y=.7+Math.random()*.6;});
    camAng+=Math.atan2(Math.sin(me.ang-camAng),Math.cos(me.ang-camAng))*Math.min(1,4*dt);
    const shake=(boost?.08:0)+me.crash*.5;
    const a=camAng+Math.atan(slope(me.s)), fx=Math.sin(a), fz=-Math.cos(a), m=me.mesh.position;
    cam.position.set(m.x-fx*10+(Math.random()-.5)*shake,Math.max(roadY(me.s-10,me.off),roadY(me.s,me.off)-2)+4.3,m.z-fz*10);
    look.set(m.x+fx*12,roadY(me.s+12,me.off)+1,m.z+fz*12);cam.lookAt(look);
    cam.fov+=(65+Math.abs(me.v)*.2+(boost?8:0)-cam.fov)*Math.min(1,4*dt);cam.updateProjectionMatrix();
    const pos=state=='end'?done+(me.s>=FINISH?1:0):1+rivals.filter(r=>r.s>me.s).length;
    if(state!='end')$('pos').innerHTML='👑 <b>'+pos+'</b>/5 Position';
    $('dist').textContent='LAP '+Math.max(1,Math.min(3,1+Math.floor(me.s/1000)))+'/3';
    $('clock').textContent='⏱ '+fmt(raceT);
    for(const k in me.inv)$('i'+k).textContent='x'+me.inv[k];
    $('st').textContent='Best lap     '+(bestLap?fmt(bestLap):'-')+'\nCurrent lap  '+fmt(raceT-me.lapT)+'\nTotal time   '+fmt(raceT);
    drawMap();
    $('fill').style.width=Math.min(100,me.s/FINISH*100)+'%';
    $('nbar').style.width=nitro+'%';
    const kmh=Math.round(Math.abs(me.v)*3.6);
    $('kmh').textContent=kmh;
    // gearbox: R, N, then 1 to 6 by speed
    $('gear').textContent=me.v<-.5?'R':me.v<.5?'N':manual?gear:autoGear();
    const sweep=Math.min(270,kmh*.9);
    $('dial').style.background=`conic-gradient(from 225deg,#21e6ff,#39ff88 ${sweep*.5}deg,#ff2bd6 ${sweep}deg,#ffffff22 ${sweep}deg 270deg,transparent 270deg)`;
    $('count').textContent=state=='count'?Math.ceil(timer):me.crash?'CRASH!':state=='race'&&goT>0?'GO':'';
    sky.position.copy(cam.position);
    renderer.render(scene,cam);
}
frame();
;
(()=>{
    const load=()=>{try{return JSON.parse(localStorage.getItem('neonRushSave'))||{}}catch(e){return{}}};
    const save=Object.assign({cash:0,tank:0,armor:0,best:0,mute:false},load());
    const store=()=>{try{localStorage.setItem('neonRushSave',JSON.stringify(save))}catch(e){}};
    const css=document.createElement('style');
    css.textContent='#dr{position:fixed;top:62px;left:50%;transform:translateX(-50%);width:210px;background:#101828dd;border-radius:10px;padding:6px 10px;font:700 12px system-ui;text-align:center}#dr meter{width:120px}#tools{position:fixed;top:182px;left:50%;transform:translateX(-50%);display:flex;gap:6px}#tools button{font:700 14px system-ui;padding:8px 11px;border-radius:8px;background:#101828dd;color:#fff;border:1px solid #8fa4ff;touch-action:none}#tools .on{background:#ffb000;color:#000}#shop button{font-size:13px;padding:8px;margin:4px}';
    document.head.append(css);

    // Best times, race records, final results and live standings
let memBest=[],bests=[],shown=-1,memRecords=[];

function bestTimes(t){
  let b=memBest;
  try{b=JSON.parse(localStorage.getItem('neonRushBest'))||b;}catch(e){}
  b=(t?[...b,t]:b).sort((x,y)=>x-y).slice(0,5);memBest=b;
  try{localStorage.setItem('neonRushBest',JSON.stringify(b));}catch(e){}
  return b;
}

function standings(){
  return [{n:'Diksha',s:me.s,t:me.time},...rivals.map((r,i)=>({n:names[i],s:r.s,t:r.time}))]
    .sort((a,b)=>me.out&&(a.n=='Diksha'||b.n=='Diksha')?(a.n=='Diksha'?1:-1):a.t&&b.t?a.t-b.t:a.t?-1:b.t?1:b.s-a.s);
}

function showBoard(){
  if(shown==done)return;shown=done;
  const row=(c,i)=>`<tr class="${c.n=='Diksha'?'you':''}"><td>${i+1}</td><td>${c.n}</td><td>${c.t?fmt(c.t):me.out?(c.n=='Diksha'?'crashed':'-'):'still racing'}</td></tr>`;
  $('final').innerHTML='<h2>High Score Board</h2><h3>'+(standings()[0].t?'Winner: '+standings()[0].n+', time '+fmt(standings()[0].t):'Race leader: '+standings()[0].n)+'</h3><table>'+standings().map(row).join('')+'</table><p>Your best times: '+bests.map(fmt).join(', ')+'</p>';
}

function updateBoard(){
  $('board').style.display=state=='race'||state=='count'?'block':'none';
  const order=standings(),face={Diksha:'👩',RacerPro:'🧑',Speedster:'👨',ThunderX:'🧔',NovaRider:'👱',DriftKing:'🤴',PixelRacer:'🧑‍🚀',TurboGirl:'👧'};
  $('board').innerHTML=order.map((c,i)=>`<div class="${c.n=='Diksha'?'you':''}"><b>${i+1}</b><span>${face[c.n]}</span><span>${c.n}</span><span>${i?'+'+Math.max(0,(order[0].s-c.s)/40).toFixed(2):fmt(raceT)}</span></div>`).join('');
}

function records(){
  try{return JSON.parse(localStorage.getItem('neonRushRecords'))||memRecords;}catch(e){return memRecords;}
}

function saveRecord(place){
  const w=standings()[0];
  memRecords=[{d:new Date().toLocaleDateString(),w:w.n,wt:w.t,p:place,t:me.time},...records()].slice(0,10);
  try{localStorage.setItem('neonRushRecords',JSON.stringify(memRecords));}catch(e){}
}

document.getElementById('rec').onclick=()=>{
  const box=$('records'),list=records();
  box.hidden=!box.hidden;
  $('rec').textContent=box.hidden?'Records':'Hide records';
  $('rec').blur();
  box.innerHTML=list.length?'<table><tr><th>Date</th><th>Winner</th><th>Winning time</th><th>Your place</th><th>Your time</th></tr>'
    +list.map(r=>`<tr><td>${r.d}</td><td>${r.w}</td><td>${r.wt?fmt(r.wt):'-'}</td><td>${r.p}</td><td>${r.t?fmt(r.t):'-'}</td></tr>`).join('')+'</table>'
    :'No records yet. Finish a race to add one.';
};