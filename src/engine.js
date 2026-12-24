/* ---------- Porta Nigra aus einzelnen Steinen, reines WebGL2 ---------- */
const TAU=Math.PI*2,clamp=(a,b=0,c=1)=>Math.min(c,Math.max(b,a)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// Materialien: 0 Stein, 1 Fenster, 2 Schnee/Platte, 3 Akzent, 4 hell, 5 dunkel, 6 Baum, 7 Portal
const FL=12; // Werte je Instanz: pos3 size3 yaw roll seed mat order taper
function buildPorta(){
  const box=[],cyl=[],r=rng(170);let stones=0;
  const put=(a,p,s,yaw=0,roll=0,mat=0,order=null,taper=0)=>a.push(...p,...s,yaw,roll,r(),mat,order??clamp(p[1]/30*.86+r()*.14),taper);
  // Wand von A nach B, Steinlagen mit ausgesparten Bögen
  function wall(ax,az,bx,bz,y0,h,op=[],{row=.8,len=1.5,th=1}={}){
    const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,yaw=Math.atan2(-dz,dx),n=Math.round(h/row),rh=h/n;
    const at=(u,y)=>[ax+dx*u,y0+y,az+dz*u];
    for(let i=0;i<n;i++){const y=(i+.5)*rh;let free=[[0,L]];
      for(const o of op){let q=0;if(y>o.sill&&y<o.spring)q=o.w/2;else if(y>=o.spring){const R=o.w/2+.2,d=y-o.spring;if(d<R)q=Math.sqrt(R*R-d*d)}
        if(q)free=free.flatMap(([a,b])=>{const c=o.c-q,d=o.c+q,out=[];if(c>a)out.push([a,Math.min(b,c)]);if(d<b)out.push([Math.max(a,d),b]);return out.filter(s=>s[1]-s[0]>.05)})}
      for(const[a,b]of free){const m=Math.max(1,Math.round((b-a)/len+(i%2?.3:-.2)));let u=a;for(let k=0;k<m;k++){const w=(b-a)/m;put(box,at(u+w/2,y),[w-.05,rh-.05,th+(r()-.5)*.16],yaw);stones++;u+=w}}}
    for(const o of op){const R=o.w/2+.2,N=o.w>3?11:5;for(let k=0;k<N;k++){const a=Math.PI*(k+.5)/N;put(box,at(o.c+Math.cos(a)*R,o.spring+Math.sin(a)*R),[Math.PI*R/N*1.05,.42,th+.22],yaw,a+Math.PI/2);stones++}}
  }
  const line=(ax,az,bx,bz,y,h=.5,th=1.7)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/3));for(let i=0;i<n;i++){const t=(i+.5)/n;put(box,[mix(ax,bx,t),y,mix(az,bz,t)],[L/n+(n==1?.45:0),h,th],Math.atan2(-(bz-az),bx-ax));stones++}};
  const col=(x,z,y,h,R=.3)=>{put(cyl,[x,y+h/2,z],[R*2,h,R*2]);stones++};
  const win=(c,w=1.1)=>({c,w,sill:1.2,spring:3.9});
  const H=[8,6.9,6.9,6.4],Y=[0,8,14.9,21.8,28.2];
  for(const[tx,fl]of[[-12.3,3],[12.3,4]]){const R=5.2,zc=5,zb=-10,N=9;
    const pts=[...Array(N+1)].map((_,i)=>{const a=Math.PI*(1-i/N);return[tx+Math.cos(a)*R,zc+Math.sin(a)*R]});
    for(let f=0;f<fl;f++){const y=Y[f],h=H[f];
      for(let i=0;i<N;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);wall(...a,...b,y,h,f?[win(L/2,1.02)]:[],{len:1.9});line(...a,...b,y+h-.25);if(!f)line(...a,...b,.5,1,1.5)}
      for(const s of[-1,1]){const x=tx+s*R;const ops=f?[...Array(6)].map((_,i)=>win(1.6+i*2.35)):[];wall(x,zb,x,zc,y,h,ops);line(x,zb,x,zc,y+h-.25);if(f)for(let i=0;i<7;i++)col(x+s*.6,zb+.42+i*2.35,y+.4,h-.9)}
      wall(tx-R,zb,tx+R,zb,y,h,f?[...Array(4)].map((_,i)=>win(1.5+i*2.45)):[]);line(tx-R,zb,tx+R,zb,y+h-.25);
      if(f)for(let i=0;i<=N;i++){const a=Math.PI*i/N;col(tx+Math.cos(a)*(R+.55),zc+Math.sin(a)*(R+.55),y+.4,h-.9)}
      if(f){put(box,[tx,y+h/2-.3,-2.7],[7.6,h-1,12.4],0,0,1,.97);put(cyl,[tx,y+h/2-.3,zc-.6],[7.6,h-1,7.6],0,0,1,.97)}
    }
    const y=Y[fl]-.9;put(box,[tx,y,-2.5],[2*R-.6,.5,15],0,0,0,.96);put(cyl,[tx,y,zc],[2*R-.6,.5,2*R-.6],0,0,0,.96)}
  for(const[z,s]of[[4.6,1],[-9,-1]])for(let f=0;f<3;f++){const y=Y[f],h=H[f],ops=f?[...Array(6)].map((_,i)=>win(1.15+i*2.38)):[3.7,10.5].map(c=>({c,w:4,sill:-1,spring:4.6}));
    wall(-7.1,z,7.1,z,y,h,ops,{th:1.2});line(-7.1,z,7.1,z,y+h-.25);
    if(f)for(let i=0;i<7;i++)col(-7.1+i*2.367,z+s*.7,y+.4,h-.9);else for(const x of[-6.6,0,6.6])col(x,z+s*.75,0,7.4,.45);
    if(f)put(box,[0,y+h/2-.3,z-s*2.2],[13.4,h-1,2],0,0,1,.97)}
  put(box,[0,20.9,3],[13.8,.5,3.6],0,0,0,.96);put(box,[0,20.9,-7.3],[13.8,.5,3.6],0,0,0,.96);
  // Bodenplatte, Weg, Bäume wie im Architekturmodell
  put(cyl,[0,-.6,0],[47,1.2,47],0,0,2,-1);
  return{box:new Float32Array(box),cyl:new Float32Array(cyl),stones};
}

const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const z=nrm(e.map((x,i)=>x-t[i])),x=nrm(crs([0,1,0],z)),y=crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const q=1/Math.tan(f/2);return new Float32Array([q/a,0,0,0,0,q,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);


/* ---------- weiche Formen: Abstandsfunktion -> Netz (Surface Nets) ---------- */
const V=(a,b,c)=>[a,b,c],sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cap=(p,a,b,ra,rb)=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],h=clamp((x*u+y*v+z*w)/(u*u+v*v+w*w));return Math.hypot(x-u*h,y-v*h,z-w*h)-mix(ra,rb,h)};
const elp=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z);return(k-1)*Math.min(...r)};
function netz(f,lo,hi,h,mat){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[a,b,c]=n,g=new Float32Array(a*b*c),id=(i,j,k)=>i+a*(j+b*k),P=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h];
  for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[id(i,j,k)]=f(P(i,j,k));
  const vi=new Int32Array(a*b*c).fill(-1),vs=[];for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){let s=[0,0,0],m=0;for(let e=0;e<12;e++){const ax=e>>2,u=(ax+1)%3,v=(ax+2)%3,o=[0,0,0];o[u]=e&1;o[v]=e>>1&1;const q=[...o];q[ax]=1;const A=g[id(i+o[0],j+o[1],k+o[2])],B=g[id(i+q[0],j+q[1],k+q[2])];if(A<0!==B<0){const t=A/(A-B);for(let d=0;d<3;d++)s[d]+=o[d]+(q[d]-o[d])*t;m++}}
    if(m){const p=[lo[0]+(i+s[0]/m)*h,lo[1]+(j+s[1]/m)*h,lo[2]+(k+s[2]/m)*h],e=h*.6,N=nrm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])]);vi[id(i,j,k)]=vs.length;vs.push([...p,...N,mat?mat(p,N):0])}}
  const o=[];const D=[1,a,a*b];for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const q=id(i,j,k);for(let ax=0;ax<3;ax++){if(g[q]<0===g[q+D[ax]]<0)continue;const u=D[(ax+1)%3],v=D[(ax+2)%3],w=[vi[q],vi[q-u],vi[q-u-v],vi[q-v]];if(w.some(x=>x<0))continue;{const m=vs[w[0]][6];for(const t of[0,1,2,0,2,3])o.push(...vs[w[t]].slice(0,6),m)}}}return o}
// Känguru, u = Sprungphase (0 am Boden, 1 gestreckt)
const roo=u=>{const m=(a,b)=>a.map((x,i)=>mix(x,b[i],u)),hip=m([-.35,1.72,0],[-.25,1.95,0]),sh=m([.72,2.85,0],[1,2.75,0]),hd=m([1.2,3.75,0],[1.62,3.5,0]),no=m([1.78,3.52,0],[2.2,3.28,0]),kn=m([.62,1.18,.46],[.3,1.1,.44]),an=m([-.42,.52,.46],[-.75,.55,.42]),to=m([.72,.13,.46],[-.62,-.42,.42]),t1=m([-1.45,.95,0],[-1.6,1.55,0]),t2=m([-2.5,.38,0],[-2.8,1.75,0]),t3=m([-3.35,.3,0],[-3.8,2.3,0]),el=m([1.02,2.12,.4],[1.35,2.15,.38]),ha=m([1.42,2.3,.26],[1.8,2.2,.28]),e0=[hd[0]-.1,hd[1]+.12,.13],e1=[hd[0]-.3,hd[1]+.85,.3];
  return netz(p=>{const q=[p[0],p[1],Math.abs(p[2])];let d=cap(q,hip,sh,.74,.4);d=sm(d,cap(q,[sh[0]-.05,sh[1],0],hd,.33,.23),.35);d=sm(d,elp(q,hd,[.36,.29,.25]),.2);d=sm(d,cap(q,hd,no,.22,.12),.16);d=sm(d,cap(q,[hip[0]-.35,hip[1]-.15,0],t1,.46,.3),.4);d=sm(d,cap(q,t1,t2,.3,.19),.2);d=sm(d,cap(q,t2,t3,.19,.08),.15);
    d=sm(d,cap(q,[hip[0]+.05,hip[1]-.05,.36],kn,.5,.27),.25);d=sm(d,cap(q,kn,an,.24,.13),.12);d=sm(d,cap(q,an,to,.14,.12),.12);d=sm(d,cap(q,[sh[0]+.05,sh[1]-.2,.26],el,.17,.12),.12);d=sm(d,cap(q,el,ha,.11,.08),.08);const er=cap(q,e0,e1,.1,.11);return sm(d,Math.max(er,Math.abs(q[2]-mix(e0[2],e1[2],clamp((q[1]-e0[1])/.75)))*1-.055),.08)},V(-4.1,-.7,-1.15),V(2.7,5,1.15),.092,p=>p[0]>no[0]+.02?2:Math.hypot(p[0]-ha[0],p[1]-ha[1])<.17&&Math.abs(p[2])>.12?2:p[0]>hip[0]+.3&&p[0]>mix(hip[0],sh[0],clamp((p[1]-hip[1])/(sh[1]-hip[1])))+.36&&p[1]<sh[1]&&p[1]>1.2&&Math.abs(p[2])<.36?4:p[0]<t3[0]+.45?2:0)};
// Achal-Tekkiner im Trab, u = Phase 0..1
const horse=u=>{const L=[[1.15,.3,0],[1.15,-.3,.5],[-1.15,.32,.5],[-1.15,-.32,0]].map(([x,z,f],i)=>{const a=Math.sin((u+f)*TAU)*.55,l=Math.max(0,Math.cos((u+f)*TAU)),b=i<2?1:-1,h=[x,2.35,z],k=[x+Math.sin(a)*1.05,2.35-Math.cos(a)*1.1,z],g=a-(i<2?1.25:.95)*l,o=[k[0]+Math.sin(g)*1.05,k[1]-Math.cos(g)*1.05,z];return[h,k,o]});
  return netz(p=>{const q=[p[0],p[1],Math.abs(p[2])];let d=cap(p,[-1.1,2.72,0],[1.05,2.68,0],.6,.62);d=sm(d,elp(p,[-1.35,2.8,0],[.62,.62,.56]),.3);d=sm(d,cap(p,[1.3,2.95,0],[2.2,4.2,0],.5,.24),.35);d=sm(d,cap(p,[2.2,4.25,0],[2.98,3.72,0],.27,.15),.14);d=sm(d,cap(q,[2.12,4.4,.12],[2.1,4.78,.17],.09,.03),.05);d=sm(d,cap(p,[-1.8,3.05,0],[-2.3,2.5,0],.15,.2),.12);d=sm(d,cap(p,[-2.3,2.5,0],[-2.45,1.4,0],.2,.07),.1);
    d=sm(d,cap(p,[1.15,3.55,0],[2.0,4.55,0],.12,.1),.05);for(const[h,k,o]of L){d=sm(d,cap(p,h,k,.31,.15),.22);d=sm(d,cap(p,k,o,.14,.09),.06);d=sm(d,cap(p,o,[o[0]+.16,o[1]-.04,o[2]],.13,.13),.04)}return d},V(-2.9,-.15,-.85),V(3.4,5.05,.85),.092,p=>p[0]<-2.05?2:p[1]>2.9&&p[0]>.85&&p[0]<2.2&&(p[1]-3.55)-(p[0]-1.15)*1.176>-.09?2:L.some(l=>Math.hypot(p[0]-l[2][0]-.1,p[1]-l[2][1],p[2]-l[2][2])<.24)?2:p[0]>3.02?2:0)};
const amr=()=>netz(p=>{const bx=(c,h,k)=>{const x=Math.abs(p[0]-c[0])-h[0],y=Math.abs(p[1]-c[1])-h[1],z=Math.abs(Math.abs(p[2])-c[2])-h[2];return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-k};
    let d=bx([0,.74,0],[1.36,.17,.74],.28);d=Math.max(d,-bx([0,.47,0],[3,.022,3],.018));d=Math.min(d,bx([0,.6,0],[1.45,.3,.84],.05),bx([0,1.2,0],[1.2,.012,.66],.035),bx([0,.2,0],[1.3,.07,.72],.05));for(const x of[-.85,.85]){const y=Math.hypot(p[0]-x,p[1]-.22)-.21;d=Math.min(d,Math.max(y,Math.abs(Math.abs(p[2])-.86)-.09))}return d},V(-1.85,-.05,-1.25),V(1.85,1.45,1.25),.052,p=>p[1]<.42?2:p[1]<.53?2:p[1]>1.185?2:p[0]>1.52&&p[1]>.62&&p[1]<.98&&Math.abs(p[2])<.82?2:4);
const man=()=>netz(p=>{const q=[p[0],p[1],Math.abs(p[2])];let d=cap(p,[0,.75,0],[0,1.45,0],.42,.3);d=sm(d,cap(q,[0,.6,.17],[.02,.1,.17],.15,.13),.08);d=sm(d,cap(q,[0,1.5,.3],[.22,.95,.46],.13,.1),.08);d=sm(d,elp(p,[0,1.62,0],[.3,.13,.3]),.06);d=sm(d,elp(p,[0,1.95,0],[.25,.28,.25]),.05);d=sm(d,elp(p,[0,2.1,0],[.29,.2,.29]),.04);return sm(d,elp(p,[0,2.36,0],[.1,.1,.1]),.03)},V(-.7,-.1,-.75),V(.7,2.6,.75),.075,p=>p[1]<.42?2:p[1]>2.05?3:p[1]>1.74?1:p[1]>1.5&&Math.hypot(p[0],p[2])<.36?4:0);

const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=6)in float vm;layout(location=2)in vec3 ip;layout(location=3)in vec3 sz;layout(location=4)in vec4 im;layout(location=5)in vec2 ie;
uniform mat4 uVP;uniform float uB,uSeed,uMir;uniform int uMode;
out vec3 P,N,L;flat out vec3 Z;flat out float M,S,O;out float K;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float h(float k){return fract(sin(im.z*91.7+k*37.13+uSeed)*4375.85);}
void main(){vec3 p=v;p.xz*=1.-ie.y*(v.y+.5);L=v*sz;Z=sz;K=vm;O=ie.x;vec3 l=p*sz;mat3 R=ry(im.x)*rz(im.y);vec3 c=ip;float g=1.,o=ie.x;
 if(o<=-2.){float b=uMode==3||uMode==4||uMode>7?1.:uB,k=clamp((b-.62+(o+2.)*.26)/.12,0.,1.);g=k<=0.?0.:1.;c.y+=16.*pow(1.-k,3.);}
 if(o>=0.&&uMode!=3&&uMode!=4&&uMode<8){if(uMode==1)o=mix(o*.45,fract(atan(ip.x,ip.z)/6.2832+.5),.6);if(uMode==2)o=clamp(length(ip-vec3(-3.4,3.,5.))/32.,0.,1.)*.9+.1*h(9.);
  float big=step(5.,max(sz.x,sz.z));float k=clamp((uB*1.4-o)/.4,0.,1.),e=1.-pow(1.-k,3.),q=1.-e;g=im.w==1.?step(.99,k):smoothstep(0.,.12,k);
  if(uMode==0)c+=vec3((h(1.)-.5)*34.,20.+h(2.)*26.,(h(3.)-.5)*34.)*q;
  if(uMode==1)c+=vec3(0.,16.+h(2.)*8.,0.)*q;
  if(uMode==2){c.xz+=normalize(c.xz+vec2(.01))*q*(10.+16.*h(1.));c=ry(q*(3.+2.*h(4.)))*c;c.y+=q*(6.+26.*h(2.));}
  if(uMode==5)c.x+=(mod(floor(ip.y/.78),2.)<.5?-1.:1.)*(46.+20.*h(1.))*q;
  if(uMode==6){vec3 d=normalize(ip-vec3(0.,9.,0.)+.01);c+=d*vec3(30.,24.,30.)*q*(.6+h(1.))+vec3(0.,9.,0.)*q;}
  if(uMode==7){float f=floor(clamp(ip.y/7.05,0.,3.)),kk=clamp((uB*1.35-f*.17)/.8,0.,1.),qq=pow(1.-kk,2.);g=im.w==1.?step(.97,kk):smoothstep(0.,.05,uB-h(1.)*.12);c=ip;c.y+=qq*(f*7.5+1.);c.xz*=1.+qq*.16;}
  if(im.w!=1.&&big<.5&&uMode!=5&&uMode!=7)R=ry(q*6.*(h(5.)-.5))*rz(q*7.*(h(6.)-.5))*R;}
 P=c+R*(l*g);N=normalize(R*(n/max(sz,.01)));M=im.w;S=im.z;vec3 w=P;if(uMir>.5)w.y=-w.y;gl_Position=uVP*vec4(w,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 P,N,L;in float K;flat in vec3 Z;flat in float M,S,O;
uniform mat4 uLP,uTP;uniform sampler2DShadow uSh,uSk;uniform sampler2D uRe;uniform vec3 uSun,uEye,uAcc,uFur,uFol;uniform vec2 uRes;uniform float uB,uLit,uTime,uSeed,uMir;uniform int uMode;uniform vec3 uScan,uScC;uniform vec4 uRb[5];uniform int uRn;uniform vec3 uSt0,uSt1,uRoof;uniform float uIce;uniform vec2 uTr;uniform float uGate;
layout(location=0)out vec4 o;layout(location=1)out vec4 em;
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
uniform vec2 pd[12];uniform int uTap;
float shade(sampler2DShadow t,mat4 m,vec3 p,float r,float bias){vec3 q=(m*vec4(p,1.)).xyz*.5+.5;float a=hs(vec3(gl_FragCoord.xy,1.))*6.28,s=0.;mat2 k=mat2(cos(a),sin(a),-sin(a),cos(a));for(int i=0;i<12;i++){if(i>=uTap)break;s+=texture(t,vec3(q.xy+k*pd[i]*r,q.z-bias));}return s/float(uTap);}
const vec3 WARM=vec3(1.,.50,.17);
void put(vec3 c,vec3 e){c=c*1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);em=vec4(e,clamp(1.-length(uEye-P)/250.,.004,1.));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){if(uMir>.5&&P.y<.03)discard;vec3 n=normalize(N);float mt=M;bool gnd=M==2.&&Z.x>40.;
 float gd=0.;if(uMode==9&&uB<1.){float a=46.*pow(uB,1.25)-1.5-P.y-ns(P*.9)*2.4-length(P.xz)*.16;float j=hs(floor(P*3.4));if(a<0.){if(a<-6.||j<.87-a*.02)discard;vec3 g=vec3(1.,.72,.34)*(.9+2.2*fract(j*57.))*smoothstep(-6.,-1.,a);put(g,g*.6);return;}gd=smoothstep(2.6,0.,a)*(.3+2.*step(.72,j));}
 float ck=1.;vec3 cc=vec3(0.);if(uMode==8&&uB<1.){float d=length(P-uScan),R=uB*88.+uB*uB*30.,a=R-d;if(a<0.)discard;ck=smoothstep(.70,.98,uB);vec3 w=abs(n);vec2 q=w.y>.6?P.xz:w.x>w.z?P.zy:P.xy;q=q*2.3;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q);float j=hs(vec3(id,floor(d*.5)));vec2 f=fract(q)-.5+(vec2(j,fract(j*7.3))-.5)*.34*(1.-ck);if(length(f)>mix(.24,.86,ck*ck))discard;float hh=clamp(P.y/15.,0.,1.);cc=mix(vec3(.16,.42,.34),vec3(.95,.86,.62),hh)*(.45+.75*j)*mix(1.25,.7,smoothstep(20.,60.,d));cc+=vec3(1.,.93,.78)*smoothstep(3.2,0.,a)*1.4;if(ck<=.0){put(cc,cc*.32);return;}}
 if(uMode==3&&uB<1.&&O!=-1.){float d=length(P-uScan),R=uB*uB*70.+uB*6.,a=R-d;if(a<0.)discard;vec3 A=lin(uScC);float gr=mix(4.6,2.4,smoothstep(15.,45.,length(uEye-P)));vec3 q=abs(fract(P*gr+.5)-.5),w=abs(n);float r=w.y>.6?max(q.x,q.z):w.x>w.z?max(q.y,q.z):max(q.x,q.y);float fr=smoothstep(.55,.0,a);if(fr>.02&&r<.42){put(A*fr*1.5+.02,A*fr*.55);return;}
  if(a<26.&&hs(vec3(floor(gl_FragCoord.xy*.5),3.))>(a-5.)/21.){if(r>.17)discard;float k=smoothstep(7.,0.,a);vec3 c=mix(vec3(.42,.50,.60),A*1.2,k)*(.55+.45*hs(floor(P*gr)));put(c,c*.22*(k+.25));return;}}
 if(uMode==4&&uB<1.){float ys=(uB-.5)/.5*31.;if(P.y>ys){if(uB<.5&&hs(vec3(S*91.,2.,5.))>uB/.42)discard;if(M==1.||Z.x>40.||M==6.||M==14.||(Z.y>.6&&Z.y<1.))discard;vec3 e=Z*.5-abs(L),t=e/(fwidth(L)*.8+.01);float mn=min(t.x,min(t.y,t.z)),mx=max(t.x,max(t.y,t.z));if(t.x+t.y+t.z-mn-mx>1.5)discard;vec3 A=vec3(.80,.90,.86);put(A*.85,A*.10);return;}if(P.y>ys-.35){vec3 A=vec3(1.,.78,.42);put(A*1.6,A*.7);return;}}
 vec3 V=normalize(uEye-P),al=vec3(.5),e=vec3(0.);float gl=24.,sp=.06,wrap=0.,wet=0.,sky=1.,sss=0.;
 float up=n.y;
 bool core=false;if(M==1.){core=n.y>.5||abs(P.x)<6.9&&(n.z<-.5&&P.z>0.||n.z>.5&&P.z<-5.);}
 if(M==1.&&!core){vec3 g=vec3(P.x/2.37+.5,(P.y-8.)/6.9,P.z/2.35);float k=hs(floor(g)+7.);float f=fract(g.y);float on=smoothstep(k*.9,k*.9+.08,uLit);vec3 c=mix(vec3(1.,.36,.07),vec3(1.,.52,.15),k)*(1.3-.8*f)*(.8+.3*ns(vec3(g.xy*3.,k*9.)))*on;put(vec3(.012,.012,.016)+c*1.1,c*.55);return;}
 if(M==7.){if(L.y>1.25&&length(L.xy-vec2(0.,1.25))>1.95)discard;vec2 q=L.xy/vec2(2.,3.3);float r=length(q),a=atan(q.y,q.x);float s=fb(vec3(cos(a+r*3.-uTime*37.7)*r*3.+3.,sin(a+r*3.-uTime*37.7)*r*3.,uTime*25.));vec3 c=mix(vec3(.02,.2,.34),vec3(.45,.95,1.),smoothstep(.3,.75,s*(1.35-r*.6)))+vec3(.7,.95,1.)*pow(max(0.,1.-r),2.5);put(c*1.3,c*.55);return;}
 if(M==8.||M==9.){vec3 c=M==9.?vec3(1.,.6,.18):S>.62?mix(lin(uAcc),vec3(1.,.35,.2),.35)*1.3:S>.3?vec3(1.,.5,.12):vec3(1.,.78,.5);float tw=.65+.35*sin(uTime*6.2832*9.+S*40.),on=M==9.?smoothstep(.1,.4,uLit):smoothstep(S*.85,S*.85+.1,uLit);c*=on*tw;put(vec3(.05)+c*1.7,c*(M==9.?1.2:1.15));return;}
 if(M==17.){float k=hs(vec3(S*77.,3.,9.)),f=L.y/Z.y+.5;float on=smoothstep(k*.88,k*.88+.08,uLit)*step(k,.9);vec2 g=abs(fract(vec2(L.x/max(Z.x*.5,.4),L.y/max(Z.y/3.,.55))+.5)-.5);float bar=Z.x>.5?smoothstep(.03,.055,min(g.x*Z.x*.5,g.y*.7)):1.;vec3 c=mix(vec3(1.,.36,.07),vec3(1.,.54,.17),k)*(1.25-.6*f)*(.75+.35*ns(vec3(L.xy*2.,k*9.)))*on*mix(.35,1.,bar);put(vec3(.012,.013,.018)+c*1.05,c*.5);return;}
 if(M==18.){vec2 q=L.xy/(Z.x*.5);float d=length(q),a=atan(q.x,q.y);if(d>1.)discard;float t=smoothstep(.035,.0,abs(fract(a/6.2832*12.+.5)-.5)*d*.5)*step(.72,d)*step(d,.9);float h1=step(0.,dot(q,normalize(vec2(-.87,.5))))*smoothstep(.06,.03,abs(dot(q,normalize(vec2(.5,.87)))))*step(d,.5),h2=step(0.,dot(q,normalize(vec2(.87,.5))))*smoothstep(.045,.02,abs(dot(q,normalize(vec2(-.5,.87)))))*step(d,.8);float ink=max(max(t,max(h1,h2)),smoothstep(.92,.95,d));vec3 c=mix(vec3(1.,.86,.62),vec3(.03),ink)*(.28+.85*uLit);put(c,c*.4*uLit*(1.-ink));return;}
 if(M==25.){float a=atan(L.z,L.x),b=.72+.28*smoothstep(.0,.22,abs(fract(a*2.55)-.5));float gl2=.55+.45*(1.-abs(n.y));vec3 q=mix(vec3(.62,.035,.03),vec3(1.,.20,.07),smoothstep(.35,-.1,abs(L.y/Z.y))*.75)*b*gl2;put(q*(.45+.95*uLit),q*.30*uLit);return;}
 if(M==16.){float q=S*4.,br=fract(q)*1.02;vec3 c=q<1.?vec3(.85,.93,1.):q<2.?vec3(1.,.55,.12):q<3.?vec3(.25,1.,.5):vec3(1.,.5,.2);put(vec3(.03)+c*1.6*br,c*br*1.1);return;}
 float wi=uIce>1.5&&uIce<2.5?0.:1.;
 if(M==0.||core){float v=fb(P*vec3(.5,.22,.5)+S*3.),f=fb(P*2.6);al=mix(uSt0,uSt1,clamp(v*1.05+(S-.5)*.42,0.,1.));al*=.72+.5*f;al=mix(al,uSt0*.7,smoothstep(.55,.8,fb(vec3(P.x*.9,P.y*.13,P.z*.9)+9.))*.65);
  vec3 q=Z*.5-abs(L);if(Z.y<4.&&!core){vec3 w=abs(n);float ed=min(q.y,min(q.x,q.z)+0.*w.x);ed=Z.x>Z.z&&w.z>.5?min(q.x,q.y):ed;al*=mix(.45,1.,smoothstep(.0,.075,max(ed,0.)+(w.z>.5?0.:.05)));}
  n=normalize(n+(vec3(ns(P*5.),ns(P*5.+7.),ns(P*5.+13.))-.5)*.34);sp=.05;gl=14.;
  float s=smoothstep(.55,.85,up)*smoothstep(.62,.45,Z.y+(Z.x>5.||Z.z>5.?-1.:0.));s=max(s,smoothstep(.4,.8,up)*step(Z.y,.6));if(core)s=smoothstep(.5,.8,up);s*=wi;if(s>0.){al=mix(al,vec3(.86,.89,.95),s);sss=s;sp=mix(sp,.03,s);}}
 else if(gnd){if(n.y<.7){al=vec3(.055,.05,.052);sp=.3;gl=60.;}else{float r=length(P.xz);
   vec2 st=vec2(P.x,P.z);float row=floor(st.y/.95);vec2 cell=vec2(st.x/1.35+.5*mod(row,2.),st.y/.95),fr=fract(cell);float jo=smoothstep(.02,.09,min(min(fr.x,1.-fr.x),min(fr.y,1.-fr.y)*1.1));float cv=hs(vec3(floor(cell),4.));
   vec3 pav=mix(vec3(.055,.056,.062),vec3(.12,.115,.115),cv)*(.45+.55*jo);
   float pz=smoothstep(15.5,12.5,abs(P.x)+max(0.,9.-P.z)*1.3)*smoothstep(-24.,-20.,P.z);if(uGate>.5)pz=max(pz,smoothstep(2.3,1.7,abs(abs(P.x)-3.4)));pz*=smoothstep(21.8,20.2,r);
   float sn=fb(vec3(P.xz*.42,2.));float w=smoothstep(.36,.6,pz*1.05-sn*.42+.1);
   vec3 snow=vec3(.84,.88,.95);n=normalize(n+vec3(fb(vec3(P.xz*.8,1.))-.5,0.,fb(vec3(P.xz*.8,5.))-.5)*mix(.55,.05,w));
   if(uIce<-.5)w=0.;
   if(uIce>1.5&&uIce<2.5){float a=2.6+1.1*sin(P.x*.31)+.5*sin(P.x*.9),b=12.8-4.6*smoothstep(-5.,-13.,P.x)+.7*sin(P.x*.45+1.),wv=ns(vec3(P.xz*vec2(.8,2.2),3.));w=smoothstep(a-.12,a+.12,P.z)*smoothstep(b+.12,b-.12,P.z);float sh1=min(P.z-a,b-P.z);pav=mix(vec3(.10,.42,.42),vec3(.015,.13,.20),smoothstep(.2,3.4,sh1))*(.8+.4*wv);pav=mix(pav,vec3(.75,.82,.80),smoothstep(.5,.15,sh1+wv*.35)*.8);jo=1.;
    float lw=smoothstep(a-1.3,a-1.9,P.z);snow=mix(vec3(.72,.56,.35)*(.85+.3*ns(vec3(P.xz*6.,2.))),mix(vec3(.10,.22,.07),vec3(.20,.34,.11),ns(vec3(P.xz*1.7,4.)))*(.7+.6*ns(vec3(P.xz*9.,1.))),lw);}
   else if(uIce>.5&&uIce<1.5){vec2 q=(P.xz-vec2(1.5,9.))/vec2(12.5,8.6);float a=atan(q.y,q.x);w=smoothstep(1.04,.98,length(q)*(1.+.05*sin(a*3.+1.)+.03*sin(a*7.)));float cr=ns(vec3(P.xz*vec2(.5,1.6),3.));pav=mix(vec3(.16,.25,.31),vec3(.42,.55,.62),fb(vec3(P.xz*.35,9.))*.8+.2*smoothstep(.75,.8,cr));jo=1.;}
   if(uIce>3.5){float D=P.z>2.?(P.x>-9.?P.x-3.:-20.):P.x<-9.?-10.-P.z:length(P.xz-vec2(-9.,2.))-12.;D+=.22*sin(P.x*.8+P.z*.6);float e=5.-abs(D),wv=ns(vec3(P.xz*vec2(1.2,1.9),3.)),ri=smoothstep(-.08,.08,e);w=max(w*step(D,-5.),ri);pav=mix(pav,mix(vec3(.05,.12,.10),vec3(.012,.045,.05),smoothstep(.0,1.8,e))*(.8+.45*wv),ri);jo=max(jo,ri);n=normalize(mix(n,vec3(0.,1.,0.),ri*.8));}
   if(uIce>2.5&&uIce<3.5){vec2 q=P.xz-vec2(0.,5.),a=abs(q);float t=.10,li=step(abs(max(a.x-14.5,a.y-9.)),t);li=max(li,step(a.x,t)*step(a.y,9.));li=max(li,step(abs(length(q)-3.),t));li=max(li,step(length(q),.3));li=max(li,step(abs(max(10.2-a.x,a.y-5.2)),t)*step(a.x,14.5));li=max(li,step(abs(max(12.7-a.x,a.y-3.)),t)*step(a.x,14.5));
    vec3 gr=mix(vec3(.040,.185,.055),vec3(.070,.285,.085),step(.5,fract(q.x/5.8+.25)))*(.75+.5*ns(vec3(P.xz*7.,1.)));float gi=smoothstep(.3,-.3,max(a.x-15.9,a.y-10.3)+(sn-.5)*1.6);al=mix(snow,mix(gr,vec3(.86),li),gi);n=normalize(mix(n,vec3(0.,1.,0.),gi));sss=1.-gi;sp=.04;gl=20.;}
   else{al=mix(snow,pav,w);wet=w*mix(.75,1.,jo);sss=(1.-w)*wi;sp=mix(.03,.6,w);gl=mix(12.,140.,w);}}}
 else if(M==2.||M==15.){al=wi>.5?vec3(.86,.89,.95):vec3(.80,.76,.68);sss=wi;n=normalize(n+(vec3(ns(P*3.),ns(P*3.+5.),ns(P*3.+9.))-.5)*.3);}
 else if(M==3.){al=lin(uAcc);sp=.35;gl=50.;}
 else if(M==4.){al=vec3(.74,.73,.7);sp=.12;}
 else if(M==5.){al=vec3(.035,.032,.034);sp=.2;gl=40.;}
 else if(M==6.){al=mix(uFol*.45,uFol*1.5,S);al*=.65+.6*ns(P*3.);sp=.08;gl=18.;wrap=.35;if(S>.88&&n.y>.1&&wi>.5){al=mix(al,vec3(.82,.87,.94),smoothstep(.1,.5,n.y));}}
 else if(M==19.){al=mix(uSt0,uSt1,.35+.5*S)*(.8+.35*ns(P*2.5));sp=.35;gl=36.;float s=smoothstep(.8,.95,up)*step(.55,min(Z.x,Z.z))*.85;s*=wi;al=mix(al,vec3(.86,.89,.95),s);sss=s;}
 else if(M==20.){float rw=fract(L.y*3.4+L.x*1.2);al=uRoof*(.55+.6*ns(P*vec3(3.,6.,3.)))*(.7+.3*smoothstep(0.,.25,rw));float s=smoothstep(.35,.62,up*.75+fb(P*.7)*.55-.12);s*=wi;al=mix(al,vec3(.86,.89,.95),s);sss=s;sp=.08;}
 else if(M==21.){float a=atan(L.z,L.x);al=vec3(.13,.27,.22)*(.75+.5*ns(P*2.))*(.75+.25*smoothstep(.0,.2,abs(fract(a*2.55)-.5)));sp=.3;gl=26.;float s=smoothstep(.55,.85,up+fb(P*1.4)*.3-.1);s*=wi;al=mix(al,vec3(.86,.89,.95),s);sss=s;}
 else if(M==22.){float st=ns(vec3(P.x*.4,P.y*1.9,P.z*.4));al=mix(vec3(.22,.16,.10),vec3(.55,.44,.30),st*.7+fb(P*1.1)*.4)*(.6+.55*fb(P*3.));float s=smoothstep(.55,.8,up+fb(P)*.3-.1);s*=wi;al=mix(al,vec3(.86,.89,.95),s);sss=s;n=normalize(n+(vec3(ns(P*3.),ns(P*3.+5.),ns(P*3.+9.))-.5)*.5);}
 else if(M==28.){float u=abs(N.x)>.5?P.z:P.x;if(P.y<4.6){float g=abs(fract(u*.62)-.5);al=vec3(.80,.73,.60)*(.62+.38*smoothstep(.0,.05,g))*(P.y>4.2?1.12:1.);}else{float q=smoothstep(.22,.26,abs(fract(u*.31)-.5));al=mix(vec3(.20,.33,.25),vec3(.29,.43,.32),q);vec2 d=fract(vec2(u*.62+.5*mod(floor(P.y*.62),2.),P.y*.62))-.5;al=mix(al,vec3(.78,.62,.32),smoothstep(.13,.09,abs(d.x)+abs(d.y)));}sp=.04;gl=14.;}
 else if(M==27.){float s=smoothstep(.50,.72,up+fb(P*.7)*.28-.10+clamp((P.y-9.)*.018,0.,.2));s*=wi;al=mix(mix(vec3(.13,.15,.18),vec3(.33,.36,.40),fb(P*vec3(.8,.35,.8))),vec3(.86,.89,.95),s);sss=s;sp=.05;}
 else if(M==29.){if(K>1.5){vec2 g2=abs(fract(P.xy*vec2(1.1,.9)+P.z*.6)-.5);float br=smoothstep(.04,.09,min(g2.x,g2.y));put(mix(vec3(.02,.025,.03),vec3(1.,.55,.20)*(.75+.4*ns(P*1.5)),br*max(uLit,.0)),vec3(1.,.5,.18)*.35*uLit*br);return;}float rb=abs(fract(K*13.)-.5);al=vec3(.80,.78,.72)*(.80+.22*smoothstep(.02,.10,rb))*(.92+.14*ns(P*5.));sp=.35;gl=46.;}
 else if(M==26.){float rb=abs(fract(L.z*1.6)-.5);al=uRoof*(.5+.9*smoothstep(.05,.4,rb))*(.8+.35*ns(P*1.4));al*=.75+.25*smoothstep(.0,.12,abs(fract(L.x*1.3)-.5)*-1.+.5);sp=.7;gl=50.;}
 else if(M==23.){float q=floor(S*8.);al=q<1.?vec3(.74,.72,.68):q<2.?vec3(.40,.085,.055):q<3.?vec3(.62,.36,.26):q<4.?vec3(.60,.44,.22):q<5.?vec3(.30,.34,.40):q<6.?vec3(.62,.55,.43):q<7.?vec3(.58,.33,.32):vec3(.13,.05,.035);al*=.72+.42*fb(P*1.6)+(fract(S*8.)-.5)*.10;sp=.05;gl=16.;float s=smoothstep(.7,.95,up)*step(Z.y,.9)*step(-.5,uIce);s*=wi;al=mix(al,vec3(.86,.89,.95),s);sss=s;n=normalize(n+(vec3(ns(P*6.),ns(P*6.+7.),ns(P*6.+13.))-.5)*.12);}
 else if(M==10.){al=uFur*(.8+.35*ns(P*vec3(9.,3.,9.)));sp=.1;gl=16.;wrap=.25;}
 else if(M==11.){al=S>.5?lin(uAcc):vec3(.75,.5,.16);sp=1.2;gl=90.;}
 else if(M==12.){float pl=floor(L.x/.42);al=mix(vec3(.12,.06,.032),vec3(.23,.125,.065),hs(vec3(pl,S*9.,1.)))*(.7+.5*ns(vec3(L.x*9.,L.y*1.5,L.z*9.)));al*=.5+.5*smoothstep(0.,.06,abs(fract(L.x/.42)-.5)*-1.+.5);sp=.08;}
 else if(M==13.){al=fract(L.x/1.1+.25)<.5?lin(uAcc):vec3(.78,.76,.72);wrap=.3;}
 else if(M==14.){al=vec3(.10,.065,.045)*(.6+.8*ns(P*vec3(4.,1.2,4.)));sp=.04;}
 if(K>.5&&M!=29.){if(K<1.5)al=vec3(.62,.36,.25);else if(K<2.5)al=vec3(.03,.027,.028);else if(K<3.5)al=lin(uAcc);else al=mix(uFur,vec3(.8,.76,.7),.6);if(M!=10.&&K>3.5)al=vec3(.7,.68,.64);}
 float bd=smoothstep(.2,.8,uB);
 float sh=mix(1.,shade(uSh,uLP,P+n*.14,.0028,.0011),1.);sky=mix(1.,shade(uSk,uTP,P+n*.22+vec3(0.,.12,0.),.032,.0035),.86);
 if(uMode==3&&uB<1.){float rv=smoothstep(0.,16.,uB*uB*70.+uB*6.-length(P-uScan));sh=mix(1.,sh,rv);sky=mix(1.,sky,rv);}
 float nl=dot(n,uSun),df=max((nl+wrap)/(1.+wrap),0.);vec3 key=vec3(1.05,.98,.95)*.82,c;
 vec3 amb=mix(vec3(.11,.09,.10),vec3(.25,.33,.50),.5+.5*n.y)*mix(.22,1.,sky)*.82;amb+=vec3(.10,.13,.19)*max(dot(n,normalize(vec3(-uSun.x,.2,uSun.z*.4))),0.);
 c=al*(key*df*sh+amb);c+=al*sss*vec3(.05,.07,.11);
 vec3 H=normalize(uSun+V);c+=sp*pow(max(dot(n,H),0.),gl)*sh*key*step(0.,nl);
 float fr=pow(1.-max(dot(n,V),0.),4.);c+=vec3(.30,.38,.5)*fr*.16*sky*(M==0.?.7:1.);
 // warmes Licht: Baum, Buden, Tore, Fensterschein
 vec3 lp[5];lp[0]=vec3(uTr.x,5.5,uTr.y+1.5);lp[1]=vec3(-8.9,2.3,14.4);lp[2]=vec3(8.9,2.3,14.4);lp[3]=vec3(-3.4,4.2,-1.5);lp[4]=vec3(3.4,4.2,-1.5);float li[5];li[0]=17.;li[1]=uIce>2.5?0.:9.;li[2]=li[1];li[3]=10.*uGate;li[4]=10.*uGate;
 for(int i=0;i<5;i++){vec3 d=lp[i]-P;float r2=dot(d,d);d/=sqrt(r2);float a=li[i]/(1.+r2*.55);if(i==0&&length(P-vec3(uTr.x,6.,uTr.y))<5.&&M!=0.)a*=.45;vec3 lc=WARM*a*uLit*bd;c+=al*lc*max(dot(n,d)*.75+.25,0.)*1.5;c+=sp*lc*pow(max(dot(n,normalize(d+V)),0.),gl)*2.;}
 for(int i=0;i<uRn;i++){vec2 d=P.xz-uRb[i].xy-uRb[i].zw*1.7;float f=dot(d,uRb[i].zw),sd=abs(d.x*uRb[i].w-d.y*uRb[i].z);if(f>0.){float a=smoothstep(.25+f*.42,f*.12,sd)*3.4/(1.+f*f*.10)*smoothstep(4.5,.2,P.y)*smoothstep(0.,.5,f);vec3 ld=normalize(vec3(uRb[i].x,1.1,uRb[i].y)-P);c+=(al*(.25+.75*max(dot(n,ld),0.))+wet*.10)*vec3(.80,.90,1.)*a;}}
 c+=al*WARM*uLit*bd*.35*exp(-max(P.y,0.)*.22)*smoothstep(19.,9.,length(P.xz-vec2(0.,8.)));
 if(M==11.){vec3 r=reflect(-V,n);c+=mix(vec3(.05,.06,.08),vec3(.55,.6,.7),smoothstep(-.1,.7,r.y))*.35+WARM*pow(max(r.z,0.),6.)*.5*uLit;}
 if(wet>0.&&uMir<.5){vec2 uv=gl_FragCoord.xy/uRes;vec2 jt=(vec2(ns(vec3(P.xz*2.2,1.)),ns(vec3(P.xz*2.2,8.)))-.5)*vec2(.010,.02);vec3 rf=vec3(0.);float ws=0.;for(int i=0;i<7;i++){float t=float(i)-3.;float w=exp(-t*t*.16);vec4 q=texture(uRe,uv+jt+vec2(0.,t*.0026));rf+=q.rgb*q.rgb*w;ws+=w;}rf/=ws;float f=.30+.6*pow(1.-max(dot(vec3(0.,1.,0.),V),0.),3.);c=mix(c,c*.7+rf*1.25,wet*f);}
 if(uIce>2.5&&uIce<3.5)c+=al*vec3(1.,.95,.84)*uLit*bd*.62*(.35+.65*max(n.y,0.))*smoothstep(26.,12.,length(P.xz-vec2(0.,5.))); // Flutlicht
 if(uIce<-.5)c+=al*vec3(1.,.56,.25)*uLit*(2.1*exp(-length(P-vec3(4.2,3.,-6.6))*.16)+1.5*exp(-length(P-vec3(-14.,7.,4.))*.2)+1.1*exp(-length(P-vec3(4.,5.4,3.))*.2));
 c+=vec3(1.,.70,.32)*gd;if(uMode==10)c*=mix(vec3(.05,.065,.10),vec3(1.),max(smoothstep(.3,1.,uB),uLit*.35));
 if(ck<1.){c=mix(cc,c,ck);}
 put(c,e+max(c-1.6,0.)*.1);}`;
const QV='#version 300 es\nout vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
const BL='#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)*.055);s+=texture(t,u+d*float(i))*g;w+=g;}o=s/w;}';
const DF='#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D c,e;uniform float f,k;uniform vec2 r;out vec4 o;float dp(vec2 q){float a=texture(e,q).a;return a<.003?250.:(1.-a)*250.;}float cc(float d){return clamp(abs(d-f)/d*k,0.,1.);}void main(){float d=dp(u),m=cc(d);vec4 s=texture(c,u);float w=1.;for(int i=1;i<44;i++){float a=float(i)*2.39996,t=sqrt(float(i)/44.);vec2 q=u+vec2(cos(a),sin(a))*t*r;float dq=dp(q),z=dq<d-1.?cc(dq):min(cc(dq),m*1.05);float g=smoothstep(t-.12,t+.05,z);vec4 v=texture(c,q);float l=1.+3.*smoothstep(.75,1.,max(v.r,max(v.g,v.b)));s+=v*g*l;w+=g*l;}o=s/w;}';
const CP='#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D c,b1,b2,bg;out vec4 o;void main(){vec4 a=texture(c,u);vec3 g=texture(bg,vec2(u.x,1.-u.y)).rgb;vec3 k=a.rgb+g*(1.-a.a);vec3 b=texture(b1,u).rgb*.8+texture(b2,u).rgb*1.15;b=pow(b,vec3(.85));k=1.-(1.-k)*(1.-clamp(b*.85,0.,1.));o=vec4(k,1.);}';

// Flugbahn für den Schlitten: erste Ellipse, die nirgends an ein Bauteil stößt
function flug(d){const B=[];for(const k of['box','cyl','ball','leaf']){const a=d[k];if(a)for(let i=0;i<a.length;i+=12){const c=Math.abs(Math.cos(a[i+6])),s=Math.abs(Math.sin(a[i+6]));let sx=a[i+3],sy=a[i+4];const sz=a[i+5],cr=Math.abs(Math.cos(a[i+7])),sr=Math.abs(Math.sin(a[i+7]));[sx,sy]=[sx*cr+sy*sr,sx*sr+sy*cr];if(a[i+1]+sy/2>18)B.push([a[i],a[i+1],a[i+2],(c*sx+s*sz)/2,sy/2,(s*sx+c*sz)/2])}}
  const hit=(fx,fy,fz)=>{for(let n=0;n<240;n++){const a=n/240*TAU,x=Math.cos(a)*fx,y=fy+1.6*Math.sin(a*2+.6),z=-1-Math.sin(a)*fz;for(const b of B)if(Math.abs(x-b[0])<b[3]+2.2&&Math.abs(z-b[2])<b[5]+2.2&&b[1]+b[4]>y-.6&&b[1]-b[4]<y+4.8)return true}return false};
  for(const fy of[24,26,28,30.5,33])for(const[fx,fz]of[[18.5,14],[19.5,15.5],[20.5,17.5],[21.5,20]])if(!hit(fx,fy,fz))return[fx,fy,fz];return[21.5,38,20]}
// Fußball: Spielzug aus Stationen [Zeit, x, z]. In der Karte ist die Vorderseite bis t = 0,5 zu sehen, das Tor fällt bei 0,41
const ZUG=[[0,0,5],[.07,-5,9.4],[.15,-2.4,1.6],[.23,4.4,10.6],[.31,8.6,2.2],[.375,9.4,3.4],[.41,15.3,6.4],[.62,15.4,6.2],[.76,0,5],[1,0,5]];
function spiel(put,t,kind){const S=(a,c,x)=>{x=clamp((x-a)/(c-a));return x*x*(3-2*x)},ball=u=>{let i=0;while(i<ZUG.length-2&&u>=ZUG[i+1][0])i++;const[a,x,z]=ZUG[i],[c,X,Z]=ZUG[i+1],k=clamp((u-a)/(c-a)),e=i==5?k:1-(1-k)**1.6,l=Math.hypot(X-x,Z-z);return[mix(x,X,e),.45+Math.sin(k*Math.PI)*(i==3?3.4:l>6&&i<5?1.4:0)+(i==5?1.5*k:0)+(i==6?1.5*Math.abs(Math.cos(clamp(k*3)*4.5))*(1-clamp(k*3)):0),mix(z,Z,e)]};
  // Rot greift nach rechts an: Grundstellung, Ballannahme [Zeit, x, z]
  const rot=[[-1.2,5,.0,0,5],[-6,9.6,.07,-5.5,9.8],[-4,1,.15,-2.9,1.2],[2,10.4,.23,4,11.1],[5.5,2.6,.33,8.6,2]],weiss=[[3.4,5],[6,9],[7.4,1.4],[10,7.4],[2.6,1]];
  const jubel=S(.43,.5,t)*(1-S(.64,.78,t)),R=(i,u)=>{const[x,z,q,X,Z]=rot[i],k=S(q-.09,q,u)*(1-S(q+.05,q+.17,u)),j=S(.43,.5,u)*(1-S(.64,.82,u)),v=S(0,.3,u)*(1-S(.6,.82,u))*3.2;return[mix(mix(x+v,X,k),9.2+Math.cos(i*1.26)*2.1,j),mix(mix(z,Z,k),10.2+Math.sin(i*1.26)*1.9,j)]},W=(i,u)=>{const[x,z]=weiss[i],p=ball(Math.max(0,u-.02)),k=.3*(1-S(.42,.5,u));return[x+(p[0]-x)*k,z+(p[2]-z)*k]};
  const lauf=(f,i,m,j=0)=>{const p=f(i,t),q=f(i,Math.min(1,t+.006)),dx=q[0]-p[0],dz=q[1]-p[1],v=Math.hypot(dx,dz),B=ball(t),yaw=v>.02?Math.atan2(dx,dz):Math.atan2(B[0]-p[0],B[2]-p[1]),h=v>.02?Math.abs(Math.sin(t*TAU*46+i))*.28:0;put('man',[p[0],h+j*Math.abs(Math.sin(t*TAU*22+i))*1.1,p[1]],[1.4,1.4,1.4],j>.5?i*1.26+Math.PI:yaw,m,0,v>.02?.1*Math.sin(t*TAU*46+i):0)};
  if(kind!='robots')for(let i=0;i<5;i++){lauf(R,i,3,jubel);lauf(W,i,21)}
  else for(let i=0;i<5;i++)for(const[f,m]of[[R,3],[W,21]]){const p=f(i,t),q=f(i,Math.min(1,t+.01)),d=[q[0]-p[0],q[1]-p[1]],y=Math.hypot(...d)>.02?Math.atan2(-d[1],d[0]):(m==3?0:Math.PI)+jubel*t*TAU*6*(m==3);put('amr',[p[0],0,p[1]],[.62,.62,.62],y,4);put('box',[p[0],1.12,p[1]],[1.1,.5,.9],y,m)}
  // Zaungäste am Spielfeldrand, Blick aufs Feld
  if(kind=='all'||kind=='santa')[[-9.4,17.2,3],[-8.2,17.6,5],[-3,18.8,4],[4.6,18.9,3],[5.8,18.6,21],[11.6,16.8,5]].forEach(([x,z,m],i)=>put('man',[x,jubel*Math.abs(Math.sin(t*TAU*18+i*2))*.8,z],Array(3).fill(i%3==1?.95:1.3),Math.PI+Math.sin(t*TAU+i)*.3,m));
  // Torhüter: rechts fliegt er in die falsche Ecke
  const d=S(.385,.425,t)*(1-S(.56,.68,t));put('man',[13.7,.2*Math.sin(d*Math.PI)+d*.45,5-d*1.7+.35*Math.sin(t*TAU*5)*(1-d)],[1.4,1.4,1.4],-Math.PI/2,11,0,d*1.25);put('man',[-13.7,0,5+.5*Math.sin(t*TAU*2)],[1.4,1.4,1.4],Math.PI/2,11);
  // Ball mit dunklen Feldern, rollt
  const b=ball(t),w=b[0]*2.1;put('ball',[b[0],b[1]+.15,b[2]],[1.2,1.2,1.2],0,4);for(let i=0;i<8;i++){const h=1-2*(i+.5)/8,a=i*2.4,r=Math.sqrt(1-h*h),x=Math.cos(a)*r,y=h*Math.cos(w)-Math.sin(a)*r*Math.sin(w),z=h*Math.sin(w)+Math.sin(a)*r*Math.cos(w);put('ball',[b[0]+x*.46,b[1]+.15+y*.46,b[2]+z*.46],[.38,.38,.38],0,5)}
  // Publikum: Welle durch die Ränge, beim Tor springen alle
  const tor=S(.41,.43,t)*(1-S(.60,.72,t));for(let i=0;i<9;i++)for(let k=0;k<36;k++){const n=(Math.sin(i*127.1+k*311.7)*43758.5)%1,q=Math.abs(n);if(q<.07)continue;const x=-15.75+k*.9+(q-.5)*.2,o=Math.max(0,Math.cos((x/32-t*2)*TAU)-.72)/.28,h=.55*o*o*(1-tor)+tor*Math.abs(Math.sin(t*TAU*20+q*9))*.7,y=2.05+i*.86+h,m=[3,3,4,21,5,3,11][Math.floor(q*6.99)];put('box',[x,y,-7.25-i*.92],[.52,.8,.42],(q-.5)*.5,m,.15);put('box',[x,y+.62,-7.2-i*.92],[.34,.40,.34],q*3,14,0,0,.9);if(q>.5)put('leaf',[x,y+.98,-7.2-i*.92],[.46,.5,.46],0,3)}
  // Konfetti nach dem Tor
  if(t>.415&&t<.62)for(let i=0;i<90;i++){const f=(t-.415)/.205,a=i*2.39996,q=(i*.618)%1,v=(i*.377)%1;put('box',[(q-.5)*30+Math.sin(f*9+i)*.8,14*(1-f*(.8+.5*v))+3*v,-3+v*14],[.42,.05,.28],a+f*14,[3,4,11,21][i%4],0,f*17+i)}}
class Scene{
  constructor(){
    const c=this.cv=document.createElement('canvas');const g=this.g=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)throw Error('no WebGL2');
    const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};
    const pr=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};return{p,u:k=>k in u?u[k]:u[k]=g.getUniformLocation(p,k)}};
    this.main=pr(VS,FS);this.depth=pr(VS,'#version 300 es\nprecision highp float;precision highp int;void main(){}');this.blur=pr(QV,BL);this.comp=pr(QV,CP);this.dofp=pr(QV,DF);
    // Streumuster der Schatten als Uniform: Mali-Treiber (z. B. Galaxy A51) lehnen Array-Konstruktoren wie vec2[12](...) im Shader ab
    g.useProgram(this.main.p);g.uniform2fv(this.main.u('pd'),[-.33,-.84,.75,-.45,-.94,-.1,.34,.29,-.4,.35,.96,.2,-.2,-.2,.1,-.95,.5,.8,-.7,.65,-.05,.9,.3,-.25]);
    this.qv=g.createVertexArray();
    const box=[],cone=(K,cap)=>{const C=[];for(let i=0;i<K;i++){const a=TAU*i/K,b=TAU*(i+1)/K,p=[Math.cos(a)/2,Math.sin(a)/2],q=[Math.cos(b)/2,Math.sin(b)/2];for(const[s,y]of[[p,-.5],[p,.5],[q,.5],[p,-.5],[q,.5],[q,-.5]])C.push(s[0],y,s[1],s[0]*2,0,s[1]*2,0);if(cap)C.push(0,.5,0,0,1,0,0,q[0],.5,q[1],0,1,0,0,p[0],.5,p[1],0,1,0,0)}return C};
    for(const[n,a,b]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])box.push(...n.map((q,k)=>(q+a[k]*i+b[k]*j)/2),...n,0);
    const ball=[];const bp=(i,j)=>{const a=TAU*i/14,b=Math.PI*j/9;return[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)]};for(let j=0;j<9;j++)for(let i=0;i<14;i++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const p=bp(i+a,j+b);ball.push(...p.map(x=>x/2),...p,0)}
    this.mesh={box,cyl:cone(40,1),leaf:cone(5,0),ball};this.buf={};this.cache={};
    this.city('trier');
    const dt=n=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,n,n,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);return{t,f,n}};
    this.sun=dt(2048);this.skyT=dt(1024);
  }
  // Stadt laden, einmal gebaut, danach aus dem Speicher
  city(name){const c=(this.cities||={})[name]||=(()=>{const d=CITY[name].build(),st=['box','cyl','ball','leaf'].filter(k=>d[k]&&d[k].length).map(k=>this.set(k,d[k]));if(d.fels)st.push(this.set('fels',[...d.fels,1.02,1,1.02,.35,0,.5,22,.35,0]));if(d.segel)st.push(this.set('muschel',d.segel));if(d.berge)st.push(this.set('berge',[0,0,0,1.02,1,1.02,0,0,.5,27,.12,0]));return{st,stones:d.stones,fly:flug(d)}})();this.stat=c.st;this.model=c;this.cn=name;const L=q=>rgb(q).map(x=>Math.pow(x,2.2)),C=CITY[name];this.st=C.stone?C.stone.map(L):[[.034,.033,.036],[.160,.148,.142]];this.roof=L(C.roof||'#3A3D44')}
  mb(name){const g=this.g;if(!this.buf[name]){let m=this.mesh[name];if(!m){const[k,i]=name.split(':');m=k=='roo'?roo(+i/4):k=='horse'?horse(+i/8):k=='amr'?amr():k=='fels'?fels():k=='berge'?berge():k=='muschel'?muschel():man()}const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(m),g.STATIC_DRAW);this.buf[name]={b,n:m.length/7}}return this.buf[name]}
  set(name,data){const g=this.g,m=this.mb(name),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,m.b);[[0,3,0],[1,3,12],[6,1,24]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,28,o)});
    const ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,ib);const d=data instanceof Float32Array?data:new Float32Array(data);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW);[[2,3,0],[3,3,12],[4,4,24],[5,2,40]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,48,o);g.vertexAttribDivisor(i,1)});return{v,ib,n:m.n,c:d.length/FL}}
  // Baum, Buden, Lichterketten: einmal gebaut, Aufbau läuft im Shader
  decor(tree){const gate=this.cn=='trier',mk=!!CITY[this.cn].tr,hm=this.cn=='haupt',th0=CITY[this.cn].deco,[tx,tz]=CITY[this.cn].tr||[0,11.9],ck=tree+(gate||mk||th0?this.cn:'');if(this.cache[ck])return this.cache[ck];const S={box:[],cyl:[],leaf:[],ball:[]},r=rng(77),put=(a,p,s,yaw=0,roll=0,mat=0,o=0,tp=0,sd=r())=>S[a].push(...p,...s,yaw,roll,sd,mat,-2-o,tp);
    // Nadelbaum: Zweige als viele schmale Kegel, in Etagen hängend
    const fir=(X,Z,H,R,dens,deco)=>{put('cyl',[X,H*.09,Z],[H*.05,H*.2,H*.05],0,0,14,0,.2);const T=Math.round(H*1.5+5);for(let i=0;i<T;i++){const u=i/T,y=H*(.1+.88*u),rad=R*Math.pow(1-u,.82)+.1,n=Math.round((7+rad*13)*dens),fn=dens>2?.62:1;
        for(let k=0;k<n;k++){const a=k/n*TAU+i*2.4+r()*.2,f=.35+.65*Math.sqrt(r()),l=rad*f,wv=1+.13*Math.sin(a*5+i),q=l*wv,len=(.45+.42*rad*.55)*(.8+r()*.5),dr=.42+f*.35;put('leaf',[X+Math.cos(a)*q,y-q*.33+r()*.16,Z-Math.sin(a)*q],[len*.34*fn,len*1.25*(fn<1?.86:1),len*.24*fn],a,-(Math.PI/2+dr-.25),6,u,.93,r()*(f>.8?1:.8))}}
      put('leaf',[X,H*1.0,Z],[.35,H*.1,.35],0,0,6,1,.95,.5);
      if(deco){const N=95;for(let i=0;i<N;i++){const u=i/N,rad=(R*Math.pow(1-u*.97,.82)+.1)*1.03,a=u*TAU*8.3,y=H*(.1+.88*u)-rad*.33;put('ball',[X+Math.cos(a)*rad,y,Z+Math.sin(a)*rad],[.24,.24,.24],0,0,8,u,0,(i*.381)%1)}
        for(let i=0;i<46;i++){const u=.03+.9*(i/46),a=i*2.4+1,rad=(R*Math.pow(1-u,.82)+.1)*.99;put('ball',[X+Math.cos(a)*rad,H*(.1+.88*u)-rad*.36-.12,Z+Math.sin(a)*rad],[.46,.46,.46],0,0,11,u,0,(i*.618)%1)}
        const sy=H*1.08;for(let k=0;k<5;k++){const a=k*TAU/5;put('leaf',[X-Math.sin(a)*.42,sy+Math.cos(a)*.42,Z],[.42,.95,.2],0,a,9,1,.96)}put('ball',[X,sy,Z],[.5,.5,.28],0,0,9,1)}};
    if(th0=='stadion')for(const[x,z,h]of[[21.3,-4.2,5.6],[-21.4,-3.6,5]])fir(x,z,h,h*.235,.42,0);else if(th0!='summer'&&th0!='mosel')for(const[x,z,h]of[[-19.3,-8.5,8.5],[-15,-16.3,7],[17.3,-13.4,9],[20.2,-4.6,6.4],[-20.2,3.6,5.6],[10.6,-18.6,6.6],[-9,-19.4,5.4]])fir(x,z,h,h*.235,.42,0);
    if(th0=='lunar'){}else if(mk)fir(tx,tz,11.4,2.5,this.dense||1.35,1);else if(tree=='fir')fir(0,11.9,14.6,3,this.dense||1.25,1);
    if(tree=='cedar'){const Z=11.8;for(let i=0;i<9;i++)put('cyl',[Math.sin(i*.9)*.16,.7+i*1.3,Z],[1.15-i*.11,1.5,1.15-i*.11],0,0,14,i/12,.09);
      const lv=[[3.1,3.9],[4.6,4.1],[6.1,3.5],[7.6,3.1],[9.1,2.4],[10.4,1.7],[11.6,.9]];lv.forEach(([y,R],i)=>{const o=.2+i*.11;for(let k=0;k<6;k++){const a=k/6*TAU+i*.9,l=R*.95;put('cyl',[Math.cos(a)*l*.45,y-.25,Z-Math.sin(a)*l*.45],[.26,l*.95,.26],a,-Math.PI/2+.08,14,o,.6)}
        const n=Math.round(60+R*R*22);for(let k=0;k<n;k++){const a=r()*TAU,lob=.78+.22*Math.sin(a*6+i*1.7),q=R*lob*Math.sqrt(r()),l=.55+r()*.45;put('leaf',[Math.cos(a)*q,y+.12+r()*.32-(q/R)**2*.35,Z-Math.sin(a)*q],[.26,l*1.25,.22],a,-(Math.PI/2-.45+r()*.45),6,o,.9)}
        const m=Math.round(4+R*4);for(let k=0;k<m;k++){const a=k/m*TAU+i,q=R*(.78+.22*Math.sin(a*6+i*1.7));put('ball',[Math.cos(a)*q,y-.12,Z-Math.sin(a)*q],[.25,.25,.25],0,0,8,o,0,(k*.381+i*.2)%1)}})}
    if(tree=='leafy'){const Z=11.8;for(let i=0;i<5;i++)put('cyl',[Math.sin(i*1.2)*.2,.6+i*.95,Z],[1.25-i*.14,1.15,1.25-i*.14],i,0,14,i/12,.1);for(let k=0;k<9;k++){const a=k/9*TAU,t=.55+.25*(k%3);put('cyl',[Math.cos(a)*1.1,5+t,Z-Math.sin(a)*1.1],[.36,3.4,.36],a,-t,14,.3,.6)}
      const bl=[[0,8.3,0,2.5],[2,7.2,.5,2],[-2,7.3,.3,2],[.4,7,1.9,1.9],[-.4,7.1,-1.8,1.9],[1.4,9.1,-.6,1.6],[-1.3,9,.6,1.6]];bl.forEach(([x,y,z,R],i)=>{for(let k=0;k<190;k++){const h=1-2*r(),a=r()*TAU,w=Math.sqrt(1-h*h),q=R*(.72+.32*r());put('ball',[x+Math.cos(a)*w*q,y+h*q*.8,Z+z+Math.sin(a)*w*q],[.5,.2,.32],a+r(),(r()-.5)*1.6,6,.3+i*.08,0,r()*.86)}for(let k=0;k<13;k++){const a=k*2.4,h=1-2*(k+.5)/13,w=Math.sqrt(1-h*h);put('ball',[x+Math.cos(a)*w*R*1.03,y+h*R*.84,Z+z+Math.sin(a)*w*R*1.03],[.24,.24,.24],0,0,8,.4+i*.07,0,(k*.381+i*.13)%1)}})}
    const HT=tree=='fir'?15:tree=='cedar'?12:10.2,chain=(a,c,sag,n)=>{for(let i=0;i<=n*2;i++){const u=i/n/2,p=[mix(a[0],c[0],u),mix(a[1],c[1],u)-4*u*(1-u)*sag,mix(a[2],c[2],u)];if(i<n*2){const v=(i+1)/n/2,q=[mix(a[0],c[0],v),mix(a[1],c[1],v)-4*v*(1-v)*sag,mix(a[2],c[2],v)],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);put('box',p.map((x,k)=>x+d[k]/2),[l*1.03,.05,.05],Math.atan2(-d[2],d[0]),Math.asin(d[1]/l),5,1.15)}if(i%2==0)put('ball',[p[0],p[1]-.17,p[2]],[.24,.3,.24],0,0,8,1.15,0,(i*.19)%1)}};
    // roter Lampion mit goldenen Kappen
    const lamp=(x,y,z,k,o=1)=>{put('ball',[x,y,z],[1.5*k,1.2*k,1.5*k],0,0,25,o,0,r());for(const e of[-1,1])put('cyl',[x,y+e*.58*k,z],[.7*k,.16*k,.7*k],0,0,11,o,0,.2);put('box',[x,y-1.05*k,z],[.09,.7*k,.09],0,0,11,o,0,.2)},lampions=(a,c,sag,n)=>{for(let i=0;i<n;i++){const P=u=>[mix(a[0],c[0],u),mix(a[1],c[1],u)-4*u*(1-u)*sag,mix(a[2],c[2],u)],p=P(i/n),q=P((i+1)/n),m=P((i+.5)/n),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);put('box',p.map((v,k)=>v+d[k]/2),[l*1.04,.06,.06],Math.atan2(-d[2],d[0]),Math.asin(d[1]/l),5,1.1);lamp(m[0],m[1]-.85,m[2],.82,1.1)}};
    // Palme mit Lichterkette am Stamm
    const palme=(x,z,h,nx,o=.5)=>{const n=12;let p=[x,0,z];for(let i=0;i<n;i++){const t=(i+.5)/n;put('cyl',[x+nx*t*t,h*t,z],[.62-.26*t,h/n+.06,.62-.26*t],0,-nx*t*2/h,14,o*t,.12);const a=i*2.1;for(let k=0;k<3;k++){const b=a+k*2.1;put('ball',[x+nx*t*t+Math.cos(b)*(.38-.12*t),h*(t+k*.028),z+Math.sin(b)*(.38-.12*t)],[.2,.24,.2],0,0,8,o,0,((i*3+k)*.381)%1)}}
      const X=x+nx;for(let k=0;k<13;k++){const a=k/13*TAU+r()*.3,L=2.5+r()*.9;let y=h,q=0;for(let j=0;j<6;j++){const t=(j+.5)/6,dr=.75-t*1.75;q+=L/6*Math.cos(dr);y+=L/6*Math.sin(dr);for(const e of[-1,1])put('leaf',[X+Math.cos(a)*q-Math.sin(a)*e*.18,y-.1,z-Math.sin(a)*q-Math.cos(a)*e*.18],[.2,1.15-.5*t,.10],a+e*.75,-(Math.PI/2-dr*.6+.25),6,o+.1,.9,r()*.85)}}for(let k=0;k<4;k++)put('ball',[X+Math.cos(k*1.6)*.35,h-.35,z+Math.sin(k*1.6)*.35],[.42,.46,.42],0,0,14,o)};
    if(th0=='summer'){for(const[x,z,h,n]of[[-19.6,8.4,8.6,-1],[-17.4,12.6,6.6,1.2],[17.8,13.4,8.2,1.3],[15.2,16.4,6,-.9],[20.6,-3.4,7.2,1],[-20.4,-4.6,7.6,-1.1]])palme(x,z,h,n);chain([-16.2,6.2,12.6],[tx,11.4,tz],1.6,9);chain([tx,11.4,tz],[19.1,7.8,13.4],3.6,26);
      // Sonnenschirme, Liegen, Surfbretter
      for(const[x,z,c]of[[6.4,17.6,0],[-4.6,19.6,1],[12.2,17,1]]){put('cyl',[x,1.4,z],[.12,2.8,.12],0,.12,4,.7);for(let k=0;k<8;k++){const a=k/8*TAU;put('box',[x+Math.cos(a)*.72,2.62,z-Math.sin(a)*.72],[1.5,.09,1.1],a,-.34,(k+c)%2?3:4,.8,.55)}put('box',[x+1.5,.38,z+.3],[2.1,.12,.8],.2,0,c?21:4,.75);put('box',[x+.45,.72,z+.5],[.9,.1,.8],.2,-.8,c?21:4,.75)}
      [[-14.4,15.6,3],[-13.5,15.9,4],[-12.7,16.2,21]].forEach(([x,z,m],i)=>{put('ball',[x,1.7,z],[.86,3.6,.2],.35,.1*(i-1),m,.8);put('box',[x,1.7,z+.09],[.09,3.1,.06],.35,.1*(i-1),m==4?3:4,.82)})}
    else if(th0=='mosel'){chain([tx,11.4,tz],[-14.4,4.6,12.8],1.6,9);chain([-14.4,4.6,12.8],[-20.6,5.4,9.6],.7,7)}
    else if(th0=='stadion'){chain([-16.6,12.9,-7.3],[0,12.9,-7.3],1.1,17);chain([0,12.9,-7.3],[16.6,12.9,-7.3],1.1,17);chain([tx,11.4,tz],[20.4,3.6,12.6],1.2,8)}
    else if(th0=='room'){chain([-15.4,12.8,-10.3],[0,12.8,-10.3],1.7,20);chain([0,12.8,-10.3],[15.4,12.8,-10.3],1.7,20);chain([15.4,12.6,-10.3],[15.4,12.2,4.6],1.2,13)}
    else if(th0=='ice'){chain([-10.4,8.2,-1.6],[3.5,9.4,-6],1.4,14);for(const[x,z,h]of[[-17.8,-4,7.4],[-14.4,-9.6,9],[13.8,-7.6,8.4],[17.4,-9.6,7],[18.8,1.4,6],[7.4,-12.6,8.6],[-20.4,-1.4,5]])fir(x,z,h,h*.235,.42,0)}
    else if(th0=='eve'){for(const x of[-1,1]){chain([0,HT,11.9],[x*9,5,13.7],1.5,13);chain([x*9,5,13.7],[x*17.5,3.6,10.5],.9,9);put('cyl',[x*17.5,1.8,10.5],[.16,3.7,.16],0,0,14,1);put('cyl',[x*9,2.5,13.7],[.16,5,.16],0,0,14,1)}}
    else if(th0=='lunar'){lampions([-10.6,10.6,3.4],[-18.6,6.4,9.4],1.2,5);lampions([10.6,10.6,3.4],[18.6,6.4,9.4],1.2,5);for(const x of[-18.6,18.6])put('cyl',[x,3.2,9.4],[.3,6.6,.3],0,0,14,.6);for(const x of[-6.4,6.4])lamp(x,7.2,3.4,1.25,.9);lamp(0,8.6,3.4,1.7,.9)}
    else if(gate){chain([-8.7,21.3,9.4],[8.7,21.3,9.4],2.6,20);chain([0,HT,11.9],[-9.4,14.6,10.8],1.7,11);chain([0,HT,11.9],[9.4,14.6,10.8],1.7,11);}else if(mk){const T=[tx,11.7,tz];if(hm){const G=[-6,9.2,12];chain(T,G,2.2,13);chain(G,[-13.4,4.6,12.6],1.4,9);chain([-13.4,4.6,12.6],[-18.4,3.9,7],.8,8);chain(T,[13.6,4.6,12],1.6,8);chain([13.6,4.6,12],[18.6,3.9,7],.8,7);chain(T,[4,9.4,.6],1.4,10)}else{chain(T,[-9,4.75,13.7],2.4,16);chain(T,[14.6,4.6,10.6],1.6,11);chain([-9,4.75,13.7],[-18.4,3.9,6.6],1,11);chain([14.6,4.6,10.6],[19.4,3.9,4.4],.7,8);chain([-6.4,8.6,7],[6.4,8.6,7],1.6,14)}}else for(const x of[-1,1]){chain([0,HT,11.9],[x*9,4.75,13.7],1.5,13);chain([x*9,4.75,13.7],[x*17.5,3.6,10.5],.9,9);put('cyl',[x*17.5,1.8,10.5],[.16,3.7,.16],0,0,14,1)}
    // Bude an beliebiger Stelle, Verkaufsseite nach vorn, um yaw gedreht
    const bude=(x,z,yaw,o)=>{const c=Math.cos(yaw),q=-Math.sin(yaw),P=(m,X,Y,Q,s,mat,ro=0,sd,y=0)=>put(m,[x+c*X-q*Q,Y,z+q*X+c*Q],s,yaw+y,ro,mat,o,0,sd);P('box',0,.72,.75,[4.2,1.44,.16],12);P('box',-2.02,.72,-.1,[.16,1.44,1.7],12);P('box',2.02,.72,-.1,[.16,1.44,1.7],12);P('box',0,1.5,.72,[4.5,.12,.7],14);P('box',0,1.9,-1,[4.2,3.6,.14],12);P('box',0,2.2,-.88,[3.8,1.5,.06],9);for(const s of[-1,1])P('box',s*2,2.4,.85,[.17,1.9,.17],14);
      for(let i=0;i<9;i++)P('ball',-1.75+i*.44,1.72,.72,[.32,.32,.32],i%3==1?4:11,0,(i*.37)%1);
      for(const d of[1,-1]){P('box',0,3.86,d*.86+.1,[2.02,.12,4.8],14,d*.5,undefined,Math.PI/2);P('box',0,3.98,d*.84+.1,[1.98,.2,4.9],15,d*.5,undefined,Math.PI/2)}P('box',0,3.2,1.86,[4.8,.42,.07],13,0,.5);
      for(let i=0;i<12;i++)P('ball',-2.3+i*.42,2.92,1.92,[.2,.24,.2],8,0,(i*.381)%1)};
    if(hm){[[-13.4,12.4,.35],[-18,6.8,.8],[13.4,12,-.35],[18,6.6,-.8]].forEach(([x,z,y],i)=>bude(x,z,y,.15+i*.14));
      // achteckiger Glühweinstand mit Laterne
      const X=-6,Z=12,o=.3,R=3,W=2*R*Math.tan(Math.PI/8),at=(a,q)=>[X+Math.cos(a)*q,Z-Math.sin(a)*q],lite=(p,q,n)=>{for(let i=0;i<=n;i++)put('ball',p.map((v,k)=>mix(v,q[k],i/n)),[.22,.26,.22],0,0,8,o,0,(i*.381+p[0])%1)};
      put('cyl',[X,2.1,Z],[3.4,2.4,3.4],0,0,9,o);for(let i=0;i<8;i++){const a=i*TAU/8,b=a+TAU/16,[x,z]=at(a,R),[u,v]=at(b,R/Math.cos(TAU/16));put('box',[x,.75,z],[W,1.5,.16],a+Math.PI/2,0,12,o);const[x2,z2]=at(a,R+.1);put('box',[x2,1.55,z2],[W+.1,.12,.7],a+Math.PI/2,0,14,o);put('box',[u,1.8,v],[.2,3.6,.2],a,0,14,o);
        const e=at(b,4.35),t=at(b,1.5);lite([e[0],3.8,e[1]],[t[0],6.05,t[1]],9);for(let k=0;k<9;k++){const f=at(a-TAU/16+TAU/8*(k+.5)/9,3.95);put('leaf',[f[0],3.42+r()*.2,f[1]],[.3,.8,.3],r()*6,1.2+r(),6,o,.9);if(k%3==1)put('ball',[f[0],3.2,f[1]],[.26,.26,.26],0,0,11,o)}}
      put('cyl',[X,4.75,Z],[8.6,2.4,8.6],0,0,15,o,.7);put('cyl',[X,3.5,Z],[8.2,.16,8.2],0,0,14,o);
      for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8,[x,z]=at(a,.95);put('box',[x,6.8,z],[.18,1.9,.18],0,0,14,o);const e=[X+(i%3?-1:1)*1.4,Z+(i<2?-1:1)*1.4];lite([e[0],7.85,e[1]],[X,10.05,Z],6)}
      put('box',[X,8.85,Z],[2.7,2.2,2.7],0,0,15,o,.95);put('ball',[X,6.6,Z],[.8,.9,.8],0,0,9,o);put('box',[X,10.4,Z],[.08,1,.08],0,0,14,o);put('box',[X+.15,11,Z],[.7,.4,.06],0,0,9,o);
    }else if(mk&&!th0)[[-9,13.6,.1],[-14.2,10.6,.45],[-18,5.6,.8],[10.4,13.6,-.12],[15.2,9.8,-.5],[18.8,4.4,-.85]].forEach(([x,z,y],i)=>bude(x,z,y,.15+i*.12));else if(th0=='mosel'){bude(-13.6,14.2,.42,.3)}else if(th0=='stadion')bude(18.6,10.6,-1.05,.4);else if(!th0){bude(-9,13.6,0,.3);bude(9,13.6,0,.6)}
    return this.cache[ck]=Object.entries(S).filter(e=>e[1].length).map(([k,d])=>this.set(k,d))}
  // bewegte Figuren und Gäste
  actors(kind,t,b){const A={},put=(a,p,s,yaw,mat,tp=0,roll=0,sd=.5)=>(A[a]||=[]).push(...p,...s,yaw,roll,sd,mat,-1,tp);
    const human=(x,z,m,y=0,yaw=0,h=1)=>put('man',[x,y,z],[h,h,h],yaw,m);
    if(!['robots','roos'].includes(kind)&&b>.5&&!['robot','wonder','lunar','football','wehlen'].includes(this.cn))[[-6,16.3,3],[-5,16.9,5],[6.2,16.4,5],[7.4,16.9,4],[-11.6,15.8,4],[3.4,-14,5]].filter(q=>CITY[this.cn].deco!='summer'||q[1]>0).forEach(([x,z,m],i)=>human(x+Math.sin(t*TAU+i)*.5,z,m,0,i*1.7+Math.sin(t*TAU+i)*.6,i==4?.8:1.08));
    if(kind=='robots'&&b>.6)(this.cn=='wehlen'?[[-17.4,13.4],[-13.9,17],[-10.4,18.9],[-6.7,20.1],[-3.6,20.4]]:[[-9,19],[-4.1,20.4],[0,20.9],[4.1,20.4],[9,19]]).forEach(([x,z],i)=>{const y=Math.atan2(z-13,-x),c=Math.cos(y),s=-Math.sin(y),q=(d,h,w=0)=>[x+c*d-s*w,h,z+s*d+c*w],br=.35+.65*(.5+.5*Math.cos(t*TAU*4+i)),sd=(2+br*.96)/4;put('amr',[x,0,z],[1,1,1],y,4);for(const w of[-1.03,1.03])put('box',q(0,.47,w),[2.5,.045,.04],y,16,0,0,sd);put('box',q(-1.62,.47),[.04,.05,1.5],y,16,0,0,sd);put('box',q(-.3,1.93),[1.42,1.36,1.42],y,[3,12,4,12,3][i]);put('box',q(-.3,1.93),[.26,1.39,1.45],y,[4,3,3,4,4][i]);put('box',q(-.3,1.93),[1.45,1.39,.26],y,[4,3,3,4,4][i])});
    if((kind=='roos'||kind=='all'&&CITY[this.cn].deco=='summer')&&b>.6)(this.cn=='robot'?[[-8.6,18.4,.25],[-.4,19.4,2.9]]:this.cn=='wehlen'?[[-12.4,18.2,.25],[-5.6,20,2.9]]:CITY[this.cn].deco=='summer'?[[-1.4,17.6,.25],[9.6,19,2.9]]:CITY[this.cn].tr&&this.cn!='wonder'?[[-4.6,20.3,.25],[5.2,20.3,2.9]]:[[-4.6,18.6,.25],[4.9,18.8,2.9]]).forEach(([x,z,w],i)=>{const f=(t*22+i*.4)%1,k=Math.round(Math.sin(f*Math.PI)*4);put('roo:'+k,[x+(f-.5)*.5*Math.cos(w),Math.sin(f*Math.PI)*1.7+(k>2?.35:0),z],[1.05,1.05,1.05],w,10,0,(.5-f)*.3)});
    if(this.cn=='market'&&b>.55){const X=-3.6,Z=15.5,w=t*TAU*2,ring=(y,R,h)=>{put('cyl',[X,y,Z],[R*2,.16,R*2],0,14);for(let i=0;i<6;i++){const a=i/6*TAU+w*(y>3?-1:1);put('man',[X+Math.cos(a)*R*.72,y+.08,Z-Math.sin(a)*R*.72],[h,h,h],a+Math.PI/2,i%2?3:4)}for(let i=0;i<12;i++){const a=i/12*TAU;put('ball',[X+Math.cos(a)*R,y+.02,Z-Math.sin(a)*R],[.2,.24,.2],0,8,0,0,(i*.381)%1)}};
      put('cyl',[X,.3,Z],[4.4,.6,4.4],0,14);put('cyl',[X,3.6,Z],[.22,6.6,.22],0,14);ring(.75,1.95,.62);ring(2.75,1.5,.52);ring(4.55,1.05,.44);
      for(const[y,h,R,q]of[[.75,2,1.9,1.5],[2.75,1.8,1.45,1.05]])for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,m=(R+q)/2;put('box',[X+Math.cos(a)*m,y+h/2,Z-Math.sin(a)*m],[.1,h,.1],a,12)}
      put('cyl',[X,6.9,Z],[.5,.3,.5],0,9);for(let i=0;i<8;i++){const a=i/8*TAU+w;put('box',[X+Math.cos(a)*1.15,6.95,Z-Math.sin(a)*1.15],[1.9,.06,.62],a,i%2?12:4)}
      if(kind!='none')[[-9.8,16.4,3],[-8.6,16.6,5],[-13.2,13.6,4],[-15.4,12.6,3],[9.2,16.6,5],[10.6,17,3],[13.4,13.6,4],[1.4,18.6,3],[2.2,18,5],[-.4,15.4,4],[-18.2,8.8,5]].forEach(([x,z,m],i)=>human(x+Math.sin(t*TAU+i*2)*.3,z,m,0,i*1.3+Math.sin(t*TAU+i)*.5,i%4==2?.8:1.02))}
    if(this.cn=='haupt'&&b>.55&&kind!='none')[[-8.4,16,3],[-7.2,16.4,5],[-4.4,16.3,4],[-2.2,14.6,3],[-1.8,13.4,5],[-9.8,14.4,5],[-13.6,15.6,4],[-15,14.6,3],[-17.2,10.6,5],[3.2,17.6,3],[4.2,17.9,5],[12.6,15.2,4],[13.8,15,3],[16.6,10.4,5],[6,14.9,4],[-.4,18.6,3]].forEach(([x,z,m],i)=>human(x+Math.sin(t*TAU+i*2)*.3,z,m,0,i*1.3+Math.sin(t*TAU+i)*.5,i%5==2?.8:1.02));
    const rot=(x,y,z,yaw)=>(u,h,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,y+h,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
    // Rentier und Schlitten, Fahrtrichtung +x, um yaw gedreht
    const ren=(x,y,z,yaw,k,f)=>{const q=rot(x,y,z,yaw);put('horse:'+(Math.floor(f*8)%8),[x,y,z],[k,k,k],yaw,10);for(const e of[-1,1])for(const[u,h,l,ro,w]of[[1.72,3.05,1.1,1.25,.35],[1.5,3.3,.6,2.3,.5],[1.95,3.45,.55,.7,.55]])put('box',q(u*k,h*k,e*w*k),[l*k,.1*k,.1*k],yaw,14,0,ro)},
      schlitten=(x,y,z,yaw,k,m=1)=>{const q=rot(x,y,z,yaw),B=(u,h,v,s,mat,ro=0,sd=.5)=>put('box',q(u*k,h*k,v*k),s.map(a=>a*k),yaw,mat,0,ro,sd);for(const e of[-1,1]){B(-.1,.14,e*.8,[4.4,.12,.14],11,0,.2);B(2.3,.62,e*.8,[1.1,.12,.14],11,1.15,.2);for(const u of[-1.2,1])B(u,.45,e*.8,[.12,.6,.12],11,0,.2);B(-.3,1.35,e*.86,[3.4,1.1,.14],3);B(-1.75,2.05,e*.86,[.7,1,.14],3);B(-.3,1.94,e*.86,[2.6,.12,.2],11,0,.2)}B(-.2,.85,0,[3.5,.16,1.8],3);B(1.4,1.35,0,[.16,1.1,1.8],3,-.25);B(-2.05,1.7,0,[.16,1.8,1.8],3,.2);put('ball',q(-1.1*k,2.2*k,0),[1.7*k,1.9*k,1.6*k],yaw,14);B(-.9,3.05,.35,[.6,.6,.6],4);B(-1.4,3,-.35,[.55,.55,.55],3);if(m)put('man',q(.35*k,1*k,0),[1.15*k,1.15*k,1.15*k],yaw+Math.PI/2*0,3)};
    if(kind=='santa'&&b>.55){const w=t*TAU,[FX,FY,FZ]=this.model.fly,F=a=>[Math.cos(a)*FX,FY+1.6*Math.sin(a*2+.6),-1-Math.sin(a)*FZ],G=(a,k)=>{const p=F(a),q=F(a+.02);return[p[0],p[1],p[2],Math.atan2(-(q[2]-p[2]),q[0]-p[0])]};const a0=-w+Math.PI*1.1,S=G(-a0+0,1);
      const at2=o=>G(w+3.3+o);const s=at2(0);schlitten(...s,1.3);[.3,.46].forEach((o,i)=>{for(const e of[-1,1]){const p=at2(o),q=rot(p[0],p[1],p[2],p[3]),c=q(0,.3+.18*Math.sin(w*20+i*2+e),e*.85);ren(c[0],c[1],c[2],p[3],.9,(t*30+i*.4+(e>0?.2:0))%1)}});
      const v=at2(.44),V=rot(...v);for(const e of[-1,1]){const A1=rot(...s)(1.5,1.2,e*.6),B1=V(.4,1.7,e*.5),d=[0,1,2].map(i=>B1[i]-A1[i]),l=Math.hypot(...d);put('box',[0,1,2].map(i=>(A1[i]+B1[i])/2),[l,.06,.06],Math.atan2(-d[2],d[0]),5,0,Math.asin(d[1]/l))}
      for(let i=0;i<26;i++){const p=at2(-.12-i*.022),j=(i*.618)%1;put('ball',[p[0]+(j-.5)*1.2,p[1]+.6+((i*.37)%1-.5)*1.4-i*.05,p[2]+((i*.77)%1-.5)*1.2],[.2,.2,.2].map(q=>q*(1-i/30)),0,9)}}
    // Winterwunderland: Schlittschuhläufer und ein Schlitten mit zwei Rentieren am Ufer
    if(this.cn=='wonder'&&b>.55){if(kind!='none')for(let i=0;i<7;i++){const a=(i%2?-1:1)*0+t*TAU*(i%3==0?2:1)+i*.9,R=i%3==0?.46:.78,x=1.5+Math.cos(a)*11.4*R,z=9+Math.sin(a)*7.6*R;human(x,z,[3,5,4][i%3],.06,-a+Math.PI/2+Math.sin(t*TAU*12+i)*.25,i%4==1?.8:1.05)}
      schlitten(-15.6,.1,10.6,.75,1,0);for(const e of[-1,1]){const q=rot(-15.6,0,10.6,.75)(5.2,0,e*.95);ren(q[0],q[1],q[2],.75,.8,.1+e*.05)}}
    if(this.cn=='lunar'&&b>.55&&kind=='all')[[-4.6,15.6,3],[-3.4,16,5],[3.8,15.2,4],[5,15.8,3],[10.8,12.4,5],[-11.4,12.2,4],[1.2,17.4,5]].forEach(([x,z,m],i)=>human(x+Math.sin(t*TAU+i)*.4,z,m,0,i*1.4+Math.sin(t*TAU+i)*.5,i%3==1?.8:1.06));
    if(CITY[this.cn].deco=='summer'&&b>.55)[[-6.4,6.8,1,3],[13.6,8.6,.85,4],[3.2,9.8,.7,21]].forEach(([x,z,k,m],i)=>{const X=x+Math.sin(t*TAU+i*2)*.9,ro=Math.sin(t*TAU*3+i)*.05,y=.25;put('ball',[X,y,z],[2.6*k,.8*k,.95*k],.15,0+ro,m==4?3:4);put('box',[X,y+1.9*k,z],[.09*k,3.4*k,.09*k],.15,ro,14);for(let j=0;j<7;j++){const u=(j+.5)/7;put('box',[X+(.62*(1-u))*k,y+(.55+u*2.8)*k,z],[1.25*(1-u)*k,.42*k,.05],.15,ro,m);put('box',[X-(.42*(1-u))*k,y+(.55+u*2.3)*k,z],[.8*(1-u)*k,.35*k,.05],.15,ro,4)}});
    if(this.cn=='wehlen'&&b>.55&&kind!='none')[[-12.6,16.8,3],[-11.4,17.2,5],[-14.9,16.4,4],[-8.8,13.4,3],[-9.6,12.2,21],[-9.2,18.6,5],[-8,18.9,3],[-3.6,17.8,4],[-17.4,11.8,5],[-10.6,9.8,3]].forEach(([x,z,m],i)=>human(x+Math.sin(t*TAU+i*2)*.3,z,m,0,i*1.3+Math.sin(t*TAU+i)*.5,i%4==1?.8:1.08));
    if(this.cn=='football'&&b>.55)spiel(put,t,kind);
    // Familie am Tisch, davor der Roboter, aus dessen Sicht das Bild entsteht
    if(this.cn=='robot'){[[.6,-.4,3,2.55],[3.4,-.7,5,2.7],[6,-.6,4,2.6],[8.6,-.1,3,2.4],[2.4,6.3,4,1.8],[6.4,6.4,3,1.7]].forEach(([x,z,m,h],i)=>human(x,z,m,.3+(i>3?Math.max(0,Math.sin(t*TAU*6+i*1.4))*.55:0),(i<4?0:Math.PI)+Math.sin(t*TAU*2+i*1.7)*.35,h));const y=2.5,w=t*TAU;put('amr',[9.6,.3,11.2],[1.05,1.05,1.05],y,4);put('cyl',[9.6,2.1,11.2],[.8,.5,.8],0,5);put('cyl',[9.6,2.14,11.2],[.84,.14,.84],0,16,0,0,.2);put('box',[9.6,2.75,11.2],[.9,.8,.9],y,3);put('box',[9.6,2.75,11.2],[.2,.83,.93],y,4);put('box',[9.6,2.75,11.2],[.93,.83,.2],y,4);
      // Spielzeugeisenbahn um den Baum
      for(let i=0;i<4;i++){const a=w*3-i*.52,X=-9+Math.cos(a)*4.1,Z=-3.4+Math.sin(a)*4.1;put('box',[X,.95,Z],[1.5,.7,.9],-a-Math.PI/2,[3,21,11,4][i],0,0,.2);if(!i){put('cyl',[X,1.6,Z],[.4,.7,.4],0,5);put('ball',[X,2.3,Z],[.5,.4,.5],0,2)}for(const e of[-.35,.35])put('box',[X,.55,Z],[1.2,.35,1.02],-a-Math.PI/2,5)}
      // Flammen
      for(let i=0;i<11;i++){const f=.75+.35*Math.sin(t*TAU*(9+i%4)+i*2.1);put('ball',[2.5+i*.34,1.35+f*.55,-8.35+(i%2)*.16],[.62,(1.2+(i%3)*.55)*f,.3],0,i%3?9:16,0,0,(1+.8)/4)}}
    // Feuerwerk: Rakete steigt, Kugel öffnet sich, Funken sinken
    if(this.cn=='newyear'&&b>.8)[[-11,27,-5,0,1],[9,30,-7,.17,2],[0,33,-9,.34,0],[-15,22,-2,.5,2],[15,24,-3,.63,1],[4,25,-4,.8,3]].forEach(([x,y,z,o,col],i)=>{for(const m of[0,1]){const p=(t*3+o+m*.5)%1,X=m?-x*.7:x,Y=y+(m?2:0);if(p<.2){const k=p/.2;for(let j=0;j<5;j++)put('ball',[X,6+(Y-6)*(1-(1-k)**2)-j*.7,z],[.3,.5,.3].map(q=>q*(1-j*.16)),0,16,0,0,(1+.8)/4)}
      else if(p<.92){const k=(p-.2)/.72,e=1-Math.pow(1-k,3),R=(6.2+i%3)*e,f=clamp(1.25-k*1.3),c=(col+m)%4;for(let j=0;j<74;j++){const h=1-2*(j+.5)/74,a=j*2.39996,q=Math.sqrt(1-h*h);for(const l of[1,.8]){const s=(l==1?.56:.3)*(1-k*.5);put('ball',[X+Math.cos(a)*q*R*l,Y+h*R*l-k*k*3.4,z+Math.sin(a)*q*R*l],[s,s,s],0,16,0,0,(c+Math.min(.96,f*(.5+.46*((j*.618)%1))))/4)}}}}});
    return A}
  targets(w,h,ns=4){if(this.tw==w&&this.th==h&&this.tn==ns)return;const g=this.g;this.tw=w;this.th=h;this.tn=ns;for(const x of this.trash||[])x();this.trash=[];const tex=(w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);this.trash.push(()=>g.deleteTexture(t));return t};
    const fb=(...ts)=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);ts.forEach((t,i)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,t,0));this.trash.push(()=>g.deleteFramebuffer(f));return f},rb=(fmt,w,h,s)=>{const r=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,r);s?g.renderbufferStorageMultisample(g.RENDERBUFFER,s,fmt,w,h):g.renderbufferStorage(g.RENDERBUFFER,fmt,w,h);this.trash.push(()=>g.deleteRenderbuffer(r));return r};
    const ms=g.createFramebuffer();this.trash.push(()=>g.deleteFramebuffer(ms));const s=Math.min(ns,g.getParameter(g.MAX_SAMPLES)),r=[rb(g.RGBA8,w,h,s),rb(g.RGBA8,w,h,s),rb(g.DEPTH_COMPONENT24,w,h,s)];g.bindFramebuffer(g.FRAMEBUFFER,ms);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,r[0]);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.RENDERBUFFER,r[1]);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,r[2]);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
    const col=tex(w,h),emi=tex(w,h),hw=w>>1,hh=h>>1,rc=tex(hw,hh),re=tex(hw,hh),rd=rb(g.DEPTH_COMPONENT24,hw,hh),rf=fb(rc,re);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rd);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
    const B=(q)=>{const W=w/q|0,H=h/q|0,a=tex(W,H),b=tex(W,H);return{W,H,a,b,fa:fb(a),fb:fb(b)}};const df=tex(w,h);this.T={df,fd:fb(df),ms,col,emi,fc:fb(col),fe:fb(emi),rc,rf,hw,hh,b1:B(4),b2:B(10),bg:tex(w,h)}}
  // Ist die Grafikkarte mit dem letzten Bild fertig? Sonst stauen sich Bilder, bis die Seite hängt
  ready(){const g=this.g,f=this.fence;if(!f)return true;if(g.getSyncParameter(f,g.SYNC_STATUS)!=g.SIGNALED&&!g.isContextLost()&&performance.now()-this.fenceT<3000)return false;g.deleteSync(f);this.fence=null;return true}
  render(o){const{g,cv}=this,{w,h,th}=o;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}const eco=o.eco||0,old=this.T;this.targets(w,h,eco>1?2:4);const T=this.T;
    // Vorschau (eco): Schatten und Spiegelung im Wechsel erneuern statt in jedem Bild. Export (eco 0) zeichnet immer alles.
    const n=this.tick=(this.tick||0)+1,neu=!eco||T!=old||this.shKey!=o.kind+this.cn+o.mode,moves=o.b<1&&o.mode!=10,doSky=neu||n%16==1,doSun=neu||moves||n%2==1&&!doSky,doRe=neu||n%2==0;this.shKey=eco?o.kind+this.cn+o.mode:'';
    if(!th.folL){const L=q=>rgb(q).map(x=>Math.pow(x,2.2));th.folL=L(th.fol||'#3E6E4C');th.furL=L(th.fur||'#B98A5C')}
    const act=o.act||this.actors(o.kind,o.t,o.mode>7?Math.max(o.b,.79):o.b),dyn=Object.entries(act).map(([k,d])=>{const q=this.dyn||={};if(!q[k])q[k]=this.set(k,d);else{g.bindBuffer(g.ARRAY_BUFFER,q[k].ib);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.DYNAMIC_DRAW);q[k].c=d.length/FL}return q[k]}),list=[...this.stat,...this.decor(th.tree||'fir'),...dyn];
    const sun=nrm([Math.sin(o.sun),o.sunH,Math.cos(o.sun)]),LP=this.LP=!doSun&&this.LP?this.LP:mul(ortho(33,10,190),look(sun.map(x=>x*95),[0,8,0])),TP=mul(ortho(27,10,120),look([.4,90,.6],[0,0,0]));
    const e=o.el,D=143/(o.zoom||1),eye=o.cam?o.cam.eye:[Math.sin(o.az)*Math.cos(e)*D,o.cy+Math.sin(e)*D,Math.cos(o.az)*Math.cos(e)*D],VP=o.cam?mul(persp(o.cam.fov*Math.PI/180,w/h,3,320),look(eye,o.cam.tgt)):mul(persp(20*Math.PI/180,w/h,60,300),look(eye,[0,o.cy,0]));this.VP=VP;
    g.enable(g.DEPTH_TEST);const pass=(p,vp,mir)=>{g.useProgram(p.p);g.uniformMatrix4fv(p.u('uVP'),false,vp);g.uniform1f(p.u('uB'),o.b);g.uniform1f(p.u('uSeed'),o.seed);g.uniform1i(p.u('uMode'),o.mode);g.uniform1f(p.u('uMir'),mir);g.uniform1i(p.u('uTap'),!eco?12:mir?4:eco>1?6:12);return p},all=()=>list.forEach(s=>{if(s.c){g.bindVertexArray(s.v);g.drawArraysInstanced(g.TRIANGLES,0,s.n,s.c)}});
    for(let i=0;i<4;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,null)}
    for(const[m,vp,on]of[[this.sun,LP,doSun],[this.skyT,TP,doSky]]){if(!on)continue;g.bindFramebuffer(g.FRAMEBUFFER,m.f);g.viewport(0,0,m.n,m.n);g.clear(g.DEPTH_BUFFER_BIT);pass(this.depth,vp,0);all()}
    const tx=(p,k,i,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(p.u(k),i)};
    const main=(f,W,H,mir)=>{g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);const p=pass(this.main,VP,mir);g.uniformMatrix4fv(p.u('uLP'),false,LP);g.uniformMatrix4fv(p.u('uTP'),false,TP);g.uniform3fv(p.u('uSun'),sun);g.uniform3fv(p.u('uEye'),eye);g.uniform2f(p.u('uRes'),W,H);g.uniform3fv(p.u('uAcc'),rgb(th.acc));g.uniform3fv(p.u('uSt0'),this.st[0]);g.uniform3fv(p.u('uSt1'),this.st[1]);g.uniform3fv(p.u('uRoof'),this.roof);g.uniform1f(p.u('uGate'),this.cn=='trier'?1:0);g.uniform3fv(p.u('uScC'),rgb(th.scan||th.acc));g.uniform3fv(p.u('uScan'),o.scan||[-3.4,1,19]);g.uniform1i(p.u('uRn'),o.rb?o.rb.length/4:0);if(o.rb)g.uniform4fv(p.u('uRb'),o.rb);g.uniform2fv(p.u('uTr'),CITY[this.cn].tr||[0,11.9]);g.uniform1f(p.u('uIce'),CITY[this.cn].deco=='summer'?2:this.cn=='football'?3:this.cn=='wehlen'?4:this.cn=='wonder'?1:this.cn=='robot'?-1:0);g.uniform3fv(p.u('uFur'),th.furL);g.uniform3fv(p.u('uFol'),th.folL);g.uniform1f(p.u('uLit'),o.lit);g.uniform1f(p.u('uTime'),o.t);tx(p,'uSh',0,this.sun.t);tx(p,'uSk',1,this.skyT.t);tx(p,'uRe',2,mir?null:T.rc);all()};
    if(doRe){main(T.rf,T.hw,T.hh,1);g.invalidateFramebuffer(g.FRAMEBUFFER,[g.DEPTH_ATTACHMENT])}main(T.ms,w,h,0);
    g.bindFramebuffer(g.READ_FRAMEBUFFER,T.ms);for(const[a,f]of[[g.COLOR_ATTACHMENT0,T.fc],[g.COLOR_ATTACHMENT1,T.fe]]){g.readBuffer(a);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,f);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST)}g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1,g.DEPTH_ATTACHMENT]); // spart Handy-Grafikchips das Zurückschreiben
    g.disable(g.DEPTH_TEST);g.bindVertexArray(this.qv);let src=T.emi;for(const[b,r]of[[T.b1,1.25],[T.b2,1.7]]){const p=this.blur;g.useProgram(p.p);g.viewport(0,0,b.W,b.H);g.bindFramebuffer(g.FRAMEBUFFER,b.fa);tx(p,'t',0,src);g.uniform2f(p.u('d'),r/b.W,0);g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,b.fb);tx(p,'t',0,b.a);g.uniform2f(p.u('d'),0,r/b.H);g.drawArrays(g.TRIANGLES,0,3);src=b.b}
    if(o.dof){const p=this.dofp;g.useProgram(p.p);g.bindFramebuffer(g.FRAMEBUFFER,T.fd);g.viewport(0,0,w,h);tx(p,'c',0,T.col);tx(p,'e',1,T.emi);g.uniform1f(p.u('f'),o.dof.f);g.uniform1f(p.u('k'),o.dof.k);const R=o.dof.r||.02;g.uniform2f(p.u('r'),R,R*w/h);g.drawArrays(g.TRIANGLES,0,3)}
    if(this.bgKey!=o.bgKey||this.bgT!=T){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,T.bg);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,o.bg());this.bgKey=o.bgKey;this.bgT=T}
    const p=this.comp;g.useProgram(p.p);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);tx(p,'c',0,o.dof?T.df:T.col);tx(p,'b1',1,T.b1.b);tx(p,'b2',2,T.b2.b);tx(p,'bg',3,T.bg);g.drawArrays(g.TRIANGLES,0,3);if(eco){if(this.fence)g.deleteSync(this.fence);this.fence=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);this.fenceT=performance.now();g.flush()}return cv}
}

/* ---------- GIF-Encoder: feste Palette, nur geänderte Pixel, LZW ---------- */
class Gif{
  constructor(w,h,samples){this.w=w;this.h=h;this.out=[];this.prev=null;
    const cnt=new Map();for(const d of samples){const u=new Uint32Array(d.buffer);for(let i=0;i<u.length;i++){const c=u[i]&0xffffff;cnt.set(c,(cnt.get(c)||0)+1)}}
    const all=[...cnt].sort((a,b)=>b[1]-a[1]),pal=all.slice(0,48).map(a=>a[0]);let bx=[all.slice(48).map(([c,n])=>[c&255,c>>8&255,c>>16,n])].filter(b=>b.length);
    while(bx.length&&bx.length+pal.length<255){let bi=-1,bs=0,ch=0;bx.forEach((b,i)=>{if(b.length<2)return;for(let k=0;k<3;k++){let lo=255,hi=0;for(const p of b){if(p[k]<lo)lo=p[k];if(p[k]>hi)hi=p[k]}const s=(hi-lo)*Math.sqrt(b.length);if(s>bs){bs=s;bi=i;ch=k}}});if(bi<0)break;const b=bx[bi].sort((a,c)=>a[ch]-c[ch]),m=b.length>>1;bx.splice(bi,1,b.slice(0,m),b.slice(m))}
    for(const b of bx){let n=0,s=[0,0,0];for(const p of b){n+=p[3];for(let k=0;k<3;k++)s[k]+=p[k]*p[3]}pal.push(Math.round(s[0]/n)|Math.round(s[1]/n)<<8|Math.round(s[2]/n)<<16)}
    this.pal=pal;this.lut=new Int16Array(1<<18).fill(-1);this.near=pal.map((a,i)=>pal.map((b,j)=>[j,((a&255)-(b&255))**2*.6+((a>>8&255)-(b>>8&255))**2+((a>>16)-(b>>16))**2*.4]).filter(q=>q[0]!=i&&q[1]<Gif.LOSS).sort((x,y)=>x[1]-y[1]).slice(0,10).map(q=>q[0]));const o=this.out,s=v=>o.push(v&255,v>>8);
    o.push(...[...'GIF89a'].map(c=>c.charCodeAt(0)));s(w);s(h);o.push(0xf7,0,0);for(let i=0;i<256;i++){const c=pal[i]||0;o.push(c&255,c>>8&255,c>>16&255)}
    o.push(0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);this.parts=[new Uint8Array(o)]}
  // Farbe (6 Bit je Kanal) -> nächster Paletteneintrag
  idx(k){let i=this.lut[k];if(i<0){let bd=1e9;const r=(k&63)*4+2,g=(k>>6&63)*4+2,b=(k>>12)*4+2;this.pal.forEach((p,q)=>{const d=((p&255)-r)**2*.6+((p>>8&255)-g)**2+((p>>16)-b)**2*.45;if(d<bd){bd=d;i=q}});this.lut[k]=i}return i}
  add(data,cs){const{w,h}=this,u=new Uint32Array(data.buffer),q=new Uint8Array(w*h);const D=Gif.D;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const c=u[i],d=D[(y&7)<<3|x&7],r=Math.min(255,(c&255)+d),g=Math.min(255,(c>>8&255)+d),b=Math.min(255,(c>>16&255)+d);q[i]=this.idx((r<0?0:r)>>2|((g<0?0:g)>>2)<<6|((b<0?0:b)>>2)<<12)}
    let x0=0,y0=0,x1=w-1,y1=h-1;const p=this.prev;if(p){const P=this.pal,T=this.tol||14;for(let i=0;i<q.length;i++)if(p[i]!==q[i]){const a=P[p[i]],c=u[i];if(Math.abs((a&255)-(c&255))+Math.abs((a>>8&255)-(c>>8&255))*1.3+Math.abs((a>>16&255)-(c>>16&255))*.7<T)q[i]=p[i]}}if(p){x0=w;y0=h;x1=y1=-1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(p[i]!==q[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}if(x1<0)x0=y0=x1=y1=0}
    const W=x1-x0+1,H=y1-y0+1,px=new Uint8Array(W*H);for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const i=(y+y0)*w+x+x0;px[k]=p&&p[i]===q[i]?255:q[i]}this.prev=q;
    const s=v=>[v&255,v>>8];this.parts.push(new Uint8Array([0x21,0xf9,4,p?5:4,...s(cs),255,0,0x2c,...s(x0),...s(y0),...s(W),...s(H),0,8]),this.lzw(px),new Uint8Array([0]))}
  lzw(px){const out=[];let buf=0,bits=0,size=9,next=258,blk=[];const T=new Int32Array(1<<20).fill(-1);let used=[];
    const emit=c=>{buf|=c<<bits;bits+=size;while(bits>=8){blk.push(buf&255);buf>>>=8;bits-=8;if(blk.length==255){out.push(255,...blk);blk=[]}}};
    emit(256);let cur=px[0];for(let i=1;i<px.length;i++){const k=px[i],key=cur<<8|k;let v=T[key];if(v<0&&k<255){const c=this.near[k];for(let z=0;z<c.length;z++){v=T[cur<<8|c[z]];if(v>=0)break}}if(v>=0){cur=v;continue}emit(cur);if(next<4096){T[key]=next;used.push(key);if(next==1<<size&&size<12)size++;next++}else{emit(256);for(const q of used)T[q]=-1;used=[];next=258;size=9}cur=k}
    emit(cur);emit(257);if(bits)blk.push(buf&255);if(blk.length)out.push(blk.length,...blk);return new Uint8Array(out)}
  done(){return new Blob([...this.parts,new Uint8Array([0x3b])],{type:'image/gif'})}
}

Gif.D=(()=>{const f=n=>n==1?[[0]]:(m=>{const h=n/2;return[...Array(n)].map((_,y)=>[...Array(n)].map((_,x)=>4*m[y%h][x%h]+[[0,2],[3,1]][y<h?0:1][x<h?0:1]))})(f(n/2));return f(8).flat().map(v=>Math.round((v+.5)/64*6-3))})();

Gif.LOSS=150;
