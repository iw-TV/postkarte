/* ---------- Musik: eigene kleine Spieluhr-Melodie, komplett berechnet, keine fremde Aufnahme ---------- */
const BEAT=16.5/24,mus={};
// Ganze Schleife (16,5 s, 8 Takte im 3/4-Takt) als Stereo-Buffer; Ausklang und Hall laufen nahtlos in den Anfang
// Zu Geburtstag und Danke ohne die Schlittenglöckchen
async function music(sr=48000){const ohne=!!CITY[S.city].anlass,id=sr+(ohne?'o':'');if(mus[id])return mus[id];const L=16.5,V=6*BEAT,c=new OfflineAudioContext(2,Math.round((L+V)*sr),sr),hz=m=>440*2**((m-69)/12),R=rng(1818);
  const out=c.createGain(),dry=c.createGain(),wet=c.createGain(),cv=c.createConvolver(),ir=c.createBuffer(2,Math.round(2.4*sr),sr);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let lp=0;for(let i=0;i<d.length;i++){lp+=((R()*2-1)-lp)*.32;d[i]=lp*Math.exp(-i/sr*2.6)}}cv.buffer=ir;dry.gain.value=.8;wet.gain.value=.42;out.connect(dry).connect(c.destination);out.connect(cv).connect(wet).connect(c.destination);
  const pans={},pan=x=>{const k=Math.round(x*5)/5;if(pans[k])return pans[k];const p=c.createStereoPanner();p.pan.value=k;p.connect(out);return pans[k]=p};
  // Stimme: Teiltöne mit eigener Lautstärke und Ausklingzeit
  const ton=(t,m,v,parts,x=0,at=.003)=>{const p=pan(x);for(const[k,a,d,ty]of parts){const o=c.createOscillator(),g=c.createGain();g.gain.value=0;o.type=ty||'sine';o.frequency.value=hz(m)*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+at);g.gain.exponentialRampToValueAtTime(1e-4,t+at+d);g.gain.linearRampToValueAtTime(0,t+at+d+.01);o.connect(g).connect(p);o.start(t);o.stop(t+at+d+.02)}};
  const uhr=[[1,1,1.9],[2.01,.34,1.1],[3.98,.17,.55],[6.8,.07,.18]],harf=[[1,1,.9,'triangle'],[2,.18,.4]],bass=[[1,1,1.5,'triangle'],[2,.25,.7]];
  const pad=(t,d,ms)=>{for(const m of ms)for(const e of[-1,1]){const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=e*6;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(950,t+d*.6);f.frequency.linearRampToValueAtTime(420,t+d+.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.021,t+.7);g.gain.setValueAtTime(.021,t+d-.1);g.gain.linearRampToValueAtTime(0,t+d+.8);o.connect(f).connect(g).connect(pan(e*.55));o.start(t);o.stop(t+d+.9)}};
  // Schlittenglöckchen: helle Metalltöne statt Rauschen. Rauschen klingt auf kleinen Lautsprechern wie Kratzen
  const schelle=(t,v)=>{for(const[f,a,d]of[[2637,.5,.16],[3951,.42,.12],[5274,.22,.09],[6645,.1,.06]]){const o=c.createOscillator(),g=c.createGain();g.gain.value=0;o.frequency.value=f*(1+(R()-.5)*.012);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(1e-4,t+d);g.gain.linearRampToValueAtTime(0,t+d+.01);o.connect(g).connect(pan(.25));o.start(t);o.stop(t+d+.03)}};
  // Vorlauf: die letzten zwei Takte, damit deren Nachklang im Anfang der Schleife liegt
  // Takt: Bass, Akkordtöne, Melodie als [Ton, Schläge]
  const T8=[[38,[62,66,69],[[81,2],[78,1]]],[35,[59,62,66],[[83,1.5],[81,.5],[78,1]]],[43,[59,62,67],[[79,1],[83,1],[86,1]]],[45,[61,64,69],[[85,2],[81,1]]],[42,[62,66,69],[[86,1.5],[85,.5],[81,1]]],[43,[59,62,67],[[83,1],[79,1],[78,1]]],[45,[61,64,67],[[76,1],[79,.5],[78,.5],[76,1]]],[38,[62,66,69],[[74,3]]]];
  for(let l=0;l<2;l++)T8.forEach(([b,ch,me],i)=>{if(!l&&i<6)return;const t=(l?V+i*3*BEAT:(i-6)*3*BEAT)+.004,at=q=>t+q*BEAT;ton(t,b,.17,bass,0,.012);if(i%2)ton(at(2),b+12,.06,bass);pad(t,3*BEAT,ch.map(m=>m-(m>66?12:0)));[0,1,2,1,2,1].forEach((n,j)=>ton(at(j*.5)+R()*.008,ch[n]+12,.036+(j?0:.012),harf,j%2?.38:-.38));let q=0;for(const[m,d]of me){const h=R()*.01;ton(at(q)+h,m,.125,uhr,-.1);ton(at(q)+h,m+12,.03,uhr,.2);q+=d}if(!ohne&&i>1&&i<7)for(let j=0;j<6;j++)schelle(at(j*.5),j%2?.018:j==0?.05:.032);if(i==7)[86,90,93,98].forEach((m,j)=>ton(at(1+j*.5),m,.04,uhr,.3-j*.2))});
  const r=await c.startRendering(),n=Math.round(L*sr),v0=Math.round(V*sr),o=[0,1].map(q=>r.getChannelData(q).slice(v0,v0+n));let pk=0;for(const d of o)for(const v of d)pk=Math.max(pk,Math.abs(v));for(const d of o)for(let i=0;i<n;i++)d[i]*=.72/pk;return mus[id]={pcm:o,sr,n}}
const ACFG={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000};
async function canAudio(){try{return(await AudioEncoder.isConfigSupported(ACFG)).supported===true}catch{return false}}
// Musik als AAC-Pakete für das MP4
async function encodeMusic(){const{pcm,sr,n}=await music(48000),list=[];let desc=null,bad=null;const e=new AudioEncoder({output:(k,m)=>{const q=m?.decoderConfig?.description;if(q&&!desc)desc=q instanceof ArrayBuffer?new Uint8Array(q.slice(0)):new Uint8Array(q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength));const d=new Uint8Array(k.byteLength);k.copyTo(d);list.push(d)},error:x=>bad=x});e.configure(ACFG);
  for(let i=0;i<n;i+=4800){const f=Math.min(4800,n-i),d=new Float32Array(f*2);d.set(pcm[0].subarray(i,i+f),0);d.set(pcm[1].subarray(i,i+f),f);const a=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:f,numberOfChannels:2,timestamp:Math.round(i*1e6/sr),data:d});e.encode(a);a.close()}await e.flush();e.close();if(bad)throw bad;return{list,asc:desc||Uint8Array.of(0x11,0x90),sr}}
// leise Hintergrundmusik beim Basteln, nur auf Knopfdruck
// iPhone: Ohne diese Angabe schweigt Web Audio, sobald das Handy stummgeschaltet ist. Wer den Lautsprecher antippt, will Ton
const tonArt=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};
// Abgespielt wird eine fertige Tondatei statt Web Audio: Die Grafik lastet Handys so aus, dass Web Audio mit seinem winzigen Puffer aussetzt und knistert.
// Zwei Durchläufe hintereinander, damit der Browser seltener an den Anfang springen muss
const LAUT=.55,wavs={};
function wav(pcm,sr,n,mal=2){const b=new ArrayBuffer(44+n*mal*4),v=new DataView(b),t=(o,q)=>[...q].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));t(0,'RIFF');v.setUint32(4,36+n*mal*4,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);t(36,'data');v.setUint32(40,n*mal*4,true);
  const d=new Int16Array(b,44);for(let i=0;i<n;i++)for(let q=0;q<2;q++)d[i*2+q]=Math.round(clamp(pcm[q][i]*LAUT,-1,1)*32767);for(let k=1;k<mal;k++)d.copyWithin(k*n*2,0,n*2);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let bgm=null,ton=null,stille='';
async function playMusic(on){if(!on){if(bgm){bgm=null;ton.pause()}tonArt('auto');return}if(bgm)return;tonArt('playback');const me=bgm={},k=CITY[S.city].anlass?'o':'m';if(!ton){ton=new Audio();ton.loop=true;ton.preload='auto'}
  // Handys erlauben Ton nur direkt beim Antippen. Ist die Melodie noch nicht berechnet, hält ein stummes Stück den Platz frei
  if(!wavs[k]){stille||=wav([new Float32Array(4800),new Float32Array(4800)],48000,4800,1);ton.src=stille;ton.play().catch(()=>{});const{pcm,sr,n}=await music(48000);wavs[k]||=wav(pcm,sr,n)}
  if(bgm!==me)return;if(ton.src!=wavs[k])ton.src=wavs[k];ton.currentTime=0;ton.play().catch(()=>{if(bgm===me){bgm=null;S.mus=0;tonArt('auto');if(post)pTon(0);else musL()}})}
