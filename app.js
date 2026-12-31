{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Languages. English and Chinese are in the data; every other language is a file lang-xx.json that maps an English text to its translation.
const LANGS={en:['English','en'],zh:['中文','zh-Hant'],de:['Deutsch','de'],nl:['Nederlands','nl'],es:['Español','es'],fr:['Français','fr'],it:['Italiano','it'],pt:['Português','pt-PT'],ja:['日本語','ja'],ko:['한국어','ko']},DICT={};
let L='en';try{const q=new URLSearchParams(location.search).get('lang'),s=q||localStorage.getItem('hbo-lang')||(navigator.language||'').slice(0,2);if(LANGS[s])L=s}catch{}
let zh=L==='zh';const own=()=>!zh&&L!=='en';
const MISS=window.MISS=new Set();
// English beside the other languages. BI is true only while page text is being built.
// EN is the reader's choice with the "+ English" button: null = not chosen yet, then only the pages about the senses show it
let BI=false,EN=null;try{EN={1:true,0:false}[localStorage.getItem('hbo-en')]??null}catch{}
const both=page=>L!=='en'&&(EN===null?!!page:EN),plain_=e=>{const c=e.cloneNode(true);c.querySelectorAll('.tr').forEach(x=>x.remove());return c.textContent.trim()};const HAN=/[\u3400-\u9fff]/,tr_=e=>BI&&e&&e.trim().length>1&&!/^[\d.,]+ ?[mµ]?g$/.test(e)?` <span class="tr" lang="en">${e}</span>`:'';
const T=(e,z)=>{if(zh)return z===undefined?e:BI&&!e?'':BI&&HAN.test(z)&&!HAN.test(e)?z+tr_(e):z;if(L==='en'||!e||!/[a-z]/i.test(e))return e;const d=DICT[L];if(d&&e in d)return d[e]+(d[e].toLowerCase()===e.toLowerCase()?'':tr_(e));if(d)MISS.add(e);return e};
const T0=(e,z)=>{const b=BI;BI=false;const t=T(e,z);BI=b;return t}; // one language only
const N=(e,z)=>{const n=zh?z:(DICT[L]&&DICT[L].__n||{})[z];return n?n+tr_(e):e},N0=(e,z)=>{const b=BI;BI=false;const t=N(e,z);BI=b;return t}; // point names: pinyin, or the Chinese, Japanese and Korean name
const SYS={muscle:['Muscles','肌肉'],bone:['Bones','骨骼'],organ:['Organs','臟器'],gland:['Glands','腺體'],nerve:['Brain and nerves','腦與神經'],vessel:['Vessels','血管'],tissue:['Ligaments, tendons','韌帶肌腱'],skin:['Skin','皮膚'],points:['Acupoints','穴位']};
const SUBS=['muscle','bone','organ','gland','nerve','vessel','tissue','points'];
// where the reader is: t = page, sub = chosen subject, sel = chosen part or point, mer = chosen meridian
let at={t:'find',sub:null,sel:null,mer:null,it:null,top:null,y:0},trail=[];
// systems, hormones and enzymes, nutrients: each has a list page and one page per item (at.it)
const TAB={sys:[SYSTEMS,'Systems','身體系統'],chem:[CHEM,'Hormones & enzymes','荷爾蒙與酵素'],nutr:[NUTR,'Nutrients','營養素'],neuro:[NEURO,'Neuroscience','腦科學'],close:[CLOSE,'Eyes, ears, mouth, nose, abdomen, anus','眼耳口鼻腹肛']},items={};
for(const t in TAB)TAB[t][0].forEach(x=>items[x.id]={...x,tab:t,kind:t==='neuro'?['Neuroscience','腦科學']:t==='sys'?['Body system','身體系統']:t==='close'?['Close-up drawing','特寫圖']:t==='nutr'?{vit:['Vitamin','維生素'],min:['Mineral','礦物質'],oth:['Nutrient','營養素']}[x.g]:x.id[0]==='h'?['Hormone','荷爾蒙']:['Enzyme','酵素']});
for(const d of CLOSE)d.p.forEach((k,i)=>{const [e,z,j,jz]=CPART[k];items[k]={id:k,e,z,j,jz,no:i+1,of:d.id,tab:'close',kind:[d.e,d.z]}});
const ALLG=[...new Set([...GLANDS.endo,...GLANDS.exo])],FEM=new Set(['uterus','ovaries','fallopian','cervix','vagina','vulva']),MALE=new Set(['penis','urethra_m','epididymis','seminal','testes']),SHY=new Set([...FEM,...MALE,'lymph_nodes']); // SHY: drawn only when asked for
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
// the reset button appears only once the reader has moved the picture
let hand=false;const moved=on=>{$('#back').hidden=!on};ctl.addEventListener('start',()=>{hand=true});ctl.addEventListener('end',()=>{hand=false});ctl.addEventListener('change',()=>{if(hand)moved(true)});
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
const ORG={heart:'#c8323c',lungs:'#e59a97',trachea:'#dcd3c4',larynx:'#e4d9c6',esophagus:'#d08a72',stomach:'#dd8f7c',duodenum:'#e0a070',small_intestine:'#e8a58e',colon:'#c98068',appendix:'#d9563f',rectum:'#b86f5c',liver:'#8d3a2e',gallbladder:'#5f8f3e',spleen:'#7c3350',pancreas:'#e6bf78',kidneys:'#9c3f35',adrenals:'#e2b14e',ureters:'#e0c48a',bladder:'#e3b48a',prostate:'#c99073',testes:'#dcb7a2',thymus:'#dba7a0',eyes:'#f4f4f2',ears:'#e3b79f',vena_cava:'#3f63a8',jugular:'#3f63a8',thyroid:'#d0604f',parathyroid:'#f0c850',salivary:'#eaa58c',lacrimal:'#8fc3d8',ovaries:'#ecc9a0',uterus:'#d5857f',fallopian:'#e8a48e',cervix:'#b9585f',vagina:'#e3a0a0',vulva:'#dba08f',penis:'#dba08f',urethra_m:'#e8d08a',epididymis:'#c98a6a',seminal:'#e3b06a',lymph_nodes:'#9ac46e'};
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
// inner parts whose box lies within 20 mm of the chosen one
function nearby(id){const m=mesh[id];if(!m)return new Set();const box=o=>{const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox};
  const b=box(m).clone().expandByScalar(20),s=parts[id].s,ok=s==='organ'||s==='gland'?['organ','gland']:s==='vessel'?['organ','vessel']:['nerve'];
  return new Set(Object.values(mesh).filter(o=>o!==m&&!SHY.has(o.userData.id)&&!(FEM.has(id)&&o.userData.id==='prostate')&&ok.includes(o.userData.sys)&&(s!=='vessel'||o.userData.sys==='vessel'||['heart','kidneys'].includes(o.userData.id))&&b.intersectsBox(box(o))).map(o=>o.userData.id).concat(parts[id].w.filter(k=>SHY.has(k)&&mesh[k])))}
// what an item shows: main parts, parts it acts on, and a whole layer
function shows(x){if(x.tab==='close')return{m:[],t:[],l:''};if(x.tab==='sys')return{m:x.all?[]:x.a||[],t:[],l:x.all||(x.b?'marrow':'')};
  if(x.tab==='neuro')return{m:x.m,t:x.t,l:''};
  if(x.tab==='nutr')return{m:x.to,t:[],l:x.bone?'bone':x.mus?'muscle':x.skin?'skin':''};
  return{m:x.f||[],t:(x.to||[]).filter(k=>!(x.f||[]).includes(k)),l:x.mu?'muscle':''}}
function paintItem(){const x=items[at.it],v=x&&shows(x),M_=new Set(x?v.m:ALLG),T_=new Set(x?v.t:[]),solid=x&&(v.l==='skin'||!v.l&&![...M_,...T_].some(k=>mesh[k])),gold=x&&(x.tab!=='sys'||x.y);
  for(const id in mesh){const m=mesh[id],M=m.material,u=m.userData,me=M_.has(id),tg=T_.has(id),lay=v&&(u.sys===v.l||v.l==='marrow'&&u.sys==='bone');
    const op=solid?(u.sys==='skin'||id==='ears'?1:0):me?1:tg?.62:lay?(v.l==='marrow'?.24:x.all||!M_.size?1:.5):u.sys==='bone'?.15:u.sys==='skin'?.1:0;
    m.visible=op>0;M.transparent=op<1||me;M.opacity=op;M.depthWrite=op===1;m.renderOrder=me?3:op<1?2:0;M.color.copy(u.c);
    if(me&&gold)M.color.lerp(new THREE.Color('#ffd23f'),.82);else if(tg)M.color.lerp(new THREE.Color('#39c2bb'),.8);else if(lay&&x.tab!=='sys')M.color.lerp(new THREE.Color('#ffd23f'),solid?.35:.5);
    u.soft=tg||!!(lay&&!solid);M.emissive.set(me&&gold?0x6a3c00:0);M.needsUpdate=true}
  if(ptMesh){ptMesh.visible=false;for(const m in lineM)for(const l of lineM[m].list)l.visible=false}
  draw()}
function paint(){if(at.it||at.t==='find'&&at.sub==='gland'&&!sel)return paintItem();
  const bare=parts[sel]&&!mesh[sel],s=bare?null:parts[sel],p=pts[sel],sub=bare?null:at.t==='find'?at.sub:null,one=mer||(p&&p.m),surface=!s&&(!sub||sub==='points'||at.t==='mer'); // surface: the outside of the body
  const deep=s&&(s.vis<.25||!['muscle','bone','tissue'].includes(s.s));
  const near=deep&&['organ','gland','nerve','vessel'].includes(s.s)?nearby(sel):null;
  for(const id in mesh){const m=mesh[id],M=m.material,u=m.userData,me=id===sel;let op=0,dim=false,soft=false;
    if(me)op=1;
    else if(surface)op=u.sys==='skin'||id==='ears'?1:0;
    else if(s){
      if(near){soft=near.has(id);op=soft?(s.s==='nerve'?.16:s.s==='vessel'?.3:.42):u.sys==='bone'?.13:u.sys==='skin'?.1:0}
      else if(deep)op=u.sys==='bone'?.2:u.sys==='skin'?.1:u.sys==='muscle'&&s.s==='muscle'?.09:0;
      else{op=u.sys==='bone'||(s.s==='muscle'&&u.sys==='muscle')?1:0;dim=true}}
    else op=u.sys===sub?1:u.sys==='bone'?(sub==='muscle'?.3:.18):u.sys==='skin'?.1:0;
    if(SHY.has(id)&&!me)op=soft?op:id==='testes'&&sel==='spermatic'?.3:0;
    m.visible=op>0;const top=me&&deep;M.transparent=op<1||top;M.opacity=op;M.depthWrite=op===1;m.renderOrder=top?3:op<1?2:0; // a deep part is drawn last, over its see-through neighbours
    M.color.copy(u.c);
    if(me)M.color.lerp(new THREE.Color('#ffd23f'),s.s==='bone'?.55:near?.85:.62);else if(soft)M.color.lerp(new THREE.Color('#a98a90'),.45);else if(dim)M.color.lerp(new THREE.Color('#6e4a48'),.42);
    if(bare&&sel==='skin_glands'&&u.sys==='skin')M.color.lerp(new THREE.Color('#ffd23f'),.45);
    m.userData.soft=soft;M.emissive.set(me?(near?0x6a3c00:0x4a2a00):0);M.needsUpdate=true}
  if(ptMesh){const on=!!one||sub==='points'&&!s,o=new THREE.Object3D(),c=new THREE.Color();ptMesh.visible=on;
    ptList.forEach(([k,v],i)=>{const q=pts[k],me=k===sel;
      o.position.copy(v);o.scale.setScalar(me?7:one?(q.m===one?(mer?6:3.6):.001):4);o.updateMatrix();ptMesh.setMatrixAt(i,o.matrix);
      ptMesh.setColorAt(i,c.set(me?'#ffd23f':mers[q.m].col))});
    ptMesh.instanceMatrix.needsUpdate=true;ptMesh.instanceColor.needsUpdate=true;
    for(const m in lineM)for(const l of lineM[m].list){l.visible=one?m===one:on||at.t==='mer';l.material.opacity=1;l.material.color.set(mers[m].col)}}
  draw()}
function labels(){if(!D||!ptMesh)return;const w=stage.clientWidth,h=stage.clientHeight,p0=pts[sel];let out='',used=[];
  if(mer||p0){const v=new THREE.Vector3(),n=new THREE.Vector3(),no=c=>+c.replace(/\D/g,'');
    const L=ptList.filter(([k])=>mer?pts[k].m===mer:pts[k].m===p0.m&&Math.abs(no(k)-no(sel))<2).sort((a,b)=>(b[0]===sel)-(a[0]===sel));
    const seen={};
    for(const [k,p] of L){const q=pts[k],side=seen[k]=(seen[k]||0)+1;n.set(q.n[0]*(side===2||p.x<-1&&q.p[0]>1?-1:1),q.n[2],-q.n[1]);
      const away=n.dot(v.copy(cam.position).sub(p).normalize())<.12;if(away&&!(k===sel&&side===1))continue;
      v.copy(p).project(cam);const x=(v.x+1)/2*w,y=(1-v.y)/2*h;if(x<4||y<4||x>w-46||y>h-12||v.z>1)continue;
      const t=(zh?q.z:q.c)+(away?T(' (other side)','（在另一側）'):''),tw=[...t].reduce((a,c)=>a+(c>'\u2e80'?13:8),10);
      if(used.some(u=>x+8<u[0]+u[2]&&x+8+tw>u[0]&&Math.abs(y-u[1])<19))continue;used.push([x+8,y,tw]);
      out+=`<i style="transform:translate(${(x+8).toFixed(0)}px,${(y-9).toFixed(0)}px)${k===sel?';background:#ffd23f;color:#2a1014':''}">${t}</i>`;if(used.length>60)break}}
  lab.innerHTML=out}
/* tapping */
let down=null;const ray=new THREE.Raycaster();
R.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,e.timeStamp];fly=null});
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7||e.timeStamp-down[2]>600)return;
  const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  ray.setFromCamera({x:x/b.width*2-1,y:1-y/b.height*2},cam);
  const hit=ray.intersectObjects(Object.values(mesh).filter(m=>m.visible&&(m.material.opacity>.9||m.userData.soft)),false)[0];
  let best=null,bd=e.pointerType==='touch'?20:13;const v=new THREE.Vector3();
  if(ptMesh&&ptMesh.visible)for(const [k,p] of ptList){if((mer||pts[sel])&&pts[k].m!==(mer||pts[sel].m))continue;v.copy(p).project(cam);const d=Math.hypot((v.x+1)/2*b.width-x,(1-v.y)/2*b.height-y);
    if(d<bd&&(!hit||p.distanceTo(cam.position)<hit.distance+14)){bd=d;best=k}}
  if(best)pick(best,1);else if(hit&&parts[hit.object.userData.id]&&(at.it||at.sub&&at.sub!=='points')&&hit.object.userData.id!==sel)pick(hit.object.userData.id,1)});

/* ---------- sound ---------- */
const au=new Audio(),clips={};let loading;
const getClips=()=>loading||(loading=Promise.all(['audio-names.json','audio-more.json','audio-points.json','audio-close.json','audio-gland.json'].map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.json()).then(a=>a.forEach(x=>clips[x.id]=x)))).catch(()=>{loading=null}));
// other languages use the voice built into the phone or computer
const VOICE={de:'de-DE',nl:'nl-NL',es:'es-ES',fr:'fr-FR',it:'it-IT',pt:'pt-PT',ja:'ja-JP',ko:'ko-KR'};
function speak(id){const x=items[id]||parts[id]||mers[id.slice(1)],S_=window.speechSynthesis,no=()=>{const n=$('#novoice');if(n){n.textContent=T('This device has no voice for this language. You can add one in its speech settings.');n.hidden=false}};
  if(!x)return;if(!S_)return no();const vs=S_.getVoices(),ok=v=>v.lang.slice(0,2)===L,v=vs.find(v=>v.lang.replace('_','-')===VOICE[L]&&v.localService)||vs.find(v=>ok(v)&&v.localService)||vs.find(ok);if(vs.length&&!v)return no();
  S_.cancel();const u=new SpeechSynthesisUtterance(T(x.e).replace(/\(.*?\)|（.*?）/g,''));u.lang=VOICE[L]||L;if(v)u.voice=v;u.rate=.85;S_.speak(u)}
async function say(id,l){if(l==='auto')l=pts[id]||zh?'zh':own()?'own':'en';if(l==='own')return speak(id);if(!clips[id])await getClips();const c=clips[id]&&clips[id][l];if(!c)return;au.src='data:audio/mpeg;base64,'+c;au.play().catch(()=>{})}
// read aloud: the text of a page or of one section, spoken by the voice of the phone or computer
const VX={...VOICE,en:'en-US',zh:'zh-TW'},SHE={zh:/mei-?jia|美佳|hsiao|曉|yating|雅婷|hanhan|google/i,en:/samantha|ava|allison|jenny|aria|zira|google us/i},UNIT={en:['grams','milligrams','micrograms','kilograms'],zh:['公克','毫克','微克','公斤'],de:['Gramm','Milligramm','Mikrogramm','Kilogramm'],nl:['gram','milligram','microgram','kilo'],es:['gramos','miligramos','microgramos','kilos'],fr:['grammes','milligrammes','microgrammes','kilos'],it:['grammi','milligrammi','microgrammi','chili'],pt:['gramas','miligramas','microgramas','quilos'],ja:['グラム','ミリグラム','マイクログラム','キログラム'],ko:['그램','밀리그램','마이크로그램','킬로그램']};
let reading=null;
const voiceOf=()=>{const S_=window.speechSynthesis,vs=(S_?S_.getVoices():[]).filter(v=>v.lang.slice(0,2)===L&&!/HK/.test(v.lang)),ex=vs.filter(v=>v.lang.replace('_','-')===VX[L]);return{n:S_?S_.getVoices().length:0,v:ex.find(v=>SHE[L]&&SHE[L].test(v.name))||ex.find(v=>v.localService)||ex[0]||vs[0]}};
function wordsOf(e){const c=e.cloneNode(true);c.querySelectorAll('.tr,.rd,.say,svg,em,.sub>a,[hidden]'+(zh?',.en':',.zh')).forEach(x=>x.remove());c.querySelectorAll('li,p,dd,dt,div,h3,button,td,th,br,b,summary').forEach(x=>x.append(/^(DT|BUTTON|TD|TH|B)$/.test(x.tagName)?', ':'. '));
  const U=UNIT[L];return c.textContent.replace(/(\d) ?(mg|µg|kg|g)\b/g,(m,a,u)=>a+' '+U[{g:0,mg:1,'µg':2,kg:3}[u]]).replace(/\bkg\b/g,L==='en'?'kilogram':U[3]).replace(/ ?·/g,', ').replace(/\s+/g,' ').replace(/([.。!?！？;:：])(\s*[.,])+(?=\s|$)/g,'$1').replace(/,(\s*[.,])*\s*\./g,'.').trim()}
const hush=()=>{if(!reading)return;reading=null;try{speechSynthesis.cancel()}catch{}$$('.saying').forEach(e=>e.classList.remove('saying'));$$('.rd.on').forEach(b=>{b.classList.remove('on');if(b.id==='read')b.lastChild.textContent=T0('Read aloud','朗讀')})};
function readOut(btn,els){const same=reading&&reading.btn===btn;hush();if(same)return;const S_=window.speechSynthesis,{n,v}=voiceOf();if(!S_||n&&!v){const m=$('#novoice');if(m){m.textContent=T('This device has no voice for this language. You can add one in its speech settings.','這台裝置沒有此語言的語音，可在語音設定中新增。');m.hidden=false}return}
  au.pause();S_.cancel();const me=reading={btn};btn.classList.add('on');if(btn.id==='read')btn.lastChild.textContent=T0('Stop','停止');
  const Q=[];for(const e of els)for(const t of(wordsOf(e).match(/[^.。！？!?]+(?:[.](?=\d)[^.。！？!?]*)*[.。！？!?]*/g)||[]))if(/[\p{L}\d]/u.test(t))Q.push([e,t.trim()]);
  let k=0;const next=()=>{if(reading!==me)return;if(k>=Q.length)return hush();const [e,t]=Q[k++],u=new SpeechSynthesisUtterance(t);u.lang=VX[L]||L;if(v)u.voice=v;u.rate=L==='zh'?.9:.92;
    if(!e.classList.contains('saying')){$$('.saying').forEach(x=>x.classList.remove('saying'));e.classList.add('saying');e.scrollIntoView({block:'nearest'})}u.onend=next;u.onerror=ev=>{if(reading===me&&ev.error!=='interrupted'&&ev.error!=='canceled')hush()};me.u=u;S_.speak(u)};next()}
const RDB=()=>`<button class="rd" aria-label="${T0('Read aloud','朗讀')}">${ICON}</button>`;
// a small speaker beside every section, so that each one can be heard by itself
function speakers(){$$('#detail,#item,#mer').forEach(B=>{if(!B.querySelector('#read'))return;B.querySelectorAll('dt').forEach(e=>{if(!e.closest('.mk'))e.insertAdjacentHTML('beforeend',RDB())});B.querySelectorAll('summary').forEach(e=>e.insertAdjacentHTML('beforeend',RDB()));B.querySelectorAll(':scope>p:not(.sub),:scope>.note').forEach(e=>e.insertAdjacentHTML('beforeend',' '+RDB()))});
  $$('#care .big>div,#myst .big>div').forEach(e=>{if(!e.querySelector('.rd'))e.insertAdjacentHTML('afterbegin',RDB())})}
function readFrom(b){if(b.id==='read'){const B=b.closest('#detail,#item,#mer');return readOut(b,[...B.children].filter(e=>!(pts[sel]&&e.matches('.sub'))&&(/^(H2|DL|P|H3|UL|DETAILS)$/.test(e.tagName)&&!e.hidden&&!(e.tagName==='DETAILS'&&!e.open)||e.classList.contains('warn')||e.classList.contains('sali'))))}
  const dt=b.closest('dt'),s=b.closest('summary');readOut(b,dt?[dt,dt.nextElementSibling]:s?[s.nextElementSibling]:b.parentElement.closest('.big')?[...b.parentElement.children].filter(e=>e!==b&&e.getClientRects().length):[b.parentElement])}
const sayBtn=(id,l,t)=>`<button class="say" data-say="${id}" data-l="${l}">${ICON}${t}</button>`;

/* ---------- panel ---------- */
const short=x=>{const c=t=>t.replace(/ ?[(（].*/,''),t=c(T0(x.e,x.z)),e=c(x.e);return t+(L==='en'||t.toLowerCase()===e.toLowerCase()?'':tr_(e))};
const chip=k=>{if(k[0]==='m'&&mers[k.slice(1)]){const m=mers[k.slice(1)];return `<button class="chip p" data-m="${m.c}">${T(m.e,m.z)}</button>`}
  if(items[k])return `<button class="chip p" data-id="${k}">${short(items[k])}</button>`;
  if(pts[k])return `<button class="chip p" data-id="${k}">${k} ${N(pts[k].r,pts[k].z)}</button>`;
  const p=parts[k];return p?`<button class="chip" data-id="${k}">${L==='en'?T(p.e):short(p)}</button>`:''};
const chips=a=>`<div class="row">${a.map(chip).join('')}</div>`;
const fold=(e,z,body)=>body?`<details><summary>${T(e,z)}</summary><div>${body}</div></details>`:'';
const sec=(e,z,a)=>a&&a.length?fold(e,z,chips(a)):'';
const head=(title,small,id,both)=>`<h2>${title}</h2><p class="sub">${small}</p><div class="row">${both&&own()?sayBtn(id,'own',LANGS[L][0]):''}${both?sayBtn(id,'en',T0('Hear English','聽英文')):''}${sayBtn(id,'zh',T0('Hear Chinese','聽中文'))}<button class="say rd" id="read">${ICON}<span>${T0('Read aloud','朗讀')}</span></button></div><p class="sub" id="novoice" hidden></p>`;
const topicName=a=>{const x=$$('#'+a.t+' details.big>summary')[a.top];return x?plain_(x.querySelector(zh?'.zh':'.en')||x):''};
const nameOf=a=>a.q?T('Search','搜尋')+': '+esc(a.q):a.top!=null?topicName(a):a.t==='care'?T('Cupping & injuries','拔罐與傷害'):a.t==='myst'?T('Mysteries','奧祕'):a.it?short(items[a.it]):TAB[a.t]?T(TAB[a.t][1],TAB[a.t][2]):a.sel?(parts[a.sel]?T(parts[a.sel].e,parts[a.sel].z.replace(/（.*/,'')):a.sel+' '+N(pts[a.sel].r,pts[a.sel].z)):a.mer?T(mers[a.mer].e,mers[a.mer].z):a.t==='mer'?T('All meridians','全部經絡'):a.sub?T(...SYS[a.sub]):T('All subjects','全部主題');
const inside=a=>!!(a.sub||a.sel||a.mer||a.it||a.top!=null);
const above=()=>trail[trail.length-1]||(at.it&&items[at.it].of?{t:'close',it:items[at.it].of}:at.sel?{t:'find',sub:at.sub}:at.mer?{t:'mer'}:at.it?at.t==='neuro'?{t:'find',sub:'nerve'}:{t:at.t}:at.top!=null?{t:at.t}:{t:'find'});

function partHtml(p){
  const rel=new Set(p.w);D.parts.forEach(o=>o.w.includes(p.id)&&rel.add(o.id));const opp=new Set(p.o);D.parts.forEach(o=>o.o.includes(p.id)&&opp.add(o.id));opp.forEach(x=>rel.delete(x));
  const S_=SYSTEMS.filter(x=>(x.a||[]).includes(p.id)||x.all===p.s).map(x=>x.id),made=c=>CHEM.filter(x=>x.id[0]===c&&(x.f||[]).includes(p.id)).map(x=>x.id),N=NUTR.filter(x=>x.to.includes(p.id)||x.bone&&p.s==='bone'||x.mus&&p.s==='muscle').map(x=>x.id);
  return head(T(p.e,p.z),T(SYS[p.s][0],BI?SYS[p.s][1]:p.e),p.id,1)+(p.mk?`<p class="note">${T('Drawn as a simple shape to show the place, not a scan.','以簡單形狀標示位置，並非掃描模型。')}</p>`:'')+`<dl><dt>${T('Where','位置')}</dt><dd>${T(p.a,p.za)}</dd><dt>${T('Job','功能')}</dt><dd>${T(p.d,p.zd)}</dd>${p.v?`<dt>${T('Nerve','神經')}</dt><dd>${T(p.v,p.zv)}</dd>`:''}</dl>`
  +(p.id==='salivary'?`<h3>${T('The three pairs','三對唾液腺')}</h3><div class="sali">${SALI.map(([i,e,z,j,jz])=>`<p><b>${T(e,z)}</b> ${sayBtn(i,'en',T0('Hear English','聽英文'))}${sayBtn(i,'zh',T0('Hear Chinese','聽中文'))}<br><span>${T(j,jz)}</span></p>`).join('')}</div>`:'')
  +fold('Good to know','重點補充',T(p.t,p.zt)&&`<p>${T(p.t,p.zt)}</p>`)
  +(NPART[p.id]?fold('Neuroscience','腦科學',ul(NPART[p.id][0].map((o,i)=>T(o,NPART[p.id][1][i])))):'')+sec('Neuroscience topics','腦科學主題',NEURO.filter(x=>x.m.includes(p.id)||p.s==='nerve'&&x.t.includes(p.id)).map(x=>x.id))
  +(p.m?fold('In Chinese medicine','中醫對應',`<p>${T(mers[p.m].f,mers[p.m].zf)}</p>${chips(['m'+p.m])}`):'')
  +sec(p.s==='muscle'?'Works with':'Connected to',p.s==='muscle'?'協同':'相關部位',[...rel])+sec('Pulls against','拮抗',[...opp])+sec('Acupoints over it','其上的穴位',p.x)
  +sec('Close-up drawing','特寫圖',CLOSE.filter(d=>d.g.includes(p.id)).map(d=>d.id))+sec('Body system','所屬系統',S_)+sec('Hormones made here','在此製造的荷爾蒙',made('h'))+sec('Enzymes made here','在此製造的酵素',made('e'))+sec('Nutrients it needs most','特別需要的營養素',N)
  +(['vagina','vulva','cervix','penis','testes','epididymis','urethra_m'].includes(p.id)?'':fold('Photos','照片',`<p><a href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(p.e.replace(/\(.*?\)/g,'')+' anatomy')}">${T('Photos and drawings on Wikimedia Commons','在 Wikimedia Commons 看照片與圖解')}</a></p>`))}
// points that must not be pressed by oneself; calf points where a clot must be ruled out
const CARE={"p": "用拇指輕柔按壓 1 到 2 分鐘，有痠脹溫熱感即可。用力過度會瘀傷；針刺過深可能傷及肺、神經或血管，針刺請交給合格醫師。", "n": "請勿自行按壓或針刺此穴。此處構造脆弱，用力過度或刺入過深會造成傷害。", "t": "以上為傳統用法，多數尚未經研究證實，不能取代治療。", "a": "突然胸痛、呼吸困難或昏倒：先叫救護車，不要花時間按穴位。", "c": "小腿發熱、腫脹或突然疼痛時請勿按壓，可能是血栓，當天就要就醫。"};
const NOP='ST1 BL1 ST9 ST10 ST11 ST12 LI18 ST17 SI17 RN1 DU1 DU28 RN22 HT1'.split(' '),CALF='BL40 BL55 BL56 BL57 BL58 KI9'.split(' ');
const uses=(c,s=' · ')=>PT[c][1].map(k=>T(...PU[k])).join(s);
const careHtml=c=>{const u=PT[c][1],a=[];if(['chest','fai','asth'].some(k=>u.includes(k)))a.push(['Sudden chest pain, trouble breathing or fainting: call an ambulance first. Do not lose time with pressing.',CARE.a]);if(CALF.includes(c))a.push(['Do not press a calf that is hot, swollen or suddenly painful. It may be a blood clot and needs a doctor the same day.',CARE.c]);
  a.push(NOP.includes(c)?['Do not press or needle this point yourself. It lies on a delicate place; too much force or depth can do real harm.',CARE.n]:['Press gently with a thumb for 1 to 2 minutes; a dull, warm ache is enough. Too much force bruises. A needle too deep can injure the lungs, nerves or vessels, so leave needles to a licensed practitioner.',CARE.p],['These are traditional uses. Most have not been proven by studies, and they do not replace treatment.',CARE.t]);
  return `<h3>${T('How to press safely','安全按壓')}</h3>${ul(a.map(x=>T(...x)))}`};
// the cun, the body measure used to find points
const finger=(x,n,y)=>`<rect x="${x}" y="${y}" width="17" height="${96-y}" rx="8.500"/><path d="M${x+4} ${y+9}q4.500-7 9 0v5h-9z" class="nail"/><path d="M${x+4} ${y+(n?25:20)}h9M${x+4} ${y+46}h9" class="fold"/>`;
const cunHtml=()=>{const pic=(l,g,x,w,y)=>`<figure><svg viewBox="0 0 100 104" aria-hidden="true">${g}<path d="M${x} ${y-5}v10M${x+w} ${y-5}v10M${x} ${y}h${w}" class="bar"/></svg><figcaption><b>${l}</b></figcaption></figure>`;
  return fold('What is a cun? How to measure','什麼是「寸」？如何量',`<p>${T('A cun (say "tsoon") is the old Chinese body measure. It grows with the person, so it is not a fixed number of centimetres. Use the fingers of the person whose point you are looking for.','「寸」是中醫的同身寸，隨每個人的身材而不同，不是固定的公分數。要用被取穴者自己的手指來量。')}</p>
<div class="cun">${pic(T0('1 cun','1 寸'),`<rect x="35" y="14" width="30" height="82" rx="15"/><path d="M42 28q8-11 16 0v9H42z" class="nail"/><path d="M41 58h18M43 62h14" class="fold"/>`,35,30,50)}${pic(T0('1.5 cun','1.5 寸'),finger(32,1,16)+finger(50,1,10),32,35,52)}${pic(T0('3 cun','3 寸'),finger(14,1,20)+finger(32,1,12)+finger(50,1,17)+finger(68,0,34),14,71,60)}</div>
${ul([T('1 cun: the width of the thumb at its knuckle.','1 寸：拇指指節的寬度。'),T('1.5 cun: the index and middle fingers side by side.','1.5 寸：食指與中指併攏的寬度。'),T('3 cun: four fingers side by side, without the thumb, at the middle knuckles.','3 寸：除拇指外四指併攏，在中間指節處的寬度。')])}<p>${T('Example: ST36 lies 3 cun below the outer hollow of the knee, one hand of four fingers.','例：足三里在外膝眼下 3 寸，也就是四指併攏的寬度。')}</p>`)};
function pointHtml(q){const i=+q.c.replace(/\D/g,''),m=mers[q.m];
  return head(q.c+' '+N0(q.r,q.z),q.y+'　'+T(m.e,m.z),q.c)+(q.w.length?`<div class="warn">${q.w.map(w=>`<div>${T(w,WZ[w]||w)}</div>`).join('')}</div>`:'')
  +`<dl><dt>${T('Where','定位')}</dt><dd>${T(q.e,q.l)}</dd><dt>${T('Function','功能')}</dt><dd>${PT[q.c][0].map(k=>`<span>${T(...PF[k])}</span>`).join('<br>')}</dd><dt>${T('Traditionally used for','傳統主治')}</dt><dd><span>${uses(q.c)}</span></dd>${q.t.length?`<dt>${T('Class','特定穴')}</dt><dd>${q.t.map(x=>`<span>${T(x.replace(/ ?[\u4e00-\u9fff]+/g,''),(x.match(/[\u4e00-\u9fff]+/g)||[x]).join(' '))}</span>`).join('<br>')}</dd>`:''}</dl>`+(PN[q.c]?`<p>${T(...PN[q.c])}</p>`:'')+cunHtml()+careHtml(q.c)
  +fold('Layers under this point, skin to deep','穴位下的層次，由淺到深',q.k.length?`<div class="stack">${q.k.map((k,n)=>`<button data-id="${k}" style="background:${parts[k].s==='bone'?'#8a6f3f':`hsl(355 ${58-n*5}% ${42-n*5}%)`}">${T(parts[k].e,parts[k].z)}</button>`).join('')}</div>`:`<p>${T('Skin over thin tissue here; no large muscle in the model.','此處皮下組織薄，模型中沒有較大的肌肉。')}</p>`)
  +sec('On the same meridian','同一經脈',[pts[q.m+(i-1)]&&q.m+(i-1),pts[q.m+(i+1)]&&q.m+(i+1),'m'+q.m].filter(Boolean))}
function merHtml(m){const P=D.points.filter(p=>p.m===m.c);
  return head(T(m.e,m.z),T('',m.e+'　')+(m.h?m.h+T(' h',' 時'):''),'m'+m.c,1)
  +`<dl><dt>${T('Path','循行')}</dt><dd>${T(m.path,m.zp)}</dd><dt>${T('Role','功能')}</dt><dd>${T(m.f,m.zf)}</dd><dt>${T('Phase','五行')}</dt><dd>${T(m.el==='Extra'?'Extraordinary vessel':m.el,EL[m.el][0])}</dd></dl>`
  +`<details><summary><span>${T('Points','穴位')}</span> <span class="n">${P.length}</span></summary><div>${chips(P.map(p=>p.c))}</div></details>`+sec(m.h?'Paired with':'Partner','相表裡',['m'+m.pair])+sec('Western organs linked to it','對應的西醫器官',D.parts.filter(p=>p.m===m.c).map(p=>p.id))}
/* systems, hormones, enzymes, nutrients */
const key_=(c,t)=>`<i class="dot" style="background:${c}"></i> <span>${t}</span>`,ul=(a,t='ul')=>`<${t}>${a.map(x=>`<li>${x}</li>`).join('')}</${t}>`;
// close-up drawings: numbered parts, the chosen one in yellow and the others faded
function closeSvg(x){const d=x.of?items[x.of]:x,k=x.of&&x.id;return `<svg viewBox="0 0 400 400" class="${k?'one':''}" role="img" aria-label="${T0(d.e,d.z)}">${k?d.svg.replace(`data-id="${k}"`,`data-id="${k}" class="on"`):d.svg}${d.b.map(([bx,by,tx,ty],i)=>`<g data-id="${d.p[i]}" class="no${d.p[i]===k?' on':''}">${tx?`<path d="M${bx} ${by}L${tx} ${ty}"/>`:''}<circle cx="${bx}" cy="${by}" r="17" class="hit"/><circle cx="${bx}" cy="${by}" r="10"/><text x="${bx}" y="${by+4.2}">${i+1}</text></g>`).join('')}</svg>`}
function closeHtml(x){const d=x.of?items[x.of]:x,g=k=>Array.isArray(d[k])?d[k].map((o,i)=>T(o,d[k+'z'][i])):T(d[k],d[k+'z']);
  const list=`<div class="list nums">${d.p.map((k,i)=>`<button data-id="${k}"${k===x.id?' aria-current="true"':''}><b>${i+1}</b><span>${T(items[k].e,items[k].z)}</span></button>`).join('')}</div>`;
  if(x.of)return head(x.no+' '+T(x.e,x.z),T(d.e,d.z),x.id,1)+`<p>${T(x.j,x.jz)}</p>`+fold('Parts in the drawing','圖中的部位',list);
  return head(T(d.e,d.z),g('s'),d.id,1)+`<p>${g('j')}</p><p class="note">${T('A simplified drawing, not to scale.','簡化示意圖，未按實際比例。')}</p>`+fold('Parts in the drawing','圖中的部位',list)+fold('Keep it healthy','日常保養',ul(g('c')))+fold('When to see a doctor','何時就醫',`<p>${g('w')}</p>`)+fold('In Chinese medicine','中醫觀點',`<p>${g('t')}</p>`)+sec('See on the body','在人體上看',d.g)}
function itemHtml(x){if(x.tab==='close')return closeHtml(x);const g=k=>{const v=x[k],w=x[k+'z'];return Array.isArray(v)?v.map((o,i)=>T(o,w[i])):T(v,w)},whole=l=>`<button class="chip" data-sub="${l}">${T('All '+SYS[l][0].toLowerCase(),'全部'+SYS[l][1])}</button>`,ch=(a,l)=>`<div class="row">${a.map(chip).join('')}${l&&SYS[l]&&l!=='skin'?whole(l):''}</div>`,H=head(T(x.e,x.z),T(...x.kind)+(x.s?(zh||L==='ja'?'：':L==='fr'?'\u00a0: ':': ')+g('s'):T('','　'+x.e)),x.id,1);
  if(x.tab==='sys')return H+`<p>${g('j')}</p>`+(x.n?`<p class="note">${g('n')}</p>`:'')+(x.a&&x.a.length||x.all&&x.all!=='skin'?fold('Parts of this system','這個系統的部位',ch(x.a||[],x.all)):'')+sec('Close-up drawing','特寫圖',({s_sensory:['d_eye','d_ear','d_mouth','d_tooth','d_nose'],s_respiratory:['d_nose','d_mouth'],s_digestive:['d_mouth','d_tooth','d_abdomen','d_anus'],s_muscular:['d_fascia','d_foot'],s_skeletal:['d_foot']})[x.id]||[])+fold('How it works, step by step','如何運作',ul(g('h'),'ol'))+sec('Hormones and enzymes','相關荷爾蒙與酵素',x.k)+fold('Keep it healthy','日常保養',ul(g('c')))+fold('When to see a doctor','何時就醫',`<p>${g('w')}</p>`)+fold('In Chinese medicine','中醫觀點',`<p>${g('t')}</p>`+(x.g&&x.g.length?chips(x.g.map(m=>'m'+m)):''));
  if(x.tab==='neuro')return H+`<p>${g('j')}</p>`+fold(x.w?'The signs':'What we know',x.w?'徵兆':'目前所知',ul(g('p'))).replace('<details>','<details open>')+fold(x.w?'What to do':'Put it to use',x.w?'怎麼做':'生活應用',ul(g('u'))).replace('<details>',x.w?'<details open>':'<details>')+fold('Parts in the picture','圖中的部位',`<dl class="mk"><dt>${key_('#ffd23f',T('Main','主要'))}</dt><dd>${ch(x.m)}</dd>${x.t.length?`<dt>${key_('#39c2bb',T('Also','相關'))}</dt><dd>${ch(x.t)}</dd>`:''}</dl>`)+sec('Read next','延伸閱讀',x.k)+(x.src?fold('Source','資料來源',`<p><a href="${x.src[1]}">${x.src[0]}</a></p>`):'');
  const less=`<p><b>${T('Too little','不足')}</b><br>${g('lo')}</p><p><b>${T('Too much','過多')}</b><br>${g('hi')}</p>`;
  if(x.tab==='nutr')return H+`<dl><dt>${T('Benefits','好處')}</dt><dd>${g('j')}</dd><dt>${T('Good foods','食物來源')}</dt><dd>${g('fd')}</dd><dt>${T('Per day, 50+','每日（50 歲以上）')}</dt><dd>${g('d')}</dd><dt>${T('Upper limit','每日上限')}</dt><dd>${g('u')}</dd></dl><p class="note">${g('n')}</p>`+(x.id==='n_protein'?protein():'')+foodHtml(x)+fold('Too little, too much','不足與過多',less)+(x.to.length||x.bone||x.mus||x.skin?fold('Helps most here','主要幫助的部位',ch(x.skin?['s_skin']:x.to,x.bone?'bone':x.mus?'muscle':'')):'')
    +fold('About these amounts','關於這些數值',`<p>${x.g==='oth'?T('General guidance for healthy adults.','適用於健康成人的一般建議。'):T('For healthy adults, from the <a href="https://nap.nationalacademies.org/read/25353/chapter/28">US National Academies tables</a>. Taiwan’s own values differ a little.','適用於健康成人，取自<a href="https://nap.nationalacademies.org/read/25353/chapter/28">美國國家學院參考表</a>，與台灣的建議值略有差異。')} ${T('Food first. If you take medicines or have a kidney, liver or heart disease, ask a doctor or pharmacist before any supplement.','以食物為優先。正在服藥，或有腎、肝、心臟疾病者，服用補充品前請先問醫師或藥師。')}</p>`);
  const v=shows(x),any=T('Many cells of the body','全身許多細胞');
  return H+`<p>${g('j')}</p><dl class="mk"><dt>${key_('#ffd23f',T('Made in','製造處'))}</dt><dd>${v.m.length||v.l?ch(v.m,v.l):any}</dd>${(x.to||[]).length?`<dt>${key_('#39c2bb',T('Acts on','作用處'))}</dt><dd>${ch(x.to)}</dd>`:''}</dl>`+fold('Too little, too much','不足與過多',less)+(x.n?fold('Good to know','重點補充',`<p>${g('n')}</p>`):'')+sec('Body system','所屬系統',SYSTEMS.filter(s=>(s.k||[]).includes(x.id)).map(s=>s.id))}
const protein=()=>openF(fold('How many grams for my weight?','依我的體重，每天幾公克？',`<table class="gram"><tr><th>${T('Body weight','體重')}</th><th>${T('At least','至少')}</th><th>${T('Better after 50','50 歲後較理想')}</th><th>${T('Safe up to about','安全上限約')}</th></tr>${[50,60,70,80].map(k=>`<tr><td><b>${k} ${T0('kg','公斤')}</b></td><td>${Math.round(k*.8)} ${T0('g','公克')}</td><td>${k}–${Math.round(k*1.2)} ${T0('g','公克')}</td><td>${Math.round(k*1.66)} ${T0('g','公克')}</td></tr>`).join('')}</table><p class="sub">${T('For healthy adults. Taiwan advises 1.1 g per kg up to age 70 and 1.2 g from 71. With kidney disease the right amount can be much lower: ask your doctor.','適用於健康成人。台灣建議 70 歲以下每公斤體重 1.1 公克，71 歲起 1.2 公克。腎臟病患者的適合量可能低得多，請先問醫師。')}</p>`)),openF=h=>h.replace('<details>','<details open>');
const foods=id=>(FT[id]||'').split(';').filter(Boolean).map(r=>{const [f,s,a]=r.split('|');return{f,s,a:+a}});
function foodHtml(x){const R=RD[x.id],src={n_vitb1:'Thiamin',n_vitb2:'Riboflavin',n_vitb3:'Niacin'}[x.id]||(x.id.startsWith('n_vit')?'Vitamin'+x.id.slice(5).toUpperCase():x.id[2].toUpperCase()+x.id.slice(3)),link='https://ods.od.nih.gov/factsheets/'+src+'-HealthProfessional/';if(!R)return FL[x.id]?fold('Which foods','從哪些食物攝取',ul(FL[x.id][0].map((o,i)=>T(o,FL[x.id][1][i])))).replace('<details>','<details open>'):'';
  return fold('Which foods, and how much they give','從哪些食物攝取，含量多少',`<div class="food">${foods(x.id).map(({f,s,a})=>{const pc=Math.round(a/R[0]*100);return `<div><b>${T(...FOOD[f])}</b><span>${T(...SERV[s])}</span><span>${a.toLocaleString(LANGS[L][1])} ${T0(R[1],R[2])}</span><i style="--w:${Math.min(100,pc)}%"></i><em>${pc>200?'× '+Math.round(pc/100):pc+'%'}</em>${a>({n_vita:3000,n_selenium:400}[x.id]||1e9)?`<small>${T('Over the daily upper limit: eat it in small amounts, not every day.','超過每日上限：只宜少量，不要天天吃。')}</small>`:''}</div>`}).join('')}</div><p class="sub">${T('The bar shows the share of one day after 50 (× 2 means two days’ worth). 1 cup is 240 ml. Amounts are averages from the <a href="'+link+'">US National Institutes of Health</a>.','長條表示佔 50 歲以上一日所需的比例（× 2 表示兩天的量）。1 杯為 240 毫升。含量為平均值，取自<a href="'+link+'">美國國家衛生研究院</a>。')}</p>`).replace('<details>','<details open>')}
function byFood(){const m={};for(const id in FT)for(const {f,a} of foods(id))if(a/RD[id][0]>=.1)(m[f]||(m[f]=[])).push([id,a/RD[id][0]]);
  return Object.keys(m).filter(f=>m[f].length>1).sort((a,b)=>m[b].length-m[a].length).map(f=>`<h3>${T(...FOOD[f])}</h3>${chips(m[f].sort((a,b)=>b[1]-a[1]).map(x=>x[0]))}`).join('')}
const itRow=x=>`<button data-id="${x.id}"><span>${T(x.e,x.z)}</span><span class="sub">${x.s?T(x.s,x.sz):x.of?T(...x.kind):T('',x.e)}</span></button>`;
function itemList(t){const A=TAB[t][0],G=(e,z,a)=>`<details><summary>${T(e,z)} <span class="n">${a.length}</span></summary><div class="list">${a.map(itRow).join('')}</div></details>`,h=s=>`<h2>${T(TAB[t][1],TAB[t][2])}</h2><p class="sub">${s}</p>`;
  if(t==='close')return h(T('Choose a drawing. Then tap a part or its number.','先選一張圖，再點圖中的部位或編號。'))+`<div class="list">${A.map(itRow).join('')}</div>`;
  if(t==='sys')return h(T('Choose one to see its parts on the body.','選一個系統，看它在身體上的部位。'))+`<div class="list">${A.map(itRow).join('')}</div>`;
  if(t==='chem')return h(T('Hormones are messages in the blood. Enzymes are tools that speed up reactions. Open a group, then choose one.','荷爾蒙是血液中的訊息，酵素是加速反應的工具。先打開一組，再選一項。'))+G('Hormones','荷爾蒙',A.filter(x=>x.id[0]==='h'))+G('Enzymes','酵素',A.filter(x=>x.id[0]==='e'));
  return h(T('What each one does, where to find it in food, and how much is too much. Open a group, then choose one.','每種營養素的好處、食物來源與上限。先打開一組，再選一項。'))+G('Vitamins','維生素',A.filter(x=>x.g==='vit'))+G('Minerals','礦物質',A.filter(x=>x.g==='min'))+G('Protein, fats, fibre and water','蛋白質、脂肪、纖維與水',A.filter(x=>x.g==='oth'))+fold('Find by food','依食物查營養素',byFood())+fold('Sleep: melatonin','睡眠：褪黑激素',`<p>${T('Sold as a supplement, but it is a hormone your own body makes at night, not a nutrient.','市面上當作補充品販售，但它是身體在夜間自行製造的荷爾蒙，不是營養素。')}</p><div class="list">${itRow(items.h_melatonin)}${itRow(items.b_sleep)}</div>`)}
/* lists */
const row=(id,a,b,c)=>`<button data-id="${id}"><i class="dot" style="background:${c}"></i><span>${a}</span>${b?`<span class="sub">${b}</span>`:''}</button>`;
const partRow=p=>row(p.id,T(p.e,p.z),T('',p.e),'#'+color(p).getHexString()),ptRow=p=>row(p.c,p.c+' '+N0(p.r,p.z),p.y,mers[p.m].col);
const REG=[['head','Head and neck','頭頸'],['arm','Shoulder, arm and hand','肩、手臂與手'],['trunk','Chest, back and belly','胸、背與腹'],['leg','Hip, leg and foot','髖、腿與足']];
function listHtml(sub){const n=a=>` <span class="n">${a.length}</span>`;let body;
  if(sub==='points')body=D.meridians.map(m=>{const a=D.points.filter(p=>p.m===m.c);return `<details><summary><i class="dot" style="background:${m.col}"></i> ${T(m.e,m.z)}${n(a)}</summary><div class="list">${a.map(ptRow).join('')}</div></details>`}).join('');
  else if(sub==='gland')body=[['endo','Endocrine glands: release hormones into the blood','內分泌腺：把荷爾蒙釋入血液'],['exo','Exocrine glands: release sweat, tears, saliva or bile through a duct','外分泌腺：經管道排出汗、淚、唾液或膽汁']].map(([k,e,z])=>`<details><summary>${T(e,z)}${n(GLANDS[k])}</summary><div class="list">${GLANDS[k].map(i=>partRow(parts[i])).join('')}</div></details>`).join('');
  else if(sub==='nerve'){const A=D.parts.filter(p=>p.s===sub),B=A.filter(p=>p.id==='spinal_cord'||/_nerve$/.test(p.id)),G=(e,z,a,h)=>`<details><summary>${T(e,z)}${n(a)}</summary><div class="list">${h}</div></details>`,C=A.filter(p=>!B.includes(p));
    body=G('Brain','腦',C,C.map(partRow).join(''))+G('Spinal cord and nerves','脊髓與神經',B,B.map(partRow).join(''))+G('Neuroscience: how the brain works','腦科學：大腦如何運作',NEURO,NEURO.map(itRow).join(''))}
  else{const A=D.parts.filter(p=>p.s===sub);
    body=sub==='muscle'||sub==='bone'?REG.map(([k,e,z])=>{const a=A.filter(p=>p.g===k);return `<details><summary>${T(e,z)}${n(a)}</summary><div class="list">${a.map(partRow).join('')}</div></details>`}).join(''):`<div class="list">${A.map(partRow).join('')}</div>`}
  return `<h2>${T(...SYS[sub])}</h2><p class="sub">${sub==='points'?T('Open a meridian, then choose a point.','先打開一條經脈，再選一個穴位。'):sub==='gland'||sub==='nerve'?T('Open a group, then choose one.','先打開一組，再選一項。'):sub==='muscle'||sub==='bone'?T('Open an area, then choose one. You can also tap the body.','先打開一個區域，再選一項；也可以直接點人體。'):T('Choose one, or tap it on the body.','選一項，或直接點人體。')}</p>${sub==='points'?cunHtml():''}${body}`}
// search: first the names, then every text of the site in the language of the page, and in English too
const fl=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/ß/g,'ss').replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt()+96)),TEXTS={};
function textsOf(l){if(TEXTS[l])return TEXTS[l];const L0=L,z0=zh,B0=BI;L=l;zh=l==='zh';BI=false;const R=[],add=(o,a)=>R.push({...o,s:a.flat(9).filter(t=>t&&/\S/.test(t)).map(t=>[t.replace(/<[^>]*>/g,''),fl(t.replace(/<[^>]*>/g,''))])}),
  pair=x=>Object.keys(x).filter(k=>(typeof x[k]==='string'||Array.isArray(x[k])&&typeof x[k][0]==='string')&&x[k+'z']&&k!=='e').map(k=>Array.isArray(x[k])?x[k].map((o,i)=>T(o,x[k+'z'][i])):T(x[k],x[k+'z']));
  D.parts.forEach(p=>add({id:p.id},[T(p.a,p.za),T(p.d,p.zd),T(p.v,p.zv),T(p.t,p.zt),NPART[p.id]?NPART[p.id][0].map((o,i)=>T(o,NPART[p.id][1][i])):[],p.id==='salivary'?SALI.map(x=>T(x[1],x[2])+': '+T(x[3],x[4])):[]]));
  Object.values(items).forEach(x=>add({id:x.id},[pair(x),FL[x.id]?FL[x.id][0].map((o,i)=>T(o,FL[x.id][1][i])):[]]));
  D.meridians.forEach(m=>add({m:m.c},[T(m.path,m.zp),T(m.f,m.zf)]));
  D.points.forEach(q=>add({id:q.c},[T(q.e,q.l),PT[q.c][0].map(k=>T(...PF[k])).join(' · '),uses(q.c),q.w.map(w=>T(w,WZ[w]||w)),PN[q.c]?T(...PN[q.c]):'']));
  MYSTERIES.forEach((m,i)=>add({top:'myst:'+i},[T(m.o,m.oz),T(m.n,m.nz),T(m.v,m.vz)]));
  $$('#care details.big').forEach((d,i)=>add({top:'care:'+i},units.filter(u=>d.contains(u[0])&&!u[0].closest('summary')).map(u=>zh?(u[0].closest('.zh')?u[0].innerHTML:''):T(u[1]))));
  if(zh)$$('#care details.big').forEach((d,i)=>{const r=R.find(x=>x.top==='care:'+i),t=[...d.querySelectorAll('.zh p,.zh li')].map(e=>e.textContent);r.s=t.map(x=>[x,fl(x)])});
  L=L0;zh=z0;BI=B0;return TEXTS[l]=R}
const clearQ=()=>{$('#q').value='';search()};
function search(){const s=$('#q').value.trim().toLowerCase().replace(/\s+/g,' '),A_=$('.app');A_.classList.toggle('q',!!s);$('#qx').hidden=!s;$('#res').hidden=!s;if(!s){$('#res').innerHTML='';return}
  const n=s.replace(/ /g,''),plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ /g,'').toLowerCase(),W=fl(s).split(' '),has=t=>{const f=fl(t);return W.every(w=>f.includes(w))};
  const A=D.parts.filter(p=>has(p.e+p.z+T0(p.e)+SYS[p.s].join('')+T0(SYS[p.s][0]))),B=D.points.filter(p=>p.c.toLowerCase()===n||p.c.toLowerCase().startsWith(n)&&n.length>1||p.z.includes(n)||own()&&has(N0('',p.z))||n.length>2&&plain(p.y).includes(n));
  const C=Object.values(items).filter(x=>has(x.e+' '+x.z+' '+T0(x.e)+' '+(x.of?'':T0(x.kind[0]))+' '+T0(x.s||'')+' '+T0(x.fd||'')+foods(x.id).map(o=>T0(FOOD[o.f][0])).join(' ')+(x.of?'':x.kind.join(' '))+' '+(x.s||'')+(x.sz||'')+' '+(x.fd||'')+(x.fdz||'')+foods(x.id).map(o=>FOOD[o.f].join(' ')).join(' ')));
  const NM=[...document.querySelectorAll('#care details.big,#myst details.big')].filter(d=>has(plain_(d.querySelector('summary')))).map(topRow);
  BI=both();const names=[...B.slice(0,70).map(ptRow),...A.map(partRow),...C.map(itRow),...NM];
  // the words must start a word in languages that do not join words together
  const esc_=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),RX=W.map(w=>new RegExp((/^[a-z0-9]/.test(w)&&!/^(de|nl)$/.test(L)?'(?<![a-z0-9])':'')+esc_(w))),shown=new Set([...B.slice(0,70).map(p=>p.c),...A.map(p=>p.id),...C.map(x=>x.id)]),hits=[];
  if(n.length>1||HAN.test(n))for(const l of L==='en'?['en']:[L,'en'])for(const x of textsOf(l)){const k=x.id||x.m||x.top;if(shown.has(k))continue;let best=null;const all=RX.every(R_=>x.s.some(([,f])=>R_.test(f)));if(!all)continue;for(const y of x.s){const c=RX.filter(R_=>R_.test(y[1])).length;if(!best||c>best[0])best=[c,y]}shown.add(k);hits.push([x,best[1][0],best[1][1]])}
  const snip=(t,f)=>{const m=RX.map(R_=>f.search(R_)).filter(i=>i>=0).sort((a,b)=>a-b)[0]||0,q=f.length===t.length?m:0,a=q>45?t.indexOf(' ',q-40)+1||q-20:0,cut=t.slice(a,a+130),w=W.map(esc_).join('|');const c=fl(cut).length===cut.length?[...fl(cut).matchAll(new RegExp(w,'g'))]:[];let o='',p=0;for(const y of c){o+=esc(cut.slice(p,y.index))+'<mark>'+esc(cut.slice(y.index,y.index+y[0].length))+'</mark>';p=y.index+y[0].length}return(a?'… ':'')+o+esc(cut.slice(p))+(a+130<t.length?' …':'')};
  const rowT=([x,t,f])=>x.top?`<button class="hit" data-top="${x.top}"><span>${topName(x.top)}</span><small>${snip(t,f)}</small></button>`:`<button class="hit" ${x.m?`data-m="${x.m}"`:`data-id="${x.id}"`}><span>${x.m?T(mers[x.m].e,mers[x.m].z):items[x.id]?T(items[x.id].e,items[x.id].z):parts[x.id]?T(parts[x.id].e,parts[x.id].z):x.id+' '+N0(pts[x.id].r,pts[x.id].z)}</span><small>${snip(t,f)}</small></button>`;
  $('#res').innerHTML=(names.length?`<h3>${T('Names','名稱')} <span class="n">${names.length}</span></h3>`+names.join(''):'')+(hits.length?`<h3>${T('In the texts','內文')} <span class="n">${hits.length}</span></h3>`+hits.slice(0,80).map(rowT).join(''):'')||`<p>${T('Nothing found. Try a shorter word, a code such as LI4.','找不到，請試較短的詞、代號（如 LI4）或中文名稱。')}</p>`;BI=false}
const topName=k=>{const [t,i]=k.split(':');return plain_($$('#'+t+' details.big>summary')[i].querySelector(zh?'.zh':'.en')||$$('#'+t+' details.big>summary')[i])},topRow=d=>{const t=d.closest('#care')?'care':'myst',i=$$('#'+t+' details.big').indexOf(d);return `<button class="hit" data-top="${t}:${i}"><span>${topName(t+':'+i)}</span></button>`};
function merList(){const h=new Date().getHours(),now=D.meridians.slice(0,12).find(x=>{const s=+x.h.slice(0,2);return h===s||h===(s+1)%24});
  return `<h2>${T('Meridians','經絡')}</h2><p class="sub">${T('Choose one to see its path on the body.','選一條經脈，看它在身上的循行。')}</p><div class="list">${D.meridians.map(x=>`<button data-m="${x.c}"><i class="dot" style="background:${x.col}"></i><b>${x.c}</b><span>${T(x.e,x.z)}</span><span class="sub">${x.h?x.h+T(' h',' 時'):''}${x===now?`<em>${T('now','當令')}</em>`:''}</span></button>`).join('')}</div>`}
/* show the current state */
function render(){sel=at.sel||null;mer=at.mer||null;if(!D)return;const t=at.t,read=t==='care'||t==='myst'||!!TAB[t]&&!at.it,deep=!!(sel||mer);
  $$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));['find','mer','care','myst'].forEach(x=>$('#'+x).hidden=x!==t);
  $('.app').classList.toggle('read',read);
  const u=above(),deepIn=inside(at);$('nav').hidden=deepIn;$('#bar').hidden=!deepIn;$('#up').hidden=!inside(u)&&u.t==='find'&&!u.q;$('#upname').textContent=nameOf(u).replace(/&#(\d+);/g,(m,c)=>String.fromCharCode(c));
  for(const k of['care','myst']){const box=$('#'+k),one=k===t&&at.top!=null;box.classList.toggle('solo',one);$$('#'+k+' details.big').forEach((d,i)=>{d.hidden=one&&i!==at.top;d.open=one&&i===at.top})}
  $('#layers').hidden=t!=='find'||deepIn;
  $('#layers').innerHTML=SUBS.map(k=>`<button data-sub="${k}" aria-pressed="${at.sub===k}">${T({nerve:'Nerves',tissue:'Ligaments',points:'Points'}[k]||SYS[k][0],SYS[k][1])}</button>`).join('');
  $('#home').hidden=t!=='find'||deep||!!at.sub;
  const SE=items.s_sensory.a.concat('teeth');const on=both(t==='close'||at.it==='s_sensory'||SE.includes(sel));BI=on;
  const eb=$('#eng');eb.hidden=L==='en';eb.setAttribute('aria-pressed',on);eb.textContent=(on?'✓':'+')+' English';
  $('#detail').innerHTML=t!=='find'?'':sel?parts[sel]?partHtml(parts[sel]):pointHtml(pts[sel]):at.sub?listHtml(at.sub):'';
  const cu=t==='close'&&at.it;$('#close').hidden=!cu;$('#close').innerHTML=cu?closeSvg(items[at.it]):'';$('#views').hidden=!!cu;lab.hidden=!!cu;
  $('#item').hidden=!TAB[t];$('#item').innerHTML=at.it?itemHtml(items[at.it]):TAB[t]?itemList(t):'';
  $('#mer').innerHTML=t!=='mer'?'':mer?merHtml(mers[mer]):merList();
  BI=false;
  $('footer').hidden=deepIn;paint()}
const FRONT={BL:180,DU:180,SI:180,TE:150,GB:80,LI:35};
function aim(){moved(false);const p=parts[sel],q=pts[sel];
  if(at.it&&items[at.it].tab==='close')return;if(at.it){const x=items[at.it],v=shows(x),P=[...v.m,...v.t].map(k=>parts[k]).filter(p=>p&&mesh[p.id]);if(v.l&&v.l!=='marrow'||!P.length)return whole(0);
    const lo=[0,1,2].map(i=>Math.min(...P.map(p=>p.b[i]))),hi=[3,4,5].map(i=>Math.max(...P.map(p=>p.b[i]))),az=P.length===1?P[0].az:0;
    return hi[2]-lo[2]>1100?whole(0):goTo(V([0,1,2].map(i=>(lo[i]+hi[i])/2)),Math.max(560,fit(hi[0]-lo[0]+110,hi[2]-lo[2]+150)*1.1),az)}
  if(p){const b=p.b,c=V([(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2]),side=p.az%180===90;goTo(c,Math.max(260,fit((side?b[4]-b[1]:b[3]-b[0])+60,b[5]-b[2]+110)*1.12),p.az)}
  else if(q)goTo(V(q.p),620,q.v[0],q.v[1]*Math.PI/180);
  else if(mer)whole(FRONT[mer]||0);
  else if(at.sub==='gland')goTo(V([0,-90,1170]),fit(420,860),0);
  else if(at.sub==='organ')goTo(V([0,-90,1120]),fit(420,640),0);
  else if(at.sub==='nerve')goTo(V([0,-85,1130]),fit(600,1080),0);
  else whole(0)}
function go(next,o={}){hush();const B=$('#body');if(!o.up){at.y=B.scrollTop;at.open=$$('#detail details,#item details').map(d=>d.open);if(o.fresh)trail=[];else trail.push(at)}
  at={t:'find',sub:null,sel:null,mer:null,it:null,top:null,...next};render();
  if(o.up&&at.open)$$('#detail details,#item details').forEach((d,i)=>d.open=!!at.open[i]);if(o.up&&at.q){$('#q').value=at.q;search()}else if($('#q').value)clearQ();speakers();B.scrollTop=o.up?at.y||0:0;
  if(at.t==='find'||at.t==='mer'||at.it){size();aim()}
  try{history.replaceState(null,'',sel||at.it?'#'+(sel||at.it).replace(/_/g,'-'):location.pathname+location.search)}catch{}}
function up(){const a=above();trail.pop();go(a,{up:1})}
function pick(id,speak){if(id[0]==='m'&&mers[id.slice(1)])return trace(id.slice(1),speak);if(items[id]){if(id!==at.it){go({t:items[id].tab,it:id});if(speak)say(id,'auto')}return}if(!parts[id]&&!pts[id]||id===sel)return;
  go({sub:parts[id]?parts[id].s:'points',sel:id});if(speak)say(id,'auto')}
function trace(m,speak){go({t:'mer',mer:m});if(speak)say('m'+m,'auto')}
function mystery(){const f=(t,b)=>`<details class="big"><summary>${t}</summary><div>${b}</div></details>`;$('#mlist').innerHTML=MYSTERIES.map(m=>f(T(m.e,m.z),`<p><b>${T('Old idea','古人的說法')}</b><br>${T(m.o,m.oz)}</p><p><b>${T('What science sees','科學怎麼看')}</b><br>${T(m.n,m.nz)}</p><p><b>${T('Where they meet','兩者的交會')}</b><br>${T(m.v,m.vz)}</p><p class="sub">${T('See on the body','在人體上看')}</p>${chips(m.g.split(','))}`)).join('')
  +f(T('Eight misprints on a common wall chart','常見掛圖上的八處誤植'),`<p>${T('One printed table of common body points gives these locations. They differ from the WHO standard.','一張印刷的《常用體穴參考表》有以下位置與世界衛生組織標準不同。')}</p><table><tr><th>${T('Point','穴位')}</th><th>${T('Chart says','掛圖寫')}</th><th>${T('Standard','標準')}</th></tr>${CHART.map(c=>`<tr><td><button class="chip p" data-id="${c[0]}">${c[0]} ${N(pts[c[0]].r,c[1])}</button></td><td>${T(c[2],c[3])}</td><td><b>${T(c[4],c[5])}</b></td></tr>`).join('')}</table>`)}
// page texts written in index.html: swap each English block for its translation
const units=[];$$('.en').forEach(b=>{const k=[...b.querySelectorAll('p,li,h2,h3')];(k.length?k:[b]).forEach(e=>units.push([e,e.innerHTML.trim(),!!e.closest('#home,#care,#myst')]))});
// Chinese stands before its English when both are shown
$$('#home .zh,#care .zh,#myst .zh').forEach(z=>{const e=z.previousElementSibling;if(e&&e.matches('.en'))e.before(z)});
async function loadLang(){if(own()&&!DICT[L])try{DICT[L]=await fetch('lang-'+L+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(L);return r.json()})}catch(e){console.error(e);L='en'}lang()}
function setLang(v){L=v;zh=L==='zh';try{localStorage.setItem('hbo-lang',L)}catch{}loadLang()}
function lang(){zh=L==='zh';document.documentElement.classList.toggle('both',both());units.forEach(([e,t,pg])=>{BI=pg&&both()&&!zh;const h=zh?t:T(t);BI=false;if(e.innerHTML!==h)e.innerHTML=h});$('#q').placeholder=T('Search everything: knee, vitamin D, ST36','搜尋全部內容：膝蓋、維生素D、ST36');$('#q').setAttribute('aria-label',T0('Search','搜尋'));$('#qx').setAttribute('aria-label',T0('Clear','清除'));hush();document.documentElement.lang=LANGS[L][1];
  $('#lang').innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}" lang="${v[1]}">${v[0]}</option>`).join('');$('#lang').value=L;$('#lang').setAttribute('aria-label',T('Language','語言'));if(!D)return;BI=both();mystery();$$('[data-go]').forEach(e=>e.innerHTML=e.dataset.go.split(',').map(chip).join(''));BI=false;$$('.big .rd').forEach(b=>b.setAttribute('aria-label',T0('Read aloud','朗讀')));render();speakers();search();draw()}
// the "+ English" button: keeps open sections open
function eng(){EN=$('#eng').getAttribute('aria-pressed')!=='true';try{localStorage.setItem('hbo-en',EN?1:0)}catch{}const D_=()=>$$('#detail details,#item details,#mer details'),o=D_().map(d=>d.open),y=$('#body').scrollTop;lang();D_().forEach((d,i)=>d.open=!!o[i]);$('#body').scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.classList.contains('rd')){e.preventDefault();readFrom(b);return}
  if(d.say){hush();say(d.say,d.l)}
  else if(b.id==='qx'){clearQ();$('#q').focus()}
  else if(b.id==='again')start();
  else if(b.id==='eng')eng();
  else if(!D)return;
  else if(b.closest('#res')){at.q=$('#q').value.trim();if(d.top){const [t,i]=d.top.split(':');go({t,top:+i})}else if(d.id&&(d.id===sel||d.id===at.it)||d.m&&d.m===mer)clearQ();else d.id?pick(d.id,1):trace(d.m,1)}
  else if(d.t)go({t:d.t},{fresh:1});else if(b.id==='main'){go({},{fresh:1})}else if(b.id==='up')up();else if(d.sub)go({sub:d.sub},{fresh:!at.it});
  else if(d.v){goTo(ctl.target.clone(),cam.position.distanceTo(ctl.target),+d.v);moved(true)}else if(b.id==='back')aim();
  else if(d.id)pick(d.id,1);else if(d.m)trace(d.m,1)});
$('#close').addEventListener('click',e=>{const p=e.target.closest('[data-id]');if(p)pick(p.dataset.id,1)});
// a topic opens as a page of its own
for(const k of['care','myst'])$('#'+k).addEventListener('click',e=>{const m=e.target.closest('.big>summary');if(!m)return;e.preventDefault();if(at.top==null)go({t:k,top:$$('#'+k+' details.big').indexOf(m.parentElement)})});
$('#lang').addEventListener('change',e=>setLang(e.target.value));
let qt;$('#q').addEventListener('input',()=>{if(!D)return;hush();at.q=null;clearTimeout(qt);if(!$('#q').value)search();else qt=setTimeout(()=>{search();$('#body').scrollTop=0},160)});$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(qt);if(D)search();e.target.blur()}else if(e.key==='Escape')clearQ()});
if(window.speechSynthesis)speechSynthesis.getVoices();window.addEventListener('pagehide',hush);

/* ---------- loading ---------- */
const SIZE={"atlas.json": 214085, "lines.json": 55584, "mesh-muscle.json": 3143205, "mesh-bone.json": 1392133, "mesh-skin.json": 408391, "mesh-inner.json": 2261325};const total=Object.values(SIZE).reduce((a,b)=>a+b);
const done_={},pct=()=>{const e=$('#pct');if(e)e.textContent=Math.min(99,Math.round(Object.values(done_).reduce((a,b)=>a+b,0)/total*100))+'%'},wait=ms=>new Promise(r=>setTimeout(r,ms));
// one file, tried up to 4 times; a try that stands still for 20 seconds is given up. Later tries skip the browser's saved copy
async function get(f){for(let n=0;;n++){const c=new AbortController();let tm;const alive=()=>{clearTimeout(tm);tm=setTimeout(()=>c.abort(),2e4)};
  try{alive();const r=await fetch(f,{cache:n?'reload':'no-cache',signal:c.signal});if(!r.ok)throw Error(f+' '+r.status);const rd=r.body.getReader(),ch=[];done_[f]=0;
    for(;;){alive();const {done,value}=await rd.read();if(done)break;ch.push(value);done_[f]+=value.length;pct()}
    const x=JSON.parse(await new Blob(ch).text());clearTimeout(tm);return x}
  catch(e){clearTimeout(tm);done_[f]=0;if(n>2)throw e;await wait([800,2500,6000][n])}}}
const LOAD0=$('#load').innerHTML,have={};
async function start(){$('#load').hidden=false;$('#load').innerHTML=LOAD0;try{
  if(!D){D=await get('atlas.json');D.parts.forEach(p=>parts[p.id]=p);D.points.forEach(p=>pts[p.c]=p);D.meridians.forEach(m=>mers[m.c]=m);lang();whole(0)}
  for(const f of['mesh-muscle.json','lines.json','mesh-bone.json','mesh-skin.json','mesh-inner.json'])if(!have[f]){const x=await get(f);f==='lines.json'?buildPoints(x):x.forEach(addMesh);have[f]=1;paint()}
  $('#load').hidden=true;const h=decodeURIComponent(location.hash.slice(1)).replace(/-/g,'_');if(sel||mer||at.it)aim();else if(parts[h]||pts[h]||items[h])pick(h);
  getClips()}catch(err){console.error(err);$('#load').innerHTML=`<button id="again">${T('The body did not load fully. Tap to try again.','人體未完全載入，點此重試。')}</button>`}}
(async()=>{await loadLang();size();cam.position.set(0,0,4200);await start()})();
// a newer version on the server: offer one tap to fetch it. Any failure is ignored, so the page works without it
const VER=/\d{4}-\d\d-\d\d [A-Z]+/,mine=(document.querySelector('footer').textContent.match(VER)||[''])[0];let newer='',seen=0;
async function checkNew(){if(!mine||newer||Date.now()-seen<6e4)return;seen=Date.now();try{const r=await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=((await r.text()).match(VER)||[''])[0];if(v>mine){newer=v;$('#newver').hidden=false}}catch{}}
$('#newver').addEventListener('click',async()=>{const b=$('#newver');b.disabled=true;try{await Promise.all([...document.scripts].map(x=>x.src).filter(u=>u.startsWith(location.origin)).map(u=>fetch(u,{cache:'reload'})))}catch{}
  const u=new URL(location.href);u.searchParams.set('v',newer.split(' ')[1]);u.searchParams.set('t',Date.now());location.replace(u)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkNew()});checkNew();
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1).replace(/-/g,'_');if(D&&h!==sel&&h!==at.it)pick(h)});
}
