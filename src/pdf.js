/* ---------- PDF zum Drucken: zwei Seiten A4, die Karte 12 x 15 cm in der Mitte, mit Schnittmarken ---------- */
function makePdf(bilder){const enc=new TextEncoder(),teile=[],pos=[];let len=0;const add=q=>{const u=typeof q=='string'?enc.encode(q):q;teile.push(u);len+=u.length},obj=(n,...q)=>{pos[n]=len;add(n+' 0 obj\n');q.forEach(add);add('\nendobj\n')};
  const mm=72/25.4,PW=210*mm,PH=297*mm,w=120*mm,h=150*mm,x=(PW-w)/2,y=(PH-h)/2,f=q=>q.toFixed(2);add('%PDF-1.4\n');add(Uint8Array.of(37,226,227,207,211,10));
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${bilder.length}/Kids[${bilder.map((b,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  bilder.forEach(({jpg,w:bw,h:bh},i)=>{const n=3+i*3,mk=[];for(const X of[x,x+w])for(const[Y,s]of[[y,-1],[y+h,1]])mk.push(`${f(X)} ${f(Y+s*2*mm)} m ${f(X)} ${f(Y+s*8*mm)} l S`);for(const Y of[y,y+h])for(const[X,s]of[[x,-1],[x+w,1]])mk.push(`${f(X+s*2*mm)} ${f(Y)} m ${f(X+s*8*mm)} ${f(Y)} l S`);
    const c=`q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm /B Do Q .3 w .45 G ${mk.join(' ')}`;
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(PW)} ${f(PH)}]/Resources<</XObject<</B ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`);
    obj(n+1,`<</Type/XObject/Subtype/Image/Width ${bw}/Height ${bh}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`,jpg,'\nendstream');obj(n+2,`<</Length ${c.length}>>stream\n${c}\nendstream`)});
  const xr=len,N=3+bilder.length*3;add(`xref\n0 ${N}\n0000000000 65535 f \n`+pos.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join(''));add(`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`);return new Blob(teile,{type:'application/pdf'})}
const alsBlob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
// Beide Seiten in Druckauflösung zeichnen; dazu ein Vorschaubild, auf dem sie nebeneinander liegen
async function kartePdf(){const st={...state(),R:2,eco:0},pv=document.createElement('canvas');pv.width=1240;pv.height=750;const p=pv.getContext('2d'),l=[];p.fillStyle='#CBD5CD';p.fillRect(0,0,1240,750);card.size(2);
  for(const[i,c]of[card.front(st,{b:1,t:.3,lit:1,az,el,gr:[st.head,1]}),card.back(st,1)].entries()){p.drawImage(c,i*640,0,600,750);l.push({jpg:new Uint8Array(await(await alsBlob(c,'image/jpeg',.93)).arrayBuffer()),w:c.width,h:c.height})}
  resize();wach();return[makePdf(l),await alsBlob(pv,'image/jpeg',.85)]}
