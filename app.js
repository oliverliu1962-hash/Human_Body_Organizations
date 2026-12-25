{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let zh=false;try{zh=localStorage.getItem('hbo-lang')==='zh'}catch{}
const T=(e,z)=>zh?z:e;
const SYS={muscle:['Muscles','肌肉'],bone:['Bones','骨骼'],organ:['Organs','臟器'],nerve:['Brain and nerves','腦與神經'],vessel:['Vessels','血管'],tissue:['Ligaments, tendons','韌帶肌腱'],skin:['Skin','皮膚'],points:['Acupoints','穴位']};
const show={skin:false,muscle:true,bone:true,organ:true,nerve:true,vessel:true,tissue:true,points:true};
const EL={Wood:['木','LR'],Fire:['火','HT'],Earth:['土','SP'],Metal:['金','LU'],Water:['水','KI'],Extra:['奇經','']};
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" stroke="currentColor" stroke-width="2" fill-rule="evenodd"/></svg>';
let D,parts={},pts={},mers={},sel=null,mer=null;

/* ---------- 3D ---------- */
THREE.ColorManagement.legacyMode=false;
const stage=$('#stage'),lab=$('#lab');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;
stage.prepend(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,20,9000);
S.add(new THREE.HemisphereLight(0xfff4ee,0x6a3a3c,.95));
const key=new THREE.DirectionalLight(0xffffff,.75);cam.add(key);key.position.set(-.5,.9,1);S.add(cam);
const ctl=new THREE.OrbitControls(cam,R.domElement);ctl.enableDamping=false;ctl.minDistance=120;ctl.maxDistance=5200;ctl.zoomSpeed=1.1;
const V=p=>new THREE.Vector3(p[0],p[2]-820,-p[1]-90);          // data (x, y front-, z up) -> scene
const mesh={},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let dirty=true,fly=null;const draw=()=>{dirty=true};ctl.addEventListener('change',draw);
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
const sizeWatch=new ResizeObserver(size);sizeWatch.observe(stage);
(function loop(t){requestAnimationFrame(loop);
  if(fly){const k=Math.min(1,(t-fly.t)/fly.d),e=k<.5?2*k*k:1-2*(1-k)*(1-k);
    ctl.target.lerpVectors(fly.a,fly.b,e);const r=fly.r0+(fly.r1-fly.r0)*e,th=fly.h0+(fly.h1-fly.h0)*e,ph=fly.p0+(fly.p1-fly.p0)*e;
    cam.position.setFromSphericalCoords(r,ph,th).add(ctl.target);if(k>=1)fly=null;ctl.update();dirty=true}
  if(dirty){dirty=false;R.render(S,cam);labels()}
})(0);
function goTo(c,r,az,ph=Math.PI/2-.04){const s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));
  let h=az*Math.PI/180;while(h-s.theta>Math.PI)h-=2*Math.PI;while(h-s.theta<-Math.PI)h+=2*Math.PI;
  fly={t:performance.now(),d:calm?1:750,a:ctl.target.clone(),b:c,r0:s.radius,r1:r,h0:s.theta,h1:h,p0:s.phi,p1:ph}}
const fit=(w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t,w/2/t/cam.aspect)*1.18};
const whole=az=>goTo(new THREE.Vector3(0,-10,0),fit(700,1720),az);
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer)};
const ORG={heart:'#c8323c',lungs:'#e59a97',trachea:'#dcd3c4',larynx:'#e4d9c6',esophagus:'#d08a72',stomach:'#dd8f7c',duodenum:'#e0a070',small_intestine:'#e8a58e',colon:'#c98068',appendix:'#d9563f',rectum:'#b86f5c',liver:'#8d3a2e',gallbladder:'#5f8f3e',spleen:'#7c3350',pancreas:'#e6bf78',kidneys:'#9c3f35',adrenals:'#e2b14e',ureters:'#e0c48a',bladder:'#e3b48a',prostate:'#c99073',testes:'#dcb7a2',thymus:'#dba7a0',eyes:'#f4f4f2',ears:'#e3b79f',vena_cava:'#3f63a8',jugular:'#3f63a8'};
function color(p){const n=[...p.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
  if(p.s==='muscle')return new THREE.Color().setHSL(.004+(n%5)*.004,.56,.345+(n%7)*.017);
  return new THREE.Color(ORG[p.id]||{bone:'#ead9b8',nerve:'#e8c96a',vessel:'#c4303c',tissue:'#efe6d2'}[p.s]||'#d9a')}
function addMesh(e){const q=b64(e.v),n=q.length/3,a=new Float32Array(q.length),k=1700/65535;
  for(let i=0;i<n;i++){a[3*i]=q[3*i]*k-340;a[3*i+1]=q[3*i+2]*k-20-820;a[3*i+2]=-(q[3*i+1]*k-250)-90}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setIndex(new THREE.BufferAttribute(b64(e.i),1));g.computeVertexNormals();g.computeBoundingSphere();
  const p=parts[e.id],m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:p?color(p):0xdca88c,roughness:.62,metalness:0,side:THREE.DoubleSide}));
  if(p&&(p.s==='tissue')){m.material.polygonOffset=true;m.material.polygonOffsetFactor=-1}
  m.userData={id:e.id,sys:p?p.s:'skin',c:m.material.color.clone()};mesh[e.id]=m;S.add(m)}
/* points and lines */
let ptMesh,ptList=[],lineM={};
function buildPoints(lines){
  for(const p of D.points){ptList.push([p.c,V(p.p)]);if(p.q)ptList.push([p.c,V(p.q)])}
  ptMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9),new THREE.MeshBasicMaterial(),ptList.length);S.add(ptMesh);
  for(const l of lines){const P=[];for(let i=0;i<l.p.length;i+=3)P.push(V(l.p.slice(i,i+3)));
    const path=new THREE.CurvePath();for(let i=1;i<P.length;i++)if(P[i].distanceTo(P[i-1])>.3)path.add(new THREE.LineCurve3(P[i-1],P[i]));
    const g=new THREE.TubeGeometry(path,Math.min(700,P.length*2),1.9,5),m=new THREE.Mesh(g,lineM[l.m]||(lineM[l.m]=new THREE.MeshBasicMaterial({transparent:true})));
    m.userData={line:l.m};S.add(m);(lineM[l.m].list||(lineM[l.m].list=[])).push(m)}
}
function paint(){
  const s=sel&&parts[sel],p=sel&&pts[sel],lay=p?p.k:null,active=mer||(p&&p.m);
  const ghost=s&&s.vis<.25||s&&!['muscle','bone','tissue'].includes(s.s);
  const bare=!show.muscle&&!show.bone&&(s||!show.skin); // nothing left to show where we are: keep a faint body
  for(const id in mesh){const m=mesh[id],M=m.material,u=m.userData,me=id===sel||(sel&&s&&s.id===id);
    let on=show[u.sys],op=1;
    if(id==='ears'&&show.skin)on=true;
    if(u.sys==='skin'&&s){on=false}
    if(id==='testes')on=on&&sel==='spermatic';
    if(me)on=true;else if(s){const same=u.sys==='bone';
      if(ghost){op=same?.22:.09;if(!['muscle','bone','skin'].includes(u.sys))op=s.s===u.sys?.5:0;if(u.sys==='tissue')op=0}
      else M.dim=1}
    if(bare&&!me){if(u.sys==='bone'){on=true;op=.3}else if(u.sys==='skin'){on=true;op=.13}}
    m.visible=on&&op>0;M.transparent=op<1;M.opacity=op;M.depthWrite=op===1;m.renderOrder=op<1?2:0;
    M.color.copy(u.c);
    if(me)M.color.lerp(new THREE.Color('#ffd23f'),s.s==='bone'?.55:.62);else if(s&&!ghost)M.color.lerp(new THREE.Color('#6e4a48'),.42);
    M.emissive.set(me?0x4a2a00:0);M.needsUpdate=true}
  if(ptMesh){const on=show.points,o=new THREE.Object3D(),c=new THREE.Color();ptMesh.visible=on;
    const over=s?new Set(s.x):null;
    ptList.forEach(([k,v],i)=>{const q=pts[k],me=k===sel,hot=active?q.m===active:over?over.has(k):false;
      o.position.copy(v);o.scale.setScalar(me?6.500:hot?(mer?6:4.2):active||over?1.700:2.6);o.updateMatrix();ptMesh.setMatrixAt(i,o.matrix);
      ptMesh.setColorAt(i,me?c.set('#ffd23f'):c.set(mers[q.m].col).lerp(new THREE.Color('#fff'),show.skin?.05:hot?.6:.4))});
    ptMesh.instanceMatrix.needsUpdate=true;ptMesh.instanceColor.needsUpdate=true;
    for(const m in lineM)for(const l of lineM[m].list){l.visible=on&&(!active||m===active)&&!(over&&!active);l.material.opacity=active?1:.6;l.material.color.set(mers[m].col).lerp(new THREE.Color('#fff'),show.skin?0:.45)}}
  draw()}
function labels(){if(!D||!ptMesh)return;const w=stage.clientWidth,h=stage.clientHeight,active=mer||(pts[sel]&&pts[sel].m),over=parts[sel]&&new Set(parts[sel].x);let out='',used=[];
  if(show.points&&(active||over)){const v=new THREE.Vector3(),n=new THREE.Vector3();
    const L=ptList.filter(([k])=>active?pts[k].m===active:over.has(k)).sort((a,b)=>(b[0]===sel)-(a[0]===sel));
    const seen={};
    for(const [k,p] of L){const q=pts[k],side=seen[k]=(seen[k]||0)+1;n.set(q.n[0]*(side===2||p.x<-1&&q.p[0]>1?-1:1),q.n[2],-q.n[1]);
      const away=n.dot(v.copy(cam.position).sub(p).normalize())<.12;if(away&&!(k===sel&&side===1))continue;
      v.copy(p).project(cam);const x=(v.x+1)/2*w,y=(1-v.y)/2*h;if(x<4||y<4||x>w-46||y>h-12||v.z>1)continue;
      const t=(zh?q.z:q.c)+(away?T(' (other side)','（在另一側）'):''),tw=zh?t.length*13+10:t.length*8+10;
      if(used.some(u=>x+8<u[0]+u[2]&&x+8+tw>u[0]&&Math.abs(y-u[1])<19))continue;used.push([x+8,y,tw]);
      out+=`<i style="transform:translate(${(x+8).toFixed(0)}px,${(y-9).toFixed(0)}px)${k===sel?';background:#ffd23f;color:#2a1014':''}">${t}</i>`;if(used.length>60)break}}
  lab.innerHTML=out}
/* tapping */
let down=null;const ray=new THREE.Raycaster();
R.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,e.timeStamp];fly=null});
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7||e.timeStamp-down[2]>600)return;
  const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  ray.setFromCamera({x:x/b.width*2-1,y:1-y/b.height*2},cam);
  const hit=ray.intersectObjects(Object.values(mesh).filter(m=>m.visible&&m.material.opacity>.4),false)[0];
  let best=null,bd=e.pointerType==='touch'?20:13;const v=new THREE.Vector3();
  if(show.points)for(const [k,p] of ptList){v.copy(p).project(cam);const d=Math.hypot((v.x+1)/2*b.width-x,(1-v.y)/2*b.height-y);
    if(d<bd&&(!hit||p.distanceTo(cam.position)<hit.distance+14)){bd=d;best=k}}
  if(best)pick(best,1);else if(hit&&hit.object.userData.id!=='skin')pick(hit.object.userData.id,1);
  else if(!hit&&(sel||mer)){sel=mer=null;detail();paint()}});

/* ---------- sound ---------- */
const au=new Audio(),clips={};let loading;
const getClips=()=>loading||(loading=Promise.all(['audio-names.json','audio-points.json'].map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.json()).then(a=>a.forEach(x=>clips[x.id]=x)))).catch(()=>{loading=null}));
async function say(id,l){if(!clips[id])await getClips();const c=clips[id]&&clips[id][l];if(!c)return;au.src='data:audio/mpeg;base64,'+c;au.play().catch(()=>{})}
const sayBtn=(id,l,t)=>`<button class="say" data-say="${id}" data-l="${l}">${ICON}${t}</button>`;

/* ---------- panel ---------- */
const chip=k=>{if(k[0]==='m'&&mers[k.slice(1)]){const m=mers[k.slice(1)];return `<button class="chip p" data-m="${m.c}">${T(m.e,m.z)}</button>`}
  if(pts[k])return `<button class="chip p" data-id="${k}">${k} ${T(pts[k].r,pts[k].z)}</button>`;
  const p=parts[k];return p?`<button class="chip" data-id="${k}">${zh?p.z.replace(/（.*/,''):p.e}</button>`:''};
const chips=a=>`<div class="row">${a.map(chip).join('')}</div>`;
const sec=(e,z,a)=>a&&a.length?`<h3>${T(e,z)}</h3>${chips(a)}`:'';
function detail(){$('#back').hidden=!(sel||mer);const d=$('#detail'),nm=$('#name'),E=$('#sayE'),Z=$('#sayZ');
  const p=parts[sel],q=pts[sel],m=mers[mer||(q&&q.m)];E.hidden=Z.hidden=!(p||q||mer);
  const set=(b,id,l,t)=>{b.innerHTML=ICON+t;b.dataset.say=id;b.dataset.l=l};
  if(p){nm.innerHTML=`<b>${T(p.e,p.z)}</b><span>${T('',p.e)}</span>`;set(E,p.id,'en',T('Hear English','聽英文'));set(Z,p.id,'zh',T('Hear Chinese','聽中文'));
    const rel=new Set(p.w);D.parts.forEach(o=>o.w.includes(p.id)&&rel.add(o.id));const opp=new Set(p.o);D.parts.forEach(o=>o.o.includes(p.id)&&opp.add(o.id));opp.forEach(x=>rel.delete(x));
    d.innerHTML=`<h2>${T(p.e,p.z)}</h2><p class="sub">${T('',p.e+'　')}${T(...SYS[p.s])}</p><dl><dt>${T('Where','位置')}</dt><dd>${T(p.a,p.za)}</dd><dt>${T('Job','功能')}</dt><dd>${T(p.d,p.zd)}</dd>${p.v?`<dt>${T('Nerve','神經')}</dt><dd>${T(p.v,p.zv)}</dd>`:''}</dl>
    ${(zh?p.zt:p.t)?`<div class="note">${T(p.t,p.zt)}</div>`:''}
    ${p.m?`<h3>${T('In Chinese medicine','中醫對應')}</h3><p>${T(mers[p.m].f,mers[p.m].zf)}</p>${chips(['m'+p.m])}`:''}
    ${sec(p.s==='muscle'?'Works with':'Connected to',p.s==='muscle'?'協同':'相關部位',[...rel])}${sec('Pulls against','拮抗',[...opp])}${sec('Acupoints over it','其上的穴位',p.x)}
    <p><a href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(p.e.replace(/\(.*?\)/g,'')+' anatomy')}">${T('Photos and drawings on Wikimedia Commons','在 Wikimedia Commons 看照片與圖解')}</a></p>`}
  else if(q){nm.innerHTML=`<b>${q.c} ${T(q.r,q.z)}</b><span>${q.y}</span>`;E.hidden=true;set(Z,q.c,'zh',T('Hear Chinese','聽中文'));
    const i=+q.c.replace(/\D/g,'');
    d.innerHTML=`<h2>${q.c} ${T(q.r,q.z)}</h2><p class="sub">${q.y}　${T(m.e,m.z)}</p>${q.w.length?`<div class="warn">${q.w.map(w=>`<div>${T(w,WZ[w]||w)}</div>`).join('')}</div>`:''}
    <dl><dt>${T('Where','定位')}</dt><dd>${T(q.e,q.l)}</dd>${q.t.length?`<dt>${T('Class','特定穴')}</dt><dd>${q.t.map(x=>zh?(x.match(/[\u4e00-\u9fff]+/g)||[x]).join(' '):x.replace(/ ?[\u4e00-\u9fff]+/g,'')).join('<br>')}</dd>`:''}</dl>
    ${q.k.length?`<h3>${T('Layers under this point, skin to deep','穴位下的層次，由淺到深')}</h3><div class="stack">${q.k.map((k,n)=>`<button data-id="${k}" style="background:${parts[k].s==='bone'?'#8a6f3f':`hsl(355 ${58-n*5}% ${42-n*5}%)`}">${T(parts[k].e,parts[k].z)}</button>`).join('')}</div>`:`<p class="sub">${T('Skin over thin tissue here; no large muscle in the model.','此處皮下組織薄，模型中沒有較大的肌肉。')}</p>`}
    ${sec('On the same meridian','同一經脈',[pts[q.m+(i-1)]&&q.m+(i-1),pts[q.m+(i+1)]&&q.m+(i+1),'m'+q.m].filter(Boolean))}`}
  else if(mer){nm.innerHTML=`<b>${T(m.e,m.z)}</b><span>${T('',m.e)}</span>`;set(E,'m'+m.c,'en',T('Hear English','聽英文'));set(Z,'m'+m.c,'zh',T('Hear Chinese','聽中文'));d.innerHTML=''}
  else{nm.innerHTML=`<span>${T('Tap any part or point','點選任何部位或穴位')}</span>`;d.innerHTML=''}
  merDetail()}
function merDetail(){const m=mers[mer||(pts[sel]&&pts[sel].m)];const h=new Date().getHours(),now=D.meridians.slice(0,12).find(x=>{const s=+x.h.slice(0,2);return h===s||h===(s+1)%24});
  $('#clock').innerHTML=D.meridians.slice(0,12).map(x=>`<button data-m="${x.c}" class="${x===now?'now':''}" style="background:${x.col}" aria-label="${T(x.e,x.z)} ${x.h}"><span>${x.c}<br>${x.h.slice(0,2)}</span></button>`).join('');
  $('#mdet').innerHTML=(m?`<h2>${T(m.e,m.z)}</h2><p class="sub">${T('',m.e+'　')}${m.h?m.h+T(' h',' 時'):''}</p><div class="row">${sayBtn('m'+m.c,'en',T('Hear English','聽英文'))}${sayBtn('m'+m.c,'zh',T('Hear Chinese','聽中文'))}</div>
   <dl><dt>${T('Path','循行')}</dt><dd>${T(m.path,m.zp)}</dd><dt>${T('Role','功能')}</dt><dd>${T(m.f,m.zf)}</dd><dt>${T('Phase','五行')}</dt><dd>${T(m.el==='Extra'?'Extraordinary vessel':m.el,EL[m.el][0])}</dd></dl>
   ${sec(m.h?'Paired with':'Partner','相表裡',['m'+m.pair])}
   ${D.parts.filter(p=>p.m===m.c).length?sec('Western organs linked to it','對應的西醫器官',D.parts.filter(p=>p.m===m.c).map(p=>p.id)):''}
   <h3>${T('Points','穴位')} (${D.points.filter(p=>p.m===m.c).length})</h3>${chips(D.points.filter(p=>p.m===m.c).map(p=>p.c))}`:'')
   +`<h3>${T('All 14 meridians','十四經')}</h3><div class="list">${D.meridians.map(x=>`<button data-m="${x.c}"><i class="dot" style="background:${x.col}"></i><b>${x.c}</b><span>${T(x.e,x.z)}</span></button>`).join('')}</div>`}
function pick(id,speak){if(mers[id.slice(1)]&&id[0]==='m')return trace(id.slice(1),speak);if(!parts[id]&&!pts[id])return;sel=id;mer=null;tab('find',1);detail();$('#body').scrollTop=0;
  const p=parts[id],q=pts[id];
  if(p){if(show.skin){show.skin=false;layers()}const b=p.b,c=V([(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2]),side=p.az%180===90;
    goTo(c,Math.max(260,fit((side?b[4]-b[1]:b[3]-b[0])+60,b[5]-b[2]+110)*1.12),p.az)}
  else{if(!show.points){show.points=true;layers()}goTo(V(q.p),620,q.v[0],q.v[1]*Math.PI/180)}
  paint();if(speak)say(id,q||zh?'zh':'en');try{history.replaceState(null,'','#'+id.replace(/_/g,'-'))}catch{}}
function refocus(){const id=sel,m=mer;if(id)pick(id);else if(m)trace(m)}
function trace(m,speak){mer=m;sel=null;show.points=show.skin=true;layers();detail();const f={BL:180,DU:180,SI:180,TE:150,GB:80,LI:35,LR:0};whole(f[m]??0);paint();if(speak)say('m'+m,zh?'zh':'en')}
function tab(t,keep){$$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));['find','mer','care','myst'].forEach(x=>$('#'+x).hidden=x!==t);if(!keep)$('#body').scrollTop=0}
function layers(){$('#layers').innerHTML=['skin','muscle','bone','organ','nerve','vessel','tissue','points'].map(k=>`<button data-layer="${k}" aria-pressed="${show[k]}">${T({nerve:"Nerves",tissue:"Ligaments",points:"Points"}[k]||SYS[k][0],SYS[k][1])}</button>`).join('')}
function search(){const s=$('#q').value.trim().toLowerCase().replace(/\s+/g,' ');const n=s.replace(/ /g,''),plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ /g,'').toLowerCase();
  const A=D.parts.filter(p=>!s||(p.e+p.z+SYS[p.s].join('')).toLowerCase().includes(s)),B=s?D.points.filter(p=>p.c.toLowerCase()===n||p.c.toLowerCase().startsWith(n)&&n.length>1||p.z.includes(n)||n.length>2&&plain(p.y).includes(n)):[];
  const row=(id,a,b,c)=>`<button data-id="${id}"><i class="dot" style="background:${c}"></i><span>${a}</span><span class="sub">${b}</span></button>`;
  const P=B.slice(0,70).map(p=>row(p.c,p.c+' '+T(p.r,p.z),p.y,mers[p.m].col)).join('');
  let Q='';for(const k of['muscle','bone','organ','nerve','vessel','tissue']){const a=A.filter(p=>p.s===k);if(a.length)Q+=`<h3>${T(...SYS[k])} (${a.length})</h3>`+a.map(p=>row(p.id,T(p.e,p.z),T('',p.e),'#'+color(p).getHexString())).join('')}
  $('#res').innerHTML=(P+Q)||`<p>${T('Nothing found. Try a shorter word, a code such as LI4.','找不到，請試較短的詞、代號（如 LI4）或中文名稱。')}</p>`}
function mystery(){$('#myst').innerHTML=MYSTERIES.map(m=>`<article><h3>${T(m.e,m.z)}</h3><div class="two"><p><b>${T('Old idea','古人的說法')}</b><br>${T(m.o,m.oz)}</p><p><b>${T('What science sees','科學怎麼看')}</b><br>${T(m.n,m.nz)}</p></div><p><b>${T('Where they meet:','兩者的交會：')}</b> ${T(m.v,m.vz)}</p>${chips(m.g.split(','))}</article>`).join('')
  +`<article><h3>${T('Eight misprints on a common wall chart','常見掛圖上的八處誤植')}</h3><p>${T('One printed table of common body points gives these locations. They differ from the WHO standard.','一張印刷的《常用體穴參考表》有以下位置與世界衛生組織標準不同。')}</p><table><tr><th>${T('Point','穴位')}</th><th>${T('Chart says','掛圖寫')}</th><th>${T('Standard','標準')}</th></tr>${CHART.map(c=>`<tr><td><button class="chip p" data-id="${c[0]}">${c[0]} ${T(pts[c[0]].r,c[1])}</button></td><td>${T(c[2],c[3])}</td><td><b>${T(c[4],c[5])}</b></td></tr>`).join('')}</table></article>`}
function lang(){$('#q').placeholder=T('soleus, heart, ST36, zusanli','比目魚肌、心、ST36、足三里');document.documentElement.lang=zh?'zh-Hant':'en';$('#lang').innerHTML=`<span class="${zh?'':'on'}">English</span><span class="${zh?'on':''}">中文</span>`;$('#lang').setAttribute('aria-label',T('Page language: English. Switch to Chinese','頁面語言：中文，切換為英文'));if(!D)return;layers();detail();search();mystery();$$('[data-go]').forEach(e=>e.innerHTML=e.dataset.go.split(',').map(chip).join(''));draw()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.say)say(d.say,d.l);else if(b.id==='lang'){zh=!zh;try{localStorage.setItem('hbo-lang',zh?'zh':'en')}catch{}lang()}
  else if(d.t)tab(d.t);else if(d.v)d.v==='all'?(sel=mer=null,detail(),paint(),whole(0)):goTo(ctl.target.clone(),cam.position.distanceTo(ctl.target),+d.v);
  else if(!D)return;else if(b.id==='back')refocus();else if(d.layer){show[d.layer]=!show[d.layer];if(d.layer==='skin'&&show.skin&&parts[sel]){sel=null;detail()}layers();paint()}
  else if(d.id)pick(d.id,1);else if(d.m){tab('mer');trace(d.m,1)}});
$('#q').addEventListener('input',()=>D&&search());

/* ---------- loading ---------- */
const SIZE={"atlas.json": 196728, "lines.json": 55584, "mesh-muscle.json": 3143205, "mesh-bone.json": 1392133, "mesh-skin.json": 408391, "mesh-inner.json": 1433717};let got=0;const total=Object.values(SIZE).reduce((a,b)=>a+b);
async function get(f){const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw Error(f);const rd=r.body.getReader(),ch=[];for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;$('#pct').textContent=Math.min(99,Math.round(got/total*100))+'%'}
  return JSON.parse(await new Blob(ch).text())}
(async()=>{lang();size();cam.position.set(0,0,4200);try{
  D=await get('atlas.json');D.parts.forEach(p=>parts[p.id]=p);D.points.forEach(p=>pts[p.c]=p);D.meridians.forEach(m=>mers[m.c]=m);lang();
  whole(0);const L=get('lines.json');
  for(const f of['mesh-muscle.json','mesh-bone.json','mesh-skin.json','mesh-inner.json']){(await get(f)).forEach(addMesh);if(f==='mesh-muscle.json')buildPoints(await L);paint()}
  $('#load').hidden=true;const h=decodeURIComponent(location.hash.slice(1)).replace(/-/g,'_');if(!sel&&!mer)pick(parts[h]||pts[h]?h:'soleus');
  getClips()}catch(err){$('#load').textContent=T('The body could not load. Check the connection and reload the page.','無法載入人體，請檢查網路後重新整理。');console.error(err)}})();
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1).replace(/-/g,'_');if(D&&h!==sel)pick(h)});
}
