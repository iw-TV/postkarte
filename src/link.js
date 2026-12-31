/* ---------- Karte als Link: der ganze Inhalt steckt hinter dem „#“, das kein Browser an den Server schickt ---------- */
// Links gelten 24 Stunden. Ohne Server prüft das die Seite beim Öffnen: Der Zeitpunkt steht mit im Link
const FRIST=864e5;let linkBis=0;
const bisText=(l,ms)=>new Date(ms).toLocaleString(l=='de'?'de-DE':'en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const SITE='https://iw-tv.github.io/postkarte/';
// Unterschrift verkleinern: eng liegende Punkte weglassen, Kurven behalten, nur Abstände speichern
const sigKlein=sig=>{let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const s of sig)for(const q of s){a=Math.min(a,q[0]);d=Math.max(d,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[1])}const k=Math.min(1,300/Math.max(d-a,e-b,1)),t0=sig[0][0][2];
  const kurz=s=>{const o=[s[0]];for(let i=1;i<s.length-1;i++){const p=o.at(-1),q=s[i],n=s[i+1],r=Math.hypot(q[0]-p[0],q[1]-p[1])*k,w=Math.abs(Math.atan2(n[1]-q[1],n[0]-q[0])-Math.atan2(q[1]-p[1],q[0]-p[0])),k2=Math.min(w,TAU-w);if(r>9||r>2.2&&k2>.32)o.push(q)}if(s.length>1)o.push(s.at(-1));return o};
  let x=0,y=0,t=0;return sig.map(s=>kurz(s).flatMap(q=>{const X=Math.round((q[0]-a)*k),Y=Math.round((q[1]-b)*k),T=Math.round((q[2]-t0)*k),r=[X-x,Y-y,T-t];x=X;y=Y;t=T;return r}))};
const sigGross=l=>{let x=0,y=0,t=0,n=0;return l.slice(0,80).map(s=>{const o=[];for(let i=0;i+2<s.length&&n<4000;i+=3,n++){x+=+s[i]||0;y+=+s[i+1]||0;t+=+s[i+2]||0;o.push([x,y,t])}return o}).filter(s=>s.length)};
const b64=u=>{let s='';for(const q of u)s+=String.fromCharCode(q);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const strom=async(u,f)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
// erstes Zeichen: 1 = gepackt, 0 = ungepackt (Browser ohne CompressionStream)
async function packen(){linkBis=Date.now()+FRIST;const st=state(),o={x:Math.floor(linkBis/6e4),c:S.city,m:+S.mode,g:S.guest,l:lang(),d:st.date,h:st.head,a:st.an,t:cur('msg'),u:st.cap};if(S.word)o.w=S.word;if(S.bg)o.b=COLS.indexOf(S.bg);if(S.more)o.e=S.more;if(st.show)o.y=st.show;if(S.mk)o.i=S.mk;if(S.von)o.v=S.von;if(S.adr)o.r=S.adr;if(S.sig)o.s=sigKlein(S.sig);
  const u=new TextEncoder().encode(JSON.stringify(o));return window.CompressionStream?'1'+b64(await strom(u,new CompressionStream('deflate-raw'))):'0'+b64(u)}
// Fremde Daten: nur Bekanntes übernehmen, alles andere verwerfen oder kürzen
async function auspacken(s){let u=un64(s.slice(1));if(s[0]=='1')u=await strom(u,new DecompressionStream('deflate-raw'));else if(s[0]!='0')throw Error('Format');const o=JSON.parse(new TextDecoder().decode(u)),z=(v,n)=>String(v??'').slice(0,n);if(!CITY[o.c])throw Error('Motiv');
  // Frist: höchstens 24 Stunden in der Zukunft (plus etwas Luft für falsch gehende Uhren). Links aus Version 1.6 haben nur ein Datum
  const alt=/^(\d\d)\.(\d\d)\.(\d{4})$/.exec(o.d),ende=Number.isFinite(o.x)?o.x*6e4:alt?+new Date(+alt[3],alt[2]-1,+alt[1]+2):0;if(!(ende>Date.now())||ende>Date.now()+2*FRIST)throw Error('Frist');
  const l=o.l=='de'?'de':'en',von=z(o.v,30);return{date:/^\d\d\.\d\d\.\d{4}$/.test(o.d)?o.d:today(),von,an:z(o.a,40).trim(),lang:l,S:{v:3,city:o.c,mode:[8,9,10,4,7].includes(o.m)?o.m:10,guest:TX.en.guests[o.g]?o.g:'all',more:o.e=='all'||GREET[o.e]?o.e:'',lang:l,bg:COLS[o.b]||'',word:z(o.w,24),von,adr:z(o.r,110),dro:Array.isArray(o.y)?1:0,abl:Array.isArray(o.y)?'eigen':'hier',seq:schritte(o.y),mk:Object.hasOwn(MARKEN,o.i)?o.i:'',stamp:0,sig:Array.isArray(o.s)&&o.s.length&&o.s.every(Array.isArray)?sigGross(o.s):null,ed:{[l]:{head:z(o.h,60),an:z(o.a,40),msg:z(o.t,700),['cap_'+o.c]:z(o.u,60)}}}}}
// Im Netz zeigt der Link auf /p/, damit Messenger einen Umschlag als Vorschau zeigen
async function linkZur(){const k=await packen();if(window.claude)return SITE+'p/#'+k;return/^http/.test(location.protocol)?location.origin+location.pathname.replace(/[^/]*$/,'')+'p/#'+k:location.href.split('#')[0]+'#k='+k}
