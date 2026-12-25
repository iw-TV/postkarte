/* ---------- Notizen: kurze handschriftliche Hinweise, jede nur einmal. Antippen oder Befolgen lässt sie verschwinden ---------- */
const NK='postcard-notes-1';let nMerk={},nZeit=0,nAn='';try{nMerk=JSON.parse(localStorage.getItem(NK))||{}}catch{}
const reiter=()=>+document.querySelector('#steps [aria-pressed=true]')?.dataset.s;
// Welche Notiz ist gerade dran?
function nDran(){if(!card||post||tippt||busy||film>=0||document.body.dataset.view!='build'||document.querySelector('dialog[open]'))return'';const n=reiter(),name=S.von.trim()||S.sig;
  if(n==1&&!nMerk.dreh&&want==0)return'dreh';if(n==2&&want&&!name&&!nMerk.name)return'name';if(n==2&&want&&name&&cur('an').trim()&&!nMerk.post)return'post';return''}
function nWeg(k){if(nMerk[k])return;nMerk[k]=1;try{localStorage.setItem(NK,JSON.stringify(nMerk))}catch{}notiz()}
const nZurueck=()=>{nMerk={};try{localStorage.removeItem(NK)}catch{}};
// Erst kurz warten: Wer gerade etwas tut, soll nicht unterbrochen werden
function notiz(){clearTimeout(nZeit);const k=nDran();if(k!=nAn){const e=$('nz');nAn='';if(e.firstChild){e.className='weg';setTimeout(()=>{if(!nAn)e.replaceChildren()},calm?0:320)}}if(k)nZeit=setTimeout(()=>nZeig(k),nAn?0:900)}
function nZeig(k){if(nDran()!=k)return;const e=$('nz'),neu=nAn!=k,r=$('c').getBoundingClientRect(),fs=clamp(r.width*.12,25,38),X=innerWidth;let b=e.querySelector('button');
  if(neu||!b){e.className='';e.innerHTML='<svg aria-hidden="true" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></svg>';b=document.createElement('button');b.type='button';b.textContent=tr().nz[k];b.title=tr().nx;b.onclick=()=>nWeg(k);e.append(b);nAn=k}
  const s=e.querySelector('svg');b.className=k;b.style.fontSize=fs+'px';const w=b.offsetWidth,h=b.offsetHeight,setz=(x,y)=>{b.style.left=x+'px';b.style.top=y+'px';return[x,y]},p=[],spitze=(x,y,a,l=11)=>p.push(`M${x+Math.cos(a+2.6)*l} ${y+Math.sin(a+2.6)*l}L${x} ${y}L${x+Math.cos(a-2.6)*l} ${y+Math.sin(a-2.6)*l}`);
  if(k=='dreh'){const y=r.top+r.height*.888,m=r.left+r.width/2,q=w/2-4,ho=r.top+r.height*.8;for(const e of[-1,1]){const x=m+e*r.width*.435;p.push(`M${m+e*q} ${y}Q${x-e*4} ${y-2} ${x} ${ho}`);spitze(x,ho,-1.57+e*.12,9)}setz(m-w/2,y-h/2);s.setAttribute('stroke','#FBF4EC')}
  else{const g=$('gif').getBoundingClientRect(),breit=X>=900;s.setAttribute('stroke','currentColor');
    if(k=='post'&&breit){if($('sigrow').getBoundingClientRect().bottom>g.top-h-26){e.replaceChildren();nAn='';return}const[x,y]=setz(g.right-w,g.top-h-32);p.push(`M${x+w*.6} ${y+h-4}Q${x+w*.62} ${y+h+8} ${g.right-g.width/2} ${g.top-6}`);spitze(g.right-g.width/2,g.top-6,1.75)}
    else{const m=r.width/W,sx=r.left+(card.sp?.[0]||160)*m,sy=r.top+(card.sp?.[1]||560)*m,y0=clamp(sy+16,r.top+r.height*.67,r.bottom-h-4),[x,y]=setz(Math.min(r.right+34,X-10)-w,y0);
      if(k=='name'){const zx=sx+7,my=Math.max(y+fs*.4,sy);p.push(`M${x-5} ${y+fs*.5}Q${(x+zx)/2} ${my+6} ${zx} ${sy}`);spitze(zx,sy,Math.atan2(sy-my-6,zx-(x+zx)/2));const q=$('sign').getBoundingClientRect(),a=q.width/2+9,c=q.height/2+7,cx=q.left+q.width/2,cy=q.top+q.height/2;if(q.width)p.push(`M${cx-a*.6} ${cy-c*.92}C${cx+a*.5} ${cy-c*1.3} ${cx+a*1.1} ${cy-c*.6} ${cx+a} ${cy+c*.1}C${cx+a*.9} ${cy+c*1.2} ${cx-a*.5} ${cy+c*1.2} ${cx-a*.9} ${cy+c*.6}C${cx-a*1.2} ${cy-c*.3} ${cx-a*.8} ${cy-c*.9} ${cx-a*.3} ${cy-c*1.05}`)}
      else{const my=g.top+g.height/2;p.push(`M${x+w-8} ${y+h}Q${X-5} ${y+h+16} ${X-5} ${y+h+70}L${X-5} ${my-22}Q${X-5} ${my} ${g.right+2} ${my}`);spitze(g.right+2,my,Math.PI,8)}}}
  s.setAttribute('viewBox',`0 0 ${X} ${innerHeight}`);s.replaceChildren(...p.map(d=>{const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',d);q.setAttribute('pathLength',1);return q}))}
