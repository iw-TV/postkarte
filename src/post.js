/* ---------- Empfang: Wer einen Link öffnet, findet einen Umschlag. Antippen holt die Karte heraus ---------- */
let post=null; // {s: Schritt 0 zu, 1 Lasche auf, 2 Karte steigt, 3 offen; an, von, date, lang, fund}
const PT=()=>TX[post?.lang||S.ui];
// Überschrift so groß wie möglich: am liebsten eine Zeile, sonst zwei
function pTitel(){const e=$('ph'),w=$('po').clientWidth;for(const[ws,a,b]of[['nowrap',.235,.17],['normal',.235,.06]]){e.style.whiteSpace=ws;for(let z=w*a;z>w*b;z-=1.5){e.style.fontSize=z+'px';if(e.scrollWidth<=w+1&&e.scrollHeight<=w*.5+2)return}}}
function pSchritt(n){post.s=n;const p=$('post'),t=PT();p.className='s'+n;for(const e of[$('pk'),$('pz')])e.inert=n<3;$('pz').tabIndex=n<3?-1:0;$('ph').textContent=post.kaputt?t[post.kaputt]:t.pA(post.an);$('pn').textContent=post.von&&!S.sig?t.pV(post.von):'';$('pa').textContent=post.kaputt?t.pW:n<3?t.pO:t.pR;$('pz').textContent=t.flip;$('pq').textContent=n<3?t.pQ:t.pN;$('pq').hidden=!!post.kaputt;$('pm').hidden=n<3;pPs();if(!n)pTitel()}
function pPs(){const t=PT(),f=post.fund;$('pp').classList.toggle('da',post.s>2&&!!CITY[S.city].bote);$('pp').classList.toggle('fund',!!f);$('pt').textContent=post.s<3||!CITY[S.city].bote?'':f?t.pG:t.pS}
function pTon(an){S.mus=an?1:0;const b=$('pm');b.innerHTML=svg(an?'ton':'stumm');b.setAttribute('aria-pressed',!!an);b.setAttribute('aria-label',PT().mu);playMusic(S.mus)}
function pAuf(ton){if(post.s)return;pTon(ton);if(calm){pSchritt(3);$('pa').focus();return}pSchritt(1);post.t=[setTimeout(()=>{pSchritt(2);again()},460),setTimeout(()=>{pSchritt(3);wach()},1080)]}
function pZu(){post.t?.forEach(clearTimeout);pTon(0);post.fund=0;az=el=0;side(0);pSchritt(0)}
// Ansicht einrichten: dieselbe Karte wie im Baukasten, nur im Umschlag statt auf der Bühne
function pStart(){document.documentElement.lang=post.lang;document.title=post.kaputt?PT()[post.kaputt]:PT().pA(post.an);$('pk').append($('c'));$('c').setAttribute('aria-label',PT().cAlt);const s=$('ps'),x=s.getContext('2d');x.translate(5,5);x.scale(2,2);card.marke(x,state(),0,0);if(S.sig){const g=$('pu');g.hidden=false;const P=S.sig.flat(),q=i=>Math.max(...P.map(e=>e[i]))-Math.min(...P.map(e=>e[i])),k=Math.min(460/Math.max(q(0),1),134/Math.max(q(1),1),1.6);drawSig(g.getContext('2d'),S.sig,(480-q(0)*k)/2,8,460,134,1,'#1D3557',5)}
  $('pa').onclick=()=>post.kaputt||post.s>2?antworten():pAuf(1);$('pq').onclick=()=>post.s>2?pZu():pAuf(0);$('pz').onclick=()=>side(want==0);$('pm').onclick=()=>pTon(!S.mus);addEventListener('resize',()=>{if(post&&!post.s)pTitel()});pSchritt(0);music(48000).catch(()=>{})}
// Zurückschicken: eigener Entwurf kommt wieder, die Namen sind schon getauscht
function antworten(){const{an,von,mein,kaputt}=post;pTon(0);post.t?.forEach(clearTimeout);post=null;Object.assign(S,mein);S.mus=0;if(!kaputt){if(von)(S.ed[lang()]||={}).an=von;if(an&&!S.von&&!S.sig)S.von=an}$('stage').prepend($('c'));$('post').hidden=true;az=el=0;history.replaceState(null,'','#build');text();view('build');cols();stamps();step(1);keep();resize();sigView();again();notiz()}
// Wo der Bote gerade auf der Karte steht, in Kartenmaßen (600 x 750)
function boteOrt(){const M=card.s.VP,[x,z,h=.3,k=1.15]=CITY[S.city].bote,y=h+1.7*k,w=M[3]*x+M[7]*y+M[11]*z+M[15];return[B+((M[0]*x+M[4]*y+M[8]*z+M[12])/w*.5+.5)*(W-2*B),B+(.5-(M[1]*x+M[5]*y+M[9]*z+M[13])/w*.5)*(H-B-BB)]}
// Getroffen? Nah genug und nicht verdeckt: Karte einmal mit und einmal ohne Boten zeichnen und vergleichen
function boteTreffer(e){if(!post||post.s<3||post.fund||want||ang||!CITY[S.city].bote)return false;const r=$('c').getBoundingClientRect(),[x,y]=boteOrt();if(Math.hypot((e.clientX-r.left)/r.width*W-x,(e.clientY-r.top)/r.height*H-y)>62)return false;
  const v={b:1,t:.3,lit:1,az,el,gr:['',1]},g=36*card.k,st={...state(),R:1,eco:0},[p,q]=[true,false].map(bote=>card.front({...st,bote},v).getContext('2d').getImageData(Math.round(x*card.k-g),Math.round(y*card.k-g),2*g,2*g).data);let n=0;for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>60)n++;wach();
  if(n<g*g*.05)return false;post.fund=performance.now();pPs();return true}
// Kreis um den gefundenen Boten, wie mit dem Stift gezogen
function boteKreis(now){if(!post?.fund||ang||want)return;const u=(now-post.fund)/1000,a=calm?1:clamp(u/.5);if(u>4&&!calm)return;const[x,y]=boteOrt();ctx.setTransform(card.k,0,0,card.k,0,0);ctx.strokeStyle='#F3C277';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.ellipse(x,y,46,42,-.2,-1.9,-1.9+a*6.6);ctx.stroke()}
