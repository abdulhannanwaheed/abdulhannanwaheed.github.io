(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
// Agent activity is a simulation for show; it is not live data.
const A=[
{id:'identity',n:'Identity',tools:'Active Directory · Microsoft 365 · Azure',c:'#5CD6E0',t:['Syncing group membership','Reviewing conditional access','Provisioning a new user account','Resetting MFA for a user']},
{id:'endpoint',n:'Endpoint',tools:'Intune · Windows desktop',c:'#9A97FF',t:['Pushing a compliance policy','Deploying an app package','Re-imaging a laptop','Checking device health']},
{id:'security',n:'Security',tools:'WDAC · Palo Alto firewalls',c:'#F2B84B',t:['Reviewing firewall rule hits','Auditing a WDAC policy','Blocking an unsigned binary','Tuning a security rule']},
{id:'siem',n:'SIEM',tools:'Wazuh · Microsoft Sentinel',c:'#6FE3A1',t:['Correlating Wazuh alerts','Triaging a failed-login spike','Running a Sentinel playbook','Writing a KQL hunting query']},
{id:'support',n:'Support',tools:'Tickets · Troubleshooting',c:'#FF8FA3',t:['Triaging the ticket queue','Walking a user through a fix','Documenting a known issue','Closing a resolved ticket']},
{id:'lab',n:'Lab',tools:'Home lab · GitHub',c:'#7FB4FF',t:['Rebuilding a lab VM','Writing up a lab test','Committing to the portfolio repo','Testing a new log source']}];
const byId=Object.fromEntries(A.map(a=>[a.id,a]));
const HAND={identity:'endpoint',endpoint:'security',security:'siem',siem:'security',support:'endpoint',lab:'siem'};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const stamp=()=>new Date().toTimeString().slice(0,8);
const logEl=$('#log');
function emit(a,m){if(!logEl)return;const li=document.createElement('li');li.innerHTML=`<time>${stamp()}</time><i style="background:${a.c}"></i><span><b>${a.n}</b> ${m}</span>`;logEl.prepend(li);while(logEl.children.length>9)logEl.lastChild.remove()}

/* cursor spotlight, ring and card glow */
const root=document.documentElement;let px=0,py=0,pend=false;
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!pend){pend=true;requestAnimationFrame(()=>{pend=false;root.style.setProperty('--cx',px+'px');root.style.setProperty('--cy',py+'px')})}},{passive:true});
if(fine&&!reduce){
 const ring=document.createElement('div'),dot=document.createElement('div');ring.className='cur-ring';dot.className='cur-dot';document.body.append(ring,dot);
 let rx=-100,ry=-100;
 addEventListener('pointermove',e=>{if(rx<0){rx=e.clientX;ry=e.clientY}dot.style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true});
 (function l(){rx+=(px-rx)*.18;ry+=(py-ry)*.18;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(l)})();
 document.addEventListener('pointerover',e=>ring.classList.toggle('hot',!!e.target.closest('a,button,input,textarea,.glow')));
}
$$('.glow').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* home: agent stage */
const cv=$('#stage');
if(cv){
 const ctx=cv.getContext('2d'),tip=$('#tip'),list=$('#agentlist');
 const C={x:0,y:0},pk=[],rp=[],mouse={x:-999,y:-999};
 let W=0,Ht=0,T=0,last=0,spawn=2.4,lh=null,cur=null,tipKey='';
 A.forEach((a,i)=>{a.i=i;a.work=0;a.up=reduce});
 const st=(a,s)=>{const e=$('#st-'+a.id);if(e)e.textContent=s;a.btn.classList.toggle('on',s==='working')};
 A.forEach(a=>{const li=document.createElement('li');li.innerHTML=`<button type="button" class="agent-btn" style="--c:${a.c}"><span class="nm">${a.n} agent</span><span class="tl">${a.tools}</span><span class="st" id="st-${a.id}">idle</span></button>`;const b=li.firstChild;b.onmouseenter=b.onfocus=()=>lh=a;b.onmouseleave=b.onblur=()=>{if(lh===a)lh=null};b.onclick=()=>dispatch(a,true);list.append(li);a.btn=b});
 function layout(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;Ht=r.height;cv.width=W*d;cv.height=Ht*d;ctx.setTransform(d,0,0,d,0,0);C.x=W/2;C.y=Ht/2-8;
  const rx=Math.min(W/2-70,Ht*.62),ry=Math.min(Ht/2-60,Ht*.34);
  A.forEach((a,i)=>{const g=-Math.PI/2+i*2*Math.PI/A.length;a.hx=C.x+Math.cos(g)*rx;a.hy=C.y+Math.sin(g)*ry;if(a.x==null){a.x=a.hx;a.y=a.hy}});
  if(reduce)draw()}
 function arrive(a,task,note){a.task=task;a.work=1.8+Math.random()*1.4;st(a,'working');emit(a,note||task+'…')}
 function finish(a){st(a,'idle');emit(a,'done: '+a.task);if(reduce)return;pk.push({f:a,t:C,p:0,sp:.6,a,k:'res'});if(Math.random()<.4){const b=byId[HAND[a.id]];if(b&&b.work<=0)pk.push({f:a,t:b,p:0,sp:.5,a,k:'hand'})}}
 function dispatch(a,manual){const task=pick(a.t);
  if(reduce){a.task=task;st(a,'working');emit(a,(manual?'visitor dispatched: ':'')+task+'…');setTimeout(()=>{st(a,'idle');emit(a,'done: '+task)},1400);return}
  pk.push({f:C,t:a,p:0,sp:.6,a,k:'task',task,manual})}
 function update(dt){
  T+=dt;const sweep=(T*.9)%(Math.PI*2);
  A.forEach(a=>{if(!a.up&&T>a.i*.3+.4){a.up=true;emit(a,'agent online')}});
  spawn-=dt;if(spawn<=0&&T>2.4){spawn=.9+Math.random()*.9;const free=A.filter(x=>x.work<=0);if(free.length)dispatch(pick(free))}
  let mh=null,md=34;
  A.forEach(a=>{const tx=a.hx+Math.cos(T*.6+a.i*1.7)*9,ty=a.hy+Math.sin(T*.8+a.i*2.3)*9;
   const dx=mouse.x-a.x,dy=mouse.y-a.y,d=Math.hypot(dx,dy);let ox=0,oy=0;
   if(d<190){const k=(1-d/190)*.22;ox=dx*k;oy=dy*k}
   const e=Math.min(1,dt*6);a.x+=(tx+ox-a.x)*e;a.y+=(ty+oy-a.y)*e;
   if(d<md){md=d;mh=a}
   if(!reduce){const ang=(Math.atan2(a.y-C.y,a.x-C.x)+Math.PI*2)%(Math.PI*2);if((sweep-ang+Math.PI*2)%(Math.PI*2)<.12)a.flash=1;a.flash=Math.max(0,(a.flash||0)-dt*1.2)}
   if(a.work>0){a.work-=dt;if(a.work<=0)finish(a)}});
  cur=lh||mh;document.body.classList.toggle('hot-agent',!!mh);
  for(let i=pk.length-1;i>=0;i--){const q=pk[i];q.p+=dt*q.sp;if(q.p>=1){pk.splice(i,1);
   if(q.k==='task')arrive(q.t,q.task,q.manual?'visitor dispatched: '+q.task+'…':null);
   else if(q.k==='hand')arrive(q.t,'handoff from '+q.a.n,'picked up a handoff from '+q.a.n+'…')}}
  for(let i=rp.length-1;i>=0;i--){rp[i].r+=dt*170;if(rp[i].r>130)rp.splice(i,1)}
  if(cur){const key=cur.id+cur.work;if(key!==tipKey){tipKey=key;tip.innerHTML=`<b>${cur.n} agent</b><br>${cur.tools}<br><em>${cur.work>0?cur.task:'idle. Click to dispatch a task'}</em>`}
   tip.hidden=false;tip.style.transform=`translate(${Math.min(cur.x+28,W-240)}px,${Math.max(cur.y-26,6)}px)`}else{tip.hidden=true;tipKey=''}
 }
 function draw(){
  ctx.clearRect(0,0,W,Ht);ctx.textAlign='center';
  ctx.lineWidth=1;
  const R=Math.min(W,Ht)*.5*1.25,sw=reduce?-1.2:(T*.9)%(Math.PI*2);
  ctx.strokeStyle='#3DFF9A';
  [.35,.7,1].forEach(k=>{ctx.globalAlpha=.08;ctx.beginPath();ctx.arc(C.x,C.y,R*k,0,7);ctx.stroke()});
  for(let k=0;k<26;k++){const g=sw-k*.028;ctx.globalAlpha=(1-k/26)*.16;ctx.beginPath();ctx.moveTo(C.x,C.y);ctx.lineTo(C.x+Math.cos(g)*R,C.y+Math.sin(g)*R);ctx.stroke()}
  A.forEach(a=>{ctx.globalAlpha=.25;ctx.strokeStyle=a.c;ctx.beginPath();ctx.moveTo(C.x,C.y);ctx.lineTo(a.x,a.y);ctx.stroke();
   const b=A[(a.i+1)%A.length];ctx.globalAlpha=.1;ctx.strokeStyle='#E6F0EA';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});
  ctx.setLineDash([4,6]);A.forEach(a=>{const d=Math.hypot(mouse.x-a.x,mouse.y-a.y);if(d<230){ctx.globalAlpha=(1-d/230)*.6;ctx.strokeStyle=a.c;ctx.beginPath();ctx.moveTo(mouse.x,mouse.y);ctx.lineTo(a.x,a.y);ctx.stroke()}});ctx.setLineDash([]);
  rp.forEach(r=>{ctx.globalAlpha=1-r.r/130;ctx.strokeStyle='#3DFF9A';ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke()});
  pk.forEach(q=>{const x=q.f.x+(q.t.x-q.f.x)*q.p,y=q.f.y+(q.t.y-q.f.y)*q.p,p2=Math.max(0,q.p-.08),x2=q.f.x+(q.t.x-q.f.x)*p2,y2=q.f.y+(q.t.y-q.f.y)*p2;
   ctx.globalAlpha=.6;ctx.strokeStyle=q.a.c;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x,y);ctx.stroke();ctx.lineWidth=1;
   ctx.globalAlpha=1;ctx.fillStyle=q.a.c;ctx.shadowColor=q.a.c;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(x,y,q.k==='res'?3:4.5,0,7);ctx.fill();ctx.shadowBlur=0});
  A.forEach(a=>{const vis=reduce?1:Math.min(1,Math.max(0,(T-a.i*.3)/.5));if(vis<=0)return;const hot=a===cur,r=hot?26:22;
   ctx.globalAlpha=vis;ctx.fillStyle='#050706';ctx.strokeStyle=a.c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(a.x,a.y,r,0,7);ctx.fill();ctx.stroke();
   if(a.flash>0){ctx.globalAlpha=vis*a.flash*.6;ctx.beginPath();ctx.arc(a.x,a.y,r+10+(1-a.flash)*8,0,7);ctx.stroke();ctx.globalAlpha=vis}
   if(a.work>0){ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y,r+7,T*4,T*4+Math.PI*1.2);ctx.stroke()}
   ctx.lineWidth=1;ctx.fillStyle=a.c;ctx.font='700 14px Instrument Sans,system-ui,sans-serif';ctx.textBaseline='middle';ctx.fillText(a.n[0],a.x,a.y+1);
   ctx.fillStyle='#E6F0EA';ctx.font='500 12px Instrument Sans,system-ui,sans-serif';ctx.textBaseline='alphabetic';ctx.fillText(a.n,a.x,a.y+r+17)});
  const pul=reduce?0:Math.sin(T*2.2)*4;ctx.globalAlpha=.35;ctx.strokeStyle='#E6F0EA';ctx.beginPath();ctx.arc(C.x,C.y,40+pul,0,7);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle='#0A100D';ctx.strokeStyle='#E6F0EA';ctx.lineWidth=2;ctx.beginPath();ctx.arc(C.x,C.y,34,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#E6F0EA';ctx.font='700 13px Instrument Sans,system-ui,sans-serif';ctx.textBaseline='middle';ctx.fillText('Hannan',C.x,C.y);
  ctx.globalAlpha=1}
 const rel=e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top};
 cv.addEventListener('pointermove',rel);
 cv.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-999});
 cv.addEventListener('pointerdown',e=>{rel(e);if(reduce){let m=null,md=40;A.forEach(a=>{const d=Math.hypot(mouse.x-a.x,mouse.y-a.y);if(d<md){md=d;m=a}});if(m)dispatch(m,true);return}
  update(0);if(cur)dispatch(cur,true);else{rp.push({x:mouse.x,y:mouse.y,r:0});const free=A.filter(x=>x.work<=0);dispatch(pick(free.length?free:A))}});
 new ResizeObserver(layout).observe(cv);layout();
 if(reduce){A.forEach(a=>emit(a,'agent online'));draw()}
 else{(function f(t){const dt=Math.min((t-last)/1000||0,.05);last=t;update(dt);draw();requestAnimationFrame(f)})(0)}
}

/* other pages: floating agent dock */
if(document.body.dataset.page!=='home'){
 const d=document.createElement('aside');d.className='dock';d.setAttribute('aria-label','Agent activity (simulated)');
 d.innerHTML='<button type="button" class="dk-h" aria-expanded="true">Agents online <span>simulated</span></button><ul></ul>';
 const ul=$('ul',d),rows=A.slice(0,3).map((a,i)=>{const li=document.createElement('li');li.innerHTML=`<i style="background:${a.c}"></i><span><b>${a.n}</b> <em></em></span>`;ul.append(li);return li});
 const setRow=(li,a)=>{$('i',li).style.background=a.c;$('b',li).textContent=a.n;$('em',li).textContent=pick(a.t)+'…'};
 const shuffled=[...A].sort(()=>Math.random()-.5);rows.forEach((li,i)=>setRow(li,shuffled[i]));
 const btn=$('button',d);btn.onclick=()=>{const m=d.classList.toggle('min');btn.setAttribute('aria-expanded',!m)};
 if(innerWidth<640)btn.click();
 document.body.append(d);
 if(!reduce)setInterval(()=>{if(document.hidden)return;const li=pick(rows);setRow(li,pick(A));li.classList.add('flash');setTimeout(()=>li.classList.remove('flash'),700)},2600);
}

/* skills: each agent cycles through tasks */
$$('[data-tasks]').forEach(el=>{const t=el.dataset.tasks.split('|');let i=0;el.textContent=t[0]+'…';
 if(!reduce)setInterval(()=>{if(document.hidden)return;i=(i+1)%t.length;el.textContent=t[i]+'…'},3000+Math.random()*1500)});

/* contact: dispatch animation, then open the email app */
const f=$('#contact-form');
if(f)f.addEventListener('submit',e=>{e.preventDefault();const out=$('#dispatch');out.textContent='';
 const name=f.name.value.trim(),mail=f.email.value.trim(),msg=f.message.value.trim();
 const steps=['Drafting your message','Addressing it to Hannan','Opening your email app'];let i=0;
 const next=()=>{if(i<steps.length){const li=document.createElement('li');li.textContent=steps[i++];out.append(li);setTimeout(next,reduce?0:600)}
  else location.href=`mailto:${f.dataset.to}?subject=${encodeURIComponent('Message from '+name)}&body=${encodeURIComponent(msg+'\n\n'+name+' <'+mail+'>')}`};
 next()});
})();
