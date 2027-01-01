/* Čtení čísel přímo v zařízení. Obraz neopouští telefon.
   Modely: PaddleOCR PP-OCRv3 (Apache 2.0), zmenšené jen na číslice a písmena bez diakritiky. Běh: ONNX Runtime Web (MIT). */
importScripts('ort.js');
ort.env.wasm.numThreads=1;ort.env.wasm.simd=true;ort.env.wasm.proxy=false;ort.env.logLevel='error';
const ZN="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:/-,()+ ";
let D,R;const start=(async()=>{const o={executionProviders:['wasm'],graphOptimizationLevel:'all'};D=await ort.InferenceSession.create('cislo-najdi.onnx',o);R=await ort.InferenceSession.create('cislo-precti.onnx',o)})();
const cv=(w,h)=>{const c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return[c,g]};
/* nejmenší otočený obdélník kolem oblasti */
function obal(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const k=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),f=Q=>{const S=[];for(const p of Q){while(S.length>1&&k(S[S.length-2],S[S.length-1],p)<=0)S.pop();S.push(p)}S.pop();return S};const H=[...f(P),...f(P.slice().reverse())];let b=null;
  for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1e-6)continue;const u=(q[0]-p[0])/l,v=(q[1]-p[1])/l;let a=1e9,A=-1e9,c=1e9,C=-1e9;for(const r of H){const x=r[0]*u+r[1]*v,y=-r[0]*v+r[1]*u;if(x<a)a=x;if(x>A)A=x;if(y<c)c=y;if(y>C)C=y}const s=(A-a)*(C-c);if(!b||s<b.s){const x=(a+A)/2,y=(c+C)/2;b={s,x:x*u-y*v,y:x*v+y*u,w:A-a,h:C-c,t:Math.atan2(v,u)}}}return b}
async function najdi(im,L){const k=L/Math.max(im.width,im.height),W=Math.max(32,Math.round(im.width*k/32)*32),H=Math.max(32,Math.round(im.height*k/32)*32),[,g]=cv(W,H);g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,N=W*H,X=new Float32Array(N*3);for(let i=0;i<N;i++){X[i]=(d[i*4+2]/255-.485)/.229;X[N+i]=(d[i*4+1]/255-.456)/.224;X[2*N+i]=(d[i*4]/255-.406)/.225}
  const o=await D.run({[D.inputNames[0]]:new ort.Tensor('float32',X,[1,3,H,W])}),p=o[D.outputNames[0]].data,M=new Uint8Array(N),S=new Int32Array(N),B=[];
  for(let s=0;s<N;s++){if(M[s]||p[s]<=.3)continue;let n=0,m=0,z=0;S[n++]=s;M[s]=1;const E=[];while(m<n){const q=S[m++],x=q%W,y=(q-x)/W;z+=p[q];let kr=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H){kr=1;continue}const r=v*W+u;if(p[r]<=.3){kr=1;continue}if(!M[r]){M[r]=1;S[n++]=r}}if(kr)E.push([x,y])}
    if(n<24||z/n<.5)continue;const b=obal(E);if(!b)continue;b.w++;b.h++;if(b.w<b.h){[b.w,b.h]=[b.h,b.w];b.t+=Math.PI/2}const e=b.w*b.h*1.6/(2*(b.w+b.h));b.w+=2*e;b.h+=2*e;if(b.t>Math.PI/2)b.t-=Math.PI;if(b.t<=-Math.PI/2)b.t+=Math.PI;if(b.w/b.h<1.6||b.h<8)continue;const a=im.width/W,c=im.height/H;B.push({x:b.x*a,y:b.y*c,w:b.w*a,h:b.h*c,t:b.t,n})}
  return B.sort((a,b)=>b.w*b.h-a.w*a.h)}
async function precti(im,b,ot){const h=48,w=Math.max(48,Math.min(560,Math.round(h*b.w/b.h))),PW=Math.max(w,160),[,g]=cv(w,h);g.translate(w/2,h/2);g.scale(w/b.w,h/b.h);g.rotate(-(b.t+(ot?Math.PI:0)));g.translate(-b.x,-b.y);g.drawImage(im,0,0);
  const d=g.getImageData(0,0,w,h).data,N=PW*h,X=new Float32Array(N*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=y*PW+x;X[j]=d[i+2]/127.5-1;X[N+j]=d[i+1]/127.5-1;X[2*N+j]=d[i]/127.5-1}
  const o=await R.run({[R.inputNames[0]]:new ort.Tensor('float32',X,[1,3,h,PW])}),q=o[R.outputNames[0]],[,T,C]=q.dims,p=q.data;let t='',c=[],l=0;for(let i=0;i<T;i++){let m=0,v=0;for(let j=0;j<C;j++){const z=p[i*C+j];if(z>v){v=z;m=j}}if(m&&m!==l){t+=ZN[m-1];c.push(v)}l=m}
  return{t,c,s:c.length?c.reduce((a,b)=>a+b,0)/c.length:0}}
onmessage=async({data:{id,im,L,ping}})=>{try{await start;if(ping)return postMessage({id,ok:1});const t0=performance.now(),B=(await najdi(im,L||640)).slice(0,9),t1=performance.now(),O=[];
  /* otočení zjistí první jasný nápis, ostatní stejně natočené se pak čtou jen jednou */
  let ot=-1,ut=0;const dej=(b,r,o)=>{if(r.s>.45&&/\d/.test(r.t)&&(r.t.replace(/[^0-9]/g,'').length>1))O.push({...r,x:b.x/im.width,y:b.y/im.height,w:b.w/im.width,h:b.h/im.height,a:b.t+(o?Math.PI:0),p:im.width/im.height})};
  B.sort((a,b)=>{const z=q=>{const r=q.w/q.h;return r>3.5&&r<17?1:0};return z(b)-z(a)||b.w*b.h-a.w*a.h});
  for(const b of B){const st=ot>=0&&Math.abs(b.t-ut)<.5,o1=st?ot:0,a=await precti(im,b,o1);if(a.s>(st?.62:.97)&&a.t.length>(st?1:4)){dej(b,a,o1);if(ot<0){ot=o1;ut=b.t}continue}
    const z=await precti(im,b,1-o1),L=[[a,o1],[z,1-o1]].sort((q,w)=>w[0].s-q[0].s);if(L[0][0].s-L[1][0].s>.18&&L[0][0].s>.8&&L[0][0].t.length>3){if(ot<0){ot=L[0][1];ut=b.t}dej(b,...L[0])}else for(const q of L)dej(b,...q)}
  im.close?.();postMessage({id,O,n:B.length,td:Math.round(t1-t0),tr:Math.round(performance.now()-t1)})}catch(x){postMessage({id,chyba:String(x&&x.message||x)})}};
