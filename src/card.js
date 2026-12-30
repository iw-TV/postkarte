// eigene Adresse auf der Rückseite, damit Empfänger den Baukasten finden
const HOST=!window.claude&&/^https/.test(location.protocol)?' · '+(location.host+location.pathname).replace(/\/(index\.html)?$/,''):'';
/* ---------- Karte: Vorderseite, Rückseite, Endlosschleife ---------- */
const N=n=>n.toLocaleString('de-DE');
// Eine Karte je Stadt; Farben und Schrift sind Teil der Stadt
const KINDS=Object.fromEntries(Object.entries(CITY).map(([k,c])=>[k,{az:k=='london'||k=='newyork'?.3:-.3,el:c.el||.25,sun:k=='london'||k=='newyork'?.95:-1,mode:0,th:{anlass:c.anlass,bg:c.bg,big:'#F2ECE0',ink:'#F2ECE0',acc:c.acc||'#C9405C',tree:c.tree,fol:c.tree=='cedar'?'#3F7050':'#3E6E4C',fur:'#8F6A4C',ramp:['#1F1C20','#4A4348','#857B80','#BDB4B6'],snow:['#F6F3EE','#C9CDD3'],glow:'#F3C277'},de:{an:'',wer:'',line:c.cap.de},en:{an:'',wer:'',line:c.cap.en}}]));
// [eine Person|mehrere] auflösen
const num=(q,pl)=>q.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>pl?b:a);
const today=()=>{const d=new Date,p=x=>String(x).padStart(2,'0');return`${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()}`};
// großes Wort: Stadtname oder eigenes Wort, längere Texte auf zwei Zeilen
const words=st=>{const w=(st.word||'').trim().toUpperCase();if(!w)return CITY[st.kind].names[st.lang];const p=w.split(/\s+/);if(p.length<2)return[w];let b=1,m=1e9;for(let i=1;i<p.length;i++){const d=Math.max(p.slice(0,i).join(' ').length,p.slice(i).join(' ').length);if(d<m){m=d;b=i}}return[p.slice(0,b).join(' '),p.slice(b).join(' ')]};
const W=600,H=750,B=16,BB=56,DUR=16.5;
const T={front:.9,un:1.7,build:5.2,flip:8.2,back:8.9,flip2:15.8}, // Drehbuch der Endlosschleife in Sekunden
  TS={front:.4,un:1,build:2.4,flip:10.6,back:11.3,flip2:15.8},drehbuch=st=>st.show?.length?TS:T; // mit Drohnenshow bleibt die Vorderseite länger stehen, damit die Abfolge hineinpasst
const px=(c,s,f,x,y,al='left',col)=>{c.font=f;c.textAlign=al;if(col)c.fillStyle=col;c.fillText(s,x,y)};
const F={big:'800 {}px "Sofia Sans Extra Condensed"',txt:'{}px "Sofia Sans"',pen:'{}px "Reenie Beanie"'},font=(k,s,w)=>(w?w+' ':'')+F[k].replace('{}',s);
class Card{
  constructor(scene){this.s=scene;this.mk=()=>document.createElement('canvas');this.f=this.mk();this.bk=this.mk()}
  size(k){for(const c of[this.f,this.bk])if(c.width!=W*k){c.width=W*k;c.height=H*k}this.k=k}
  // v: b Aufbau 0..1, t Schleifenzeit 0..1, az/el Kamera, hud Texte
  front(st,v){const kd=KINDS[st.kind],th=kd.th={...kd.th,bg:st.bg||CITY[st.kind].bg},k=this.k,c=this.f.getContext('2d'),line=CITY[st.kind].pen?'':st.cap??CITY[st.kind].cap[st.lang],R=st.R||2,IW=W-2*B,IH=H-B-BB;c.setTransform(k,0,0,k,0,0);c.fillStyle='#FAFAF7';c.fillRect(0,0,W,H);
    const nz=(st.seed%1000)/1000-.5,fit=(c,q,w,z,g=680)=>{do c.font=font('txt',z,g);while(c.measureText(q).width>w&&--z>9);return c.font};
    const bg=()=>{const a=this.bgc||=this.mk();a.width=IW*R;a.height=IH*R;const x=a.getContext('2d');x.scale(R,R);x.fillStyle=th.bg;x.fillRect(0,0,IW,IH);let g=x.createRadialGradient(IW/2,IH*.52,60,IW/2,IH*.52,IH*.72);g.addColorStop(0,'rgba(255,240,220,.17)');g.addColorStop(1,'rgba(0,0,10,.20)');x.fillStyle=g;x.fillRect(0,0,IW,IH);
      x.save();x.translate(IW/2,IH*.925);x.scale(1,.16);g=x.createRadialGradient(0,0,150,0,0,300);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-300,-300,600,600);x.restore();
      x.fillStyle=CITY[st.kind].big||th.big;x.globalAlpha=st.show?.length?.42:1;const ls=words(st),hh=ls.length>1?132:ls[0].length>8?196:256;ls.forEach((l,q)=>{if(!l)return;x.font=font('big',384);const tw=x.measureText(l).width,u=/[ÄÖÜ]/.test(l),cap=u?.905:.667,z=hh/(384*cap);x.save();x.translate(18,54+(q+1)*hh+q*10);x.scale((IW-36)/tw,z);x.fillText(l,0,0);x.restore()});return a};
    const g=(this.s.motiv!=st.kind&&this.s.city(st.kind),this.s).render({eco:st.eco||0,w:Math.round(IW*R),h:Math.round(IH*R),kind:st.guest||'none',mode:st.mode??0,seed:st.seed%97,b:v.b,t:v.t,az:kd.az+nz*.2+(v.az||0),el:clamp(kd.el+(v.el||0),.06,1.2),sun:kd.sun*.8+nz*.3,sunH:.62,lit:v.lit,bote:st.bote?{p:CITY[st.kind].bote,w:st.bw||0}:null,show:st.show?.length?{plan:st.plan||drohnenPlan(st),p:v.sh??.3}:null,th,zoom:CITY[st.kind].zoom||.875,cy:CITY[st.kind].cy||18.3*.875/(CITY[st.kind].zoom||.875),bg,bgKey:st.kind+(st.show?.length?'d':'')+R+th.bg+words(st).join()});
    c.save();c.beginPath();c.rect(B,B,IW,IH);c.clip();c.imageSmoothingQuality='high';if(st.flip&&v.b<1){const a=Math.PI*(1-smooth(.62,.98,v.b));c.fillStyle=th.bg;c.fillRect(B,B,IW,IH);c.translate(W/2,B+IH/2);c.rotate(a);const z=1+.2*Math.abs(Math.sin(a));c.scale(z,z);c.translate(-W/2,-B-IH/2)}
    c.drawImage(g,B,B,IW,IH);c.restore();this.labels(c,st,v,IW,IH);c.save();c.beginPath();c.rect(B,B,IW,IH);c.clip();
    // Untertitel als Handschrift im Bild, schreibt sich beim Einschalten der Lichter
    if(CITY[st.kind].pen){const q=st.cap??CITY[st.kind].cap[st.lang],m=v.lit;if(q&&m>0){let z=78;do c.font=font('pen',z);while(c.measureText(q).width>W-120&&--z>26);const n=c.measureText(q).width;c.save();c.translate(W/2,B+54+196+30+z*.38);c.rotate(-.035);c.beginPath();c.rect(-n/2-12,-z,(n+24)*m,z*1.6);c.clip();c.textAlign='center';c.fillStyle=c.strokeStyle='#F3C277';c.lineWidth=z/42;c.fillText(q,0,0);c.strokeText(q,0,0);c.restore()}}
    const fr=rng(st.seed+9);c.fillStyle='#FDFCF8';for(let i=0;i<(CITY[st.kind].snow??78);i++){const x0=fr()*W,y0=fr(),n=2+Math.floor(fr()*3),z=.8+n*.42+fr()*.7,p=fr()*TAU,y=(y0+v.t*n)%1*(H+10)-5;if(y>70){c.globalAlpha=.55+.4*fr();c.beginPath();c.arc(x0+Math.sin(v.t*TAU*3+p)*9,y,z,0,TAU);c.fill()}else fr()}c.globalAlpha=1;c.restore();
    {const[hd,al]=v.gr||[st.head,1];c.globalAlpha=al;px(c,hd,fit(c,hd,IW-40,36),B+20,B+44,'left',th.ink);c.globalAlpha=1}px(c,line,fit(c,line,IW,22,560),B,H-19,'left','#26313A');
    return this.f}
  // Wörter, die allein breiter als die Zeile sind (Straßennamen, Internetadressen): nach Binde- und Schrägstrich trennen, notfalls mitten im Wort
  brich(c,q,w){if(c.measureText(q).width<=w)return[q];const o=[];let l='';for(const t of q.split(/(?<=[-/.])/))for(const e of c.measureText(t).width>w?[...t]:[t]){if(l&&c.measureText(l+e).width>w){o.push(l);l=e}else l+=e}if(l)o.push(l);return o}
  wrap(c,s,w){const o=[];for(const p of s.split('\n')){let l='';for(const q of p.split(' ').flatMap(q=>this.brich(c,q,w))){const t=l?l+' '+q:q;if(c.measureText(t).width>w&&l){o.push(l);l=q}else l=t}o.push(l)}return o}
  // Satz für die Nachricht: sucht für jeden Absatz die Umbrüche mit dem ruhigsten rechten Rand.
  // Keine einzelnen Wörter in der letzten Zeile, keine Artikel, Bindewörter oder Zahlen am Zeilenende.
  satz(c,s,w){const o=[],kl=/^(ein|eine|einen|einem|einer|der|die|das|den|dem|des|und|oder|in|im|am|an|auf|aus|bei|zu|zum|zur|für|mit|von|vom|ich|a|an|the|and|or|of|to|on|at|for|with|your|my|is|\d+\.?)$/i;for(const p of s.split('\n')){const W=p.split(' ').filter(Boolean).flatMap(q=>this.brich(c,q,w)),n=W.length;if(!n){o.push('');continue}const sp=c.measureText(' ').width,m=W.map(q=>c.measureText(q).width),best=Array(n+1).fill(1e18),prev=Array(n+1).fill(0);best[0]=0;for(let j=1;j<=n;j++){let l=-sp;for(let i=j-1;i>=0;i--){l+=m[i]+sp;if(l>w&&i<j-1)break;const last=j==n,f=Math.max(0,w-l)/w;let k=last?(j-i==1&&n>2?.35:f>.7?.06:0):f*f+(kl.test(W[j-1])?.09:0)+(/[.!?]$/.test(W[j-1])?-.01:0)+(j-i==1?.05:0);k+=l>w?9:0;if(best[i]+k+.012<best[j]){best[j]=best[i]+k+.012;prev[j]=i}}}const z=[];for(let j=n;j>0;j=prev[j])z.unshift(W.slice(prev[j],j).join(' '));o.push(...z)}return o}
  back(st,w=1){const kd=KINDS[st.kind],th=kd.th,k=this.k,c=this.bk.getContext('2d'),L={...kd[st.lang],wer:num(kd[st.lang].wer,st.pl)},en=st.lang=='en',ac='#93324C',ink='#26313A';c.setTransform(k,0,0,k,0,0);c.fillStyle='#FAFAF7';c.fillRect(0,0,W,H);
    const nm=st.an.trim(),ns=nm.replace(/\s*[&+]\s*/g,en?' and ':' und '),msg=(nm?st.msg.replaceAll('{an}',ns):st.msg.replace(/^(Liebe[r]?|Dear|Hallo|Hi) \{an\}/,en?'Hello':'Hallo').replace(/ ?\{an\}/g,'')).trimEnd(),sig=st.sig&&st.sig.length?st.sig:null,X=378,CW=X-32-26,LH=1.02,PG=.52;
    c.fillStyle='#B8BFBA';c.fillRect(X,34,1.5,H-34-50);c.strokeStyle=c.fillStyle=ink;c.lineWidth=.6;c.font=font('pen',29);c.textAlign='right';c.fillText((!CITY[st.kind].theme&&(CITY[st.kind].cap[st.lang]||'').includes(', ')?CITY[st.kind].cap[st.lang].split(', ').pop()+', ':'')+st.date,X-18,54);
    const top=88,sh=sig?104:60,room=H-64-sh-top;let fs=41,ls;const hgt=()=>ls.reduce((a,l)=>a+(l?fs*LH:fs*PG),0);do{c.font=font('pen',fs);ls=this.satz(c,msg,CW)}while(hgt()>room&&--fs>17);
    let y=top+fs*.62,left=Math.round(msg.length*clamp(w/.72));c.textAlign='left';c.lineWidth=fs/60;for(const l of ls){if(left<=0)break;const q=l.slice(0,left);c.fillText(q,32,y);c.strokeText(q,32,y);left-=l.length+1;y+=l?fs*LH:fs*PG}
    const sy=Math.min(top+hgt()+fs*.3,H-54-sh),sw=clamp((w-.74)/.26);if(sig)drawSig(c,sig,34,sy,CW-40,sh-8,sw,'#1D3557',3);else{let z=Math.min(52,fs*1.18);do c.font=font('pen',z);while(c.measureText(st.von).width>CW&&--z>12);this.sp=[40+c.measureText(st.von).width,sy+fs*.42];c.fillText(st.von.slice(0,Math.round(st.von.length*sw)),32,sy+fs*.62)}
    const mx=W-28-104,my=34;this.marke(c,st,mx,my);
    // Stempel
    c.save();c.translate(mx-38,my+92);c.rotate(-.16+(st.seed%50-25)/250);c.globalAlpha=.8;c.strokeStyle=c.fillStyle='#2B2F33';c.lineWidth=1.6;for(const r of[41,27]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
    for(let i=0;i<5;i++){c.beginPath();for(let x=44;x<84;x+=3)c.lineTo(x,-20+i*10+Math.sin(x/9)*2.6);c.stroke()}
    const ring=(s,a0,d)=>{c.font=font('txt',10,700);c.textAlign='center';[...s].forEach((q,i)=>{const a=a0+(i-(s.length-1)/2)*d;c.save();c.rotate(a);c.fillText(q,0,-30.5);c.restore()})};ring(/weihnacht/i.test(st.head)?'WEIHNACHTEN':/christmas/i.test(st.head)?'CHRISTMAS':words(st).join(' ').slice(0,14),0,.23);ring(words(st).join(' ').slice(0,14),Math.PI,.23);
    px(c,st.date.slice(0,6),font('txt',14,700),0,-1,'center');px(c,st.date.slice(6),font('txt',14,700),0,13,'center');c.restore();
    // Anschrift auf vier Linien
    const AX=X+16,AW=W-28-AX,raw=[nm&&nm!=L.an?ns:L.wer,...st.adr.split('\n')].filter(Boolean);let as=38,ad;do{c.font=font('pen',as);ad=raw.flatMap(l=>this.wrap(c,l,AW-4))}while((ad.length>4||raw.some(l=>c.measureText(l).width>AW-5))&&--as>18);
    // Lange Anschriften: mehr Linien, enger gesetzt, statt Zeilen wegzulassen
    if(ad.length>4)for(as=26;as>13;as--){c.font=font('pen',as);ad=raw.flatMap(l=>this.wrap(c,l,AW-4));if(ad.length<=7)break}
    const nz=clamp(ad.length,4,8),nh=nz>4?Math.min(44,250/(nz-1)):52;for(let i=0;i<nz;i++){const q=318+i*nh;c.fillStyle='#B8BFBA';c.fillRect(AX,q+11,AW,1.3);if(ad[i]){c.fillStyle=c.strokeStyle=ink;c.lineWidth=as/65;c.textAlign='left';c.fillText(ad[i],AX+2,q);c.strokeText(ad[i],AX+2,q)}}
    const q=(st.seed>>>8).toString(16).toUpperCase().padStart(6,'0');px(c,en?`One of a kind, no. ${q}${HOST}`:`Unikat Nr. ${q}${HOST}`,font('txt',11,500),30,H-20,'left','#7A817D');
    px(c,en?'Vibe coded with Claude Opus 5.6':'Vibe Coding mit Claude Opus 5.6',font('txt',11,500),W-28,H-20,'right','#7A817D');
    return this.bk}
  // Marke mit Porträt oder Baum, auch als Siegel auf dem Umschlag
  marke(c,st,mx,my){const th=KINDS[st.kind].th,ac='#93324C';
    const mw=104,mh=132;c.fillStyle='#E3E7E3';c.fillRect(mx,my,mw,mh);c.fillStyle='#FAFAF7';const q8=8,hole=(a,b)=>{c.beginPath();c.arc(a,b,2.5,0,TAU);c.fill()};for(let i=0;i<=mw/q8;i++)for(const q of[my,my+mh])hole(mx+i*q8,q);for(let i=0;i<=mh/q8;i++)for(const q of[mx,mx+mw])hole(q,my+i*q8);
    c.fillStyle=st.bg||CITY[st.kind].bg;c.fillRect(mx+8,my+8,mw-16,mh-16);const im=st.stamp&&st.stamp.cv?st.stamp.cv(th):null;if(im){c.imageSmoothingEnabled=false;c.drawImage(im,mx+8,my+8,88,106);c.imageSmoothingEnabled=true}else this.mini(c,mx+52,my+98,th);
    c.fillStyle='#FAFAF7';c.fillRect(mx+8,my+106,mw-16,mh-114);px(c,(CITY[st.kind].theme||CITY[st.kind].anlass||st.kind=='village'?'':CITY[st.kind].marke||CITY[st.kind].names.en.join(' ').slice(0,8)),font('txt',12,700),mx+10,my+120,'left',ac);px(c,st.date.slice(6),font('txt',12,700),mx+mw-10,my+120,'right',ac);}
  mini(c,x,y,th){c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(x,y-46,38,0,TAU);c.fill();c.fillStyle='#F2ECE0';const el=(X,Y,a,b,w=0)=>{c.beginPath();c.ellipse(X,Y,a,b,w,0,TAU);c.fill()};
    // Geburtstag: Geschenk, Geburt: Kinderwagen, Danke: Blume, sonst Tannenbaum
    if(th.anlass=='geb'){c.fillRect(x-25,y-48,50,36);c.fillRect(x-29,y-60,58,13);c.fillStyle='#F3C277';c.fillRect(x-4,y-60,8,48);for(const e of[-1,1])el(x+e*11,y-67,11,6,e*-.45);return}
    if(th.anlass=='kind'){c.beginPath();c.arc(x,y-44,25,0,Math.PI);c.fill();c.beginPath();c.moveTo(x-2,y-48);c.arc(x-2,y-48,23,Math.PI,Math.PI*1.5);c.fill();c.strokeStyle='#F2ECE0';c.lineWidth=3;c.beginPath();c.moveTo(x+22,y-46);c.lineTo(x+31,y-60);c.stroke();c.fillStyle='#F3C277';for(const e of[-13,13])el(x+e,y-13,6.5,6.5);return}
    if(th.anlass=='dank'){c.fillRect(x-2,y-46,4,40);el(x+10,y-22,10,4.500,-.5);el(x-10,y-15,10,4.500,.5);for(let i=0;i<8;i++){const a=i/8*TAU;el(x+Math.cos(a)*15,y-60+Math.sin(a)*15,10.500,6,a)}c.fillStyle='#F3C277';el(x,y-60,8,8);return}
    for(let i=0;i<4;i++){const w=13+i*8,q=y-78+i*17;c.beginPath();c.moveTo(x,q-10);c.lineTo(x+w,q+18);c.lineTo(x-w,q+18);c.fill()}c.fillRect(x-3,y-10,6,9);c.fillStyle='#F3C277';c.beginPath();c.arc(x,y-91,4,0,TAU);c.fill()}
  // Erkennungsrahmen wie bei einer Roboterkamera: 3D-Kasten auf das Bild projiziert
  labels(c,st,v,IW,IH){const L=CITY[st.kind].label,b=v.b;if(!L||b<.12||st.mode!=8)return;const M=this.s.VP;c.save();c.beginPath();c.rect(B,B,IW,IH);c.clip();L.forEach(([q,de,en,p],i)=>{let a=1e9,d=1e9,e=-1e9,f=-1e9;for(let n=0;n<8;n++){const x=q[n&1?3:0],y=q[n&2?4:1],z=q[n&4?5:2],w=M[3]*x+M[7]*y+M[11]*z+M[15],X=B+((M[0]*x+M[4]*y+M[8]*z+M[12])/w*.5+.5)*IW,Y=B+(.5-(M[1]*x+M[5]*y+M[9]*z+M[13])/w*.5)*IH;a=Math.min(a,X);e=Math.max(e,X);d=Math.min(d,Y);f=Math.max(f,Y)}
      const t0=.3+i*.055,on=smooth(t0,t0+.05,b),off=p==1?1:1-smooth(.80,.95,b),k=on*off;if(k<=0)return;const s=1+.12*(1-on),mx=(a+e)/2,my=(d+f)/2,w=(e-a)*s,h=(f-d)*s,x=mx-w/2,y=my-h/2,l=Math.min(16,w*.25,h*.25);c.globalAlpha=k;c.strokeStyle=c.fillStyle=p==1?'#F3C277':'#EFE9DC';c.lineWidth=2.2;c.beginPath();for(const[u,g,r,m]of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){c.moveTo(u+r*l,g);c.lineTo(u,g);c.lineTo(u,g+m*l)}c.stroke();const T=(st.lang=='de'?de:en)+' '+(p*on).toFixed(2).replace('.',st.lang=='de'?',':'.');c.font=font('txt',17,680);const tw=c.measureText(T).width;c.fillRect(x-1,y-25,tw+12,23);c.fillStyle='#1B2426';c.textAlign='left';c.fillText(T,x+5,y-8)});c.restore()}
  // Karte perspektivisch wenden: a 0 = vorn, PI = hinten
  compose(c,a,st,front,back){const k=this.k,th=KINDS[st.kind].th;c.setTransform(k,0,0,k,0,0);const cs=Math.cos(a),im=cs>=0?front:back;if(!im)return;
    if(Math.abs(cs)>.9999){c.drawImage(im,0,0,W,H);return}
    c.fillStyle=st.bote?'#93324C':'#17161A';c.fillRect(0,0,W,H);const sn=Math.sin(a),pull=1-.2*Math.abs(sn),sg=cs>=0?1:-1,n=144,X=u=>{const s=pull/(1+u*sn*.2);return[W/2+u*cs*W/2*s,s]};
    for(let i=0;i<n;i++){const u=-1+2*i/n,[x0,s0]=X(u),[x1]=X(u+2/n),src=sg>0?i/n:1-(i+1)/n,l=Math.min(x0,x1),w=Math.abs(x1-x0);if(w>.02)c.drawImage(im,src*im.width,0,im.width/n,im.height,l,H/2-H/2*s0,w+.6,H*s0)}
    c.globalAlpha=1}
  // Bild der Endlosschleife zum Zeitpunkt s (Sekunden)
  frame(c,st,s){s%=DUR;const T=drehbuch(st),t=s/DUR,sh=s<T.un?.9999:clamp((s-T.build+.35)/(T.flip-T.build+.6)),sw=Math.sin(t*TAU)*.27,un=1-smooth(T.front,T.un,s),b=s<T.un?un:clamp((s-T.un)/(T.build-T.un)),lit=s<T.front?1:st.mode==10?(s<T.un?1-smooth(T.front,T.un,s):smooth(T.un+.2,T.build+.9,s)):s<T.un?0:smooth(T.build-.3,T.build+1.1,s);
    const a=s<T.flip?0:s<T.flip2?Math.PI*smooth(T.flip,T.back,s):Math.PI*(1+smooth(T.flip2,DUR,s));const cs=Math.cos(a);
    const fr=cs>=0?this.front(st,{b,t,sh,az:sw,lit,gr:greetAt(st,s)}):null,bk=cs<0?this.back(st,s<T.flip2?clamp((s-T.back+.3)/2.4):1):null;this.compose(c,a,st,fr,bk)}
}
// Unterschrift: Striche als Punkte [x,y,zeit]; schnelle Züge werden dünner, p = gezeichneter Anteil
function drawSig(c,sig,x,y,w,h,p,col,lw){let a=1e9,b=1e9,d=-1e9,e=-1e9,n=0;for(const s of sig)for(const q of s){a=Math.min(a,q[0]);d=Math.max(d,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[1]);n++}
  const k=Math.min(w/Math.max(d-a,1),h/Math.max(e-b,1),1.6),X=q=>x+(q[0]-a)*k,Y=q=>y+(q[1]-b)*k;let left=Math.ceil(n*p);c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=col;
  for(const s of sig){if(left<=0)break;if(s.length<3){c.beginPath();c.arc(X(s[0]),Y(s[0]),lw*.7,0,TAU);c.fill();left-=s.length;continue}let v=lw,mx=X(s[0]),my=Y(s[0]);for(let i=1;i<s.length&&left>0;i++,left--){const A=s[i-1],B2=s[i],sp=Math.hypot(B2[0]-A[0],B2[1]-A[1])/Math.max(4,B2[2]-A[2]);v=mix(v,lw*clamp(1.35-sp*.38,.55,1.35),.35);const nx=(X(A)+X(B2))/2,ny=(Y(A)+Y(B2))/2;c.lineWidth=v;c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(X(A),Y(A),nx,ny);c.stroke();mx=nx;my=ny}left--}
  c.restore()}
// Porträt für die Marke: Graustufen, grob gerastert in den Farben der Karte
class Portrait{constructor(img){this.i=img;this.c={};this.k={z:1,x:.5,y:.5}}
  // Ausschnitt k: Vergrößerung z ab 1, Mitte x/y als Anteil des Bildes; gibt Quellrechteck zurück
  rect(k=this.k,w=88,h=106){const i=this.i,W=i.naturalWidth,H=i.naturalHeight,s=Math.max(w/W,h/H)*k.z,sw=w/s,sh=h/s;k.x=clamp(k.x,sw/2/W,1-sw/2/W);k.y=clamp(k.y,sh/2/H,1-sh/2/H);return[k.x*W-sw/2,k.y*H-sh/2,sw,sh]}
  set(k){this.k={...k};this.c={};return this}
  cv(th){const key=th.bg;if(this.c[key])return this.c[key];const w=88,h=106,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),i=this.i,q0=this.rect();x.drawImage(i,...q0,0,0,w,h);
    const d=x.getImageData(0,0,w,h),p=[th.ramp[0],th.ramp[1],th.ramp[2],th.ramp[3],th.snow[0]].map(q=>rgb(q).map(v=>v*255)),m=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let k=0;k<w*h;k++){const l=(d.data[k*4]*.3+d.data[k*4+1]*.59+d.data[k*4+2]*.11)/255,q=clamp(Math.floor(l*4+(m[(k/w&3)*4+(k%w&3)]+.5)/16),0,4);d.data.set(p[q],k*4)}x.putImageData(d,0,0);return this.c[key]=c}}
const seedOf=(kind,an,von)=>hash(kind+'|'+an.trim().toLowerCase()+'|'+von.trim().toLowerCase());
async function makeGif(card,st,{fps=100/8,onp=()=>{},stop=()=>false}={}){
  st={...st,R:1.5};card.size(1);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),grab=s=>{x.setTransform(1,0,0,1,0,0);card.frame(x,st,s);return x.getImageData(0,0,W,H).data},n=Math.round(DUR*fps),g=new Gif(W,H,[.2,1.4,2.8,4,5,6.5,8.5,9.5,12,14,16].map(grab));
  for(let i=0;i<n;i++){if(stop())return null;g.add(grab(i/fps),8);if(i%3==0){onp(i/n);await new Promise(r=>setTimeout(r))}}return g.done()}
