/* Potong gambar: buang latar, kemas tepi sendiri, garis kotak, berus padam/pulih, cerahkan.
   P = {src: kanvas asal, mentah: {pintar, warna}, topeng: kanvas, set: {cara, kemas, kuat, cerah, putih}} */
window.Potong=(()=>{
  const PI=Math.PI,cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},X=c=>c.getContext('2d',{willReadFrequently:true});
  const salin=(s,k=1)=>{const c=cv(s.width*k,s.height*k);X(c).drawImage(s,0,0,c.width,c.height);return c};
  const solid=s=>{const c=cv(s.width,s.height),x=X(c);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return c};
  const ASAL={cara:'pintar',kemas:50,kuat:35,cerah:50,putih:false};
  const tunggu=()=>new Promise(r=>setTimeout(r,20));

  // ---- cari latar ikut warna tepi gambar
  function warna(src,kuat){
    const k=Math.min(1,800/Math.max(src.width,src.height)),c=salin(src,k),w=c.width,h=c.height,x=X(c),D=x.getImageData(0,0,w,h),p=D.data,N=w*h,K=[],T=(12+kuat*1.5)**2,J=(8+kuat*.45)**2*4,t=[];
    for(let i=0;i<w;i++)t.push(i,(h-1)*w+i);for(let j=0;j<h;j++)t.push(j*w,j*w+w-1);
    const jr=(i,q,r,s)=>{const a=p[i*4]-q,b=p[i*4+1]-r,d=p[i*4+2]-s;return a*a*.8+b*b*1.4+d*d*.8};
    for(const i of t){if(p[i*4+3]<20)continue;const a=K.find(k=>jr(i,k[0],k[1],k[2])<1600);if(a){a[3]++;for(let q=0;q<3;q++)a[q]+=(p[i*4+q]-a[q])/a[3]}else if(K.length<24)K.push([p[i*4],p[i*4+1],p[i*4+2],1])}
    const G=K.filter(k=>k[3]>t.length*.03),B=new Uint8Array(N),Q=new Int32Array(N),lt=i=>p[i*4+3]<20||G.some(k=>jr(i,k[0],k[1],k[2])<T);let a=0,b=0;
    for(const i of t)if(!B[i]&&lt(i)){B[i]=1;Q[b++]=i}
    while(a<b){const i=Q[a++],u=i%w;for(const n of[u?i-1:-1,u<w-1?i+1:-1,i-w,i+w]){if(n<0||n>=N||B[n])continue;if(lt(n)&&(p[n*4+3]<20||jr(n,p[i*4],p[i*4+1],p[i*4+2])<J)){B[n]=1;Q[b++]=n}}}
    for(let i=0;i<N;i++){p[i*4]=p[i*4+1]=p[i*4+2]=255;p[i*4+3]=B[i]?0:255}x.putImageData(D,0,0);
    const o=cv(src.width,src.height);X(o).drawImage(c,0,0,o.width,o.height);return o;
  }

  // ---- bentuk: topeng -> bintik bersih -> garisan luar
  function bin(mask,t){
    const k=Math.min(1,700/Math.max(mask.width,mask.height)),c=salin(mask,k),w=c.width,h=c.height,N=w*h,d=X(c).getImageData(0,0,w,h).data,A=new Uint8Array(N);for(let i=0;i<N;i++)A[i]=d[i*4+3]>127?1:0;
    const L=new Int32Array(N),Q=new Int32Array(N),C=[null];
    for(let s=0;s<N;s++){if(L[s])continue;const v=A[s],id=C.length;let a=0,b=0,tepi=false;L[s]=id;Q[b++]=s;while(a<b){const i=Q[a++],u=i%w;if(!u||u===w-1||i<w||i>=N-w)tepi=true;for(const n of[u?i-1:-1,u<w-1?i+1:-1,i-w,i+w])if(n>=0&&n<N&&!L[n]&&A[n]===v){L[n]=id;Q[b++]=n}}C.push({v,n:b,tepi})}
    const mx=Math.max(1,...C.slice(1).filter(c=>c.v).map(c=>c.n));for(let i=0;i<N;i++){const c=C[L[i]];if(c.v&&c.n<mx*.08)A[i]=0;else if(!c.v&&!c.tepi&&c.n<mx*.012)A[i]=1}
    const r=Math.round(Math.max(w,h)*.005*t/50);
    if(r>0){let F=Float32Array.from(A),G=new Float32Array(N);for(let z=0;z<2;z++){for(let j=0;j<h;j++){let s=0;for(let i=-r;i<w;i++){if(i+r<w)s+=F[j*w+i+r];if(i-r-1>=0)s-=F[j*w+i-r-1];if(i>=0)G[j*w+i]=s/(2*r+1)}}for(let i=0;i<w;i++){let s=0;for(let j=-r;j<h;j++){if(j+r<h)s+=G[(j+r)*w+i];if(j-r-1>=0)s-=G[(j-r-1)*w+i];if(j>=0)F[j*w+i]=s/(2*r+1)}}}
      // bahagian yang kena tepi gambar jangan dimakan
      for(let i=0;i<N;i++){const u=i%w,v=(i/w)|0;if(u>=r*2&&v>=r*2&&u<w-r*2&&v<h-r*2)A[i]=F[i]>.5?1:0}}
    return{A,w,h,k};
  }
  function surih({A,w,h}){
    const W=w+1,n1=new Int32Array(W*(h+1)).fill(-1),n2=new Int32Array(W*(h+1)).fill(-1),pas=(a,b)=>{if(n1[a]<0)n1[a]=b;else n2[a]=b},at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&A[y*w+x];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!A[y*w+x])continue;const a=y*W+x;if(!at(x,y-1))pas(a,a+1);if(!at(x+1,y))pas(a+1,a+1+W);if(!at(x,y+1))pas(a+W+1,a+W);if(!at(x-1,y))pas(a+W,a)}
    const O=[];for(let s=0;s<n1.length;s++)while(n1[s]>=0){const P=[];let i=s;do{P.push([i%W,(i/W)|0]);const n=n1[i];n1[i]=n2[i];n2[i]=-1;i=n}while(i>=0&&i!==s);if(P.length>24)O.push(P)}
    return O.sort((a,b)=>b.length-a.length);
  }
  const purata=(P,R,tetap)=>{const n=P.length;if(n<R*2+2)return P;let a=0,b=0;for(let i=-R;i<=R;i++){const q=P[(i+n)%n];a+=q[0];b+=q[1]}return P.map((p,i)=>{const o=tetap&&tetap[i]?p:[a/(2*R+1),b/(2*R+1)],u=P[(i+R+1)%n],v=P[(i-R+n)%n];a+=u[0]-v[0];b+=u[1]-v[1];return o})};
  const jauh=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1;return((p[0]-a[0])*v-(p[1]-a[1])*u)/l};
  function sudut(P,E){ // titik penting pada garisan luar
    const n=P.length;let cx=0,cy=0;for(const p of P){cx+=p[0]/n;cy+=p[1]/n}const far=(x,y)=>{let m=-1,k=0;P.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d>m){m=d;k=i}});return k};
    const i0=far(cx,cy),i1=far(...P[i0]),S=new Set([i0,i1]),q=[[i0,i1<i0?i1+n:i1],[i1,i0<i1?i0+n:i0]];
    while(q.length){const[a,b]=q.pop();let m=0,k=-1;for(let i=a+1;i<b;i++){const d=Math.abs(jauh(P[i%n],P[a%n],P[b%n]));if(d>m){m=d;k=i}}if(m>E&&k>=0){S.add(k%n);q.push([a,k],[k,b])}}
    return[...S].sort((a,b)=>a-b);
  }
  const besarnya=P=>{let a=1e9,b=1e9,c=0,d=0;for(const[x,y]of P){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return Math.max(c-a,d-b)};
  function lurus(P,t){ // sisi yang asalnya lurus diluruskan, lengkung dilicinkan
    P=purata(P,2).filter((_,i)=>i%2===0);const n=P.length,z=besarnya(P),E=z*.017*t/50,S=sudut(P,Math.max(.8,E)),F=new Uint8Array(n);
    for(let s=0;s<S.length;s++){const a=S[s],b=S[(s+1)%S.length]+(s===S.length-1?n:0),A=P[a%n],B=P[b%n],l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<z*.12)continue;
      let sum=0,mx=0;for(let i=a+1;i<b;i++){const d=jauh(P[i%n],A,B);sum+=d;mx=Math.max(mx,Math.abs(d))}if(mx>E*.35&&Math.abs(sum/(b-a))>mx*.56)continue; // lengkung sebenar
      for(let i=a+1;i<b;i++){const f=(i-a)/(b-a);P[i%n]=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f];F[i%n]=1}}
    const R=Math.max(1,Math.round(z*.007*t/50));P=purata(P,R,F);return purata(P,R,F);
  }
  const lukisP=(c,L,k)=>{const x=X(c);x.fillStyle='#fff';x.beginPath();for(const P of L){P.forEach((p,i)=>i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k));x.closePath()}x.fill('evenodd');return c};
  function kemas(mask,t){if(!(t>0))return salin(mask);const b=bin(mask,t),L=surih(b).map(P=>lurus(P,t));return L.length?lukisP(cv(mask.width,mask.height),L,1/b.k):salin(mask)}
  function bentuk(mask){const b=bin(mask,40),L=surih(b);if(!L.length)return null;const P=purata(L[0],2);let e=besarnya(P)*.014,S;do{S=sudut(P,e);e*=1.25}while(S.length>22);return S.map(i=>[P[i][0]/b.k,P[i][1]/b.k])}
  const luas=m=>{const c=salin(m,Math.min(1,120/Math.max(m.width,m.height))),d=X(c).getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>127)n++;return n/(d.length/4)};

  // ---- hasil akhir
  function hasil(P,had){
    const k=had?Math.min(1,had/Math.max(P.src.width,P.src.height)):1,s=salin(P.src,k),w=s.width,h=s.height,z=Math.max(w,h),M=salin(P.topeng,k),x=X(M);
    const putar=(q,c,r,n)=>{for(let i=0;i<n;i++)q.drawImage(c,Math.cos(i*2*PI/n)*r,Math.sin(i*2*PI/n)*r)};
    x.globalCompositeOperation='destination-in';x.drawImage(s,0,0);const penuh=P.set.cara==='asal';
    if(!penuh){const c=salin(M);putar(x,c,Math.max(.8,z*.0011),8)}
    let o=salin(M),y=X(o);
    if(penuh){y.globalCompositeOperation='source-in';y.drawImage(s,0,0)}
    else{ // tepi ambil warna dari dalam supaya tiada sisa warna latar
      const rim=Math.max(1.5,z*.0032),E=salin(M),e=X(E),c=salin(M);e.globalCompositeOperation='destination-in';putar(e,c,rim,8);if(P.yakin){const Y=salin(P.yakin,k);putar(e,Y,rim*1.3,8)}e.globalCompositeOperation='source-in';e.drawImage(s,0,0);
      y.globalCompositeOperation='source-in';y.drawImage(s,0,0);y.globalCompositeOperation='source-over';if(P.yakin)for(const f of[.03,.022,.016,.011])putar(y,E,z*f,16);putar(y,E,rim*2.1,12);putar(y,E,rim*1.1,12);y.drawImage(E,0,0);y.globalCompositeOperation='destination-in';y.drawImage(M,0,0)}
    const D=y.getImageData(0,0,w,h),p=D.data;let x0=w,y0=h,x1=-1,y1=-1;const H=new Uint32Array(256);let n=0;
    for(let i=0,j=0;i<p.length;i+=4,j++){if(p[i+3]>24){const u=j%w,v=(j/w)|0;if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v;if(p[i+3]>200){H[(p[i]*.3+p[i+1]*.59+p[i+2]*.11)|0]++;n++}}}
    if(x1<0)return null;const c=P.set.cerah/100;
    if(c>0&&n){const pr=q=>{let a=0;for(let i=0;i<256;i++){a+=H[i];if(a>=n*q)return i}return 255},lo=pr(.02)*c*.7,hi=255-(255-Math.max(120,pr(.985)))*c*.95,md=Math.min(.9,Math.max(.05,(pr(.5)-lo)/(hi-lo))),g=Math.max(.58,Math.min(1.05,Math.log(md*(1-c)+Math.max(md,.5)*c)/Math.log(md))),T=new Uint8ClampedArray(256),sa=1+.16*c;
      for(let i=0;i<256;i++)T[i]=255*Math.pow(Math.min(1,Math.max(0,(i-lo)/(hi-lo))),g);
      for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=T[p[i]],q=T[p[i+1]],b=T[p[i+2]],l=r*.3+q*.59+b*.11;p[i]=l+(r-l)*sa;p[i+1]=l+(q-l)*sa;p[i+2]=l+(b-l)*sa}y.putImageData(D,0,0)}
    const pd=P.set.putih?Math.round(z*.02)+1:0,O=cv(x1-x0+1+pd*2,y1-y0+1+pd*2),q=X(O);
    if(pd){const S=cv(O.width,O.height),a=X(S);a.drawImage(o,pd-x0,pd-y0);const T=cv(O.width,O.height),b=X(T);putar(b,S,pd-1,32);putar(b,S,pd*.5,16);b.globalCompositeOperation='source-in';b.fillStyle='#fff';b.fillRect(0,0,T.width,T.height);q.drawImage(T,0,0)}
    q.drawImage(o,pd-x0,pd-y0);return O;
  }

  // ---- mula automatik
  const pintar=async P=>{if(P.mentah.pintar===undefined)P.mentah.pintar=await(window.App&&App.topeng?App.topeng(P.src):null)||null;return P.mentah.pintar};
  function kira(P){const s=P.set;if(s.cara==='asal'){P.topeng=solid(P.src);P.yakin=null}else{const m=s.cara==='pintar'?P.mentah.pintar:warna(P.src,s.kuat);P.topeng=kemas(m,s.kemas);P.yakin=s.kemas>0?m:null}return P}
  async function auto(src,set){
    const P={src,mentah:{},topeng:null,set:{...ASAL,...set}},a=X(src).getImageData(0,0,src.width,src.height).data;let n=0;for(let i=3;i<a.length;i+=64)if(a[i]<30)n++;
    if(n>a.length/64*.04){P.set.cara='asal';P.set.cerah=0;P.telus=true;P.topeng=solid(src);return P} // PNG yang dah tiada latar
    await tunggu();if(!await pintar(P))P.set.cara='warna';kira(P);
    if(P.set.cara==='warna'){const l=luas(P.topeng);if(l<.02||l>.97){P.set.cara='asal';P.topeng=solid(src);P.yakin=null;P.gagal=true}}
    return P;
  }
  const simpan=P=>({s:P.src.toDataURL(P.telus?'image/png':'image/jpeg',.92),m:P.topeng.toDataURL('image/png'),y:P.yakin?P.yakin.toDataURL('image/webp',.8):null,t:{...P.set},l:!!P.telus,g:P.titik||null});
  async function dari(o){const im=async u=>{const i=new Image();i.src=u;await i.decode();const c=cv(i.naturalWidth,i.naturalHeight);X(c).drawImage(i,0,0);return c};return{src:await im(o.s),topeng:await im(o.m),yakin:o.y?await im(o.y):null,mentah:{},set:{...ASAL,...o.t},telus:o.l,titik:o.g||null}}

  // ---- skrin kemas gambar
  let gaya=false;
  function css(){if(gaya)return;gaya=true;const s=document.createElement('style');s.textContent=`
#pt{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#17120F;color:#FFF6E3;font-family:inherit;font-size:16px;overflow:hidden}
#pt[open]{display:flex;flex-direction:column}#pt *{box-sizing:border-box}#pt [hidden]{display:none!important}
#pt button{font:inherit;font-weight:700;border:2px solid #6B5445;background:#2E231C;color:#FFF6E3;border-radius:12px;min-height:46px;padding:6px 10px;margin:0;cursor:pointer}
#pt button[aria-pressed=true]{background:#F8C24C;border-color:#F8C24C;color:#3A1D0D}#pt button:disabled{opacity:.4}
#pt .h{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#241B16}#pt .h b{font-size:18px}#pt .h .u{background:#F8C24C;border-color:#F8C24C;color:#3A1D0D;min-width:84px}
#pt .c{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none}#pt canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
#pt .o{position:absolute;right:10px;bottom:10px;display:flex;gap:8px}#pt .o button{background:#2E231CE6}
#pt .t{position:absolute;inset:0;display:grid;place-items:center;background:#17120FB0;font-weight:700;font-size:18px}
#pt .k{flex:none;background:#241B16;padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:grid;gap:10px}
#pt .k>div{max-width:760px;width:100%;margin:0 auto}
#pt .r{display:flex;flex-wrap:wrap;gap:8px;min-height:46px;align-items:center}#pt .r button{flex:1 1 auto}
#pt .r label{display:flex;align-items:center;gap:12px;flex:1 1 100%;margin:0;font-weight:600;font-size:15px}#pt .r label span{flex:none;min-width:84px}
#pt input[type=range]{flex:1;min-width:0;height:36px;accent-color:#F8C24C;margin:0}
#pt .m{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#pt .m button{padding:6px 2px;font-size:15px}
#pt button:focus-visible{outline:3px solid #fff}`;document.head.append(s)}
  function buka(P0){
    css();
    return new Promise(res=>{
      const P={...P0,mentah:{...P0.mentah},set:{...P0.set},topeng:salin(P0.topeng)},d=document.createElement('dialog');d.id='pt';d.setAttribute('aria-label','Kemas gambar');
      d.innerHTML=`<div class="h"><button data-a="batal">Batal</button><b>Kemas gambar</b><button class="u" data-a="siap">Siap</button></div><div class="c"><canvas></canvas><div class="o"><button data-a="undur">Undur</button><button data-a="lihat" aria-pressed="false">Lihat hasil</button></div><div class="t" hidden>Sekejap...</div></div>
<div class="k"><div class="r" data-r="auto"><button data-c="pintar">Pintar</button><button data-c="warna">Ikut warna</button><button data-c="asal">Tak buang</button><label data-l="kemas"><span>Kemas tepi</span><input type="range" data-s="kemas" min="0" max="100"></label><label data-l="kuat"><span>Kuat buang</span><input type="range" data-s="kuat" min="0" max="100"></label></div>
<div class="r" data-r="garis"><button data-a="kotak">Kotak</button><button data-a="ikut">Ikut bentuk</button><button data-a="buang">Buang titik</button></div>
<div class="r" data-r="berus"><label><span>Saiz berus</span><input type="range" data-s="saiz" min="8" max="110"></label></div>
<div class="r" data-r="cerah"><label><span>Cerahkan</span><input type="range" data-s="cerah" min="0" max="100"></label><button data-a="putih">Garis putih keliling</button></div>
<div class="m"><button data-m="auto">Auto</button><button data-m="garis">Garis</button><button data-m="padam">Padam</button><button data-m="pulih">Pulih</button><button data-m="cerah">Cerah</button></div></div>`;
      d.querySelectorAll('button').forEach(b=>b.type='button');document.body.append(d);
      const $=q=>d.querySelector(q),C=$('canvas'),K=$('.c'),x=C.getContext('2d'),w=P.src.width,h=P.src.height,U=[];
      let mode='auto',saiz=44,T=P.titik?P.titik.map(p=>[...p]):null,pilih=-1,V={k:1,x:0,y:0},lihat=false,siap=null,H=null,pot=null,jari=new Map,G=null,cub=null,kaca=null,rf=0,dpr=1,sibuk=false;
      const tulis=()=>{ // potongan semasa untuk paparan
        pot=pot||cv(w,h);const y=X(pot);y.globalCompositeOperation='source-over';y.clearRect(0,0,w,h);y.drawImage(P.src,0,0);y.globalCompositeOperation='destination-in';y.drawImage(P.topeng,0,0);H=null};
      const muat=()=>{dpr=Math.min(2.5,devicePixelRatio||1);const a=K.clientWidth,b=K.clientHeight;C.width=a*dpr;C.height=b*dpr;const k=Math.min((a-36)/w,(b-36)/h);V={k,x:(a-w*k)/2,y:(b-h*k)/2};lukis()};
      const lukis=()=>{if(!rf)rf=requestAnimationFrame(()=>{rf=0;gambar()})};
      function isi(y,v,z){ // satu paparan (skrin atau kaca pembesar)
        y.setTransform(z*v.k,0,0,z*v.k,z*v.x,z*v.y);y.imageSmoothingQuality='high';y.globalAlpha=.3;y.drawImage(P.src,0,0);y.globalAlpha=1;y.drawImage(pot,0,0);
        if(mode==='garis'&&T){y.setTransform(z,0,0,z,0,0);const S=T.map(p=>[p[0]*v.k+v.x,p[1]*v.k+v.y]);y.beginPath();S.forEach((p,i)=>i?y.lineTo(...p):y.moveTo(...p));y.closePath();y.lineWidth=5;y.strokeStyle='#0009';y.stroke();y.lineWidth=2.5;y.strokeStyle='#F8C24C';y.stroke();
          S.forEach((p,i)=>{const q=S[(i+1)%S.length];if(Math.hypot(p[0]-q[0],p[1]-q[1])>58){y.beginPath();y.arc((p[0]+q[0])/2,(p[1]+q[1])/2,6,0,7);y.fillStyle='#17120F';y.fill();y.lineWidth=2;y.stroke()}});
          S.forEach((p,i)=>{y.beginPath();y.arc(p[0],p[1],i===pilih?12:9.5,0,7);y.fillStyle=i===pilih?'#E2573C':'#F8C24C';y.fill();y.lineWidth=2.5;y.strokeStyle='#fff';y.stroke();y.strokeStyle='#F8C24C'})}}
      function gambar(){
        const a=K.clientWidth,b=K.clientHeight;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,C.width,C.height);
        if(lihat||mode==='cerah'){H=H||hasil(P,1000);x.setTransform(dpr,0,0,dpr,0,0);for(let j=0;j*18<b;j++)for(let i=0;i*18<a;i++){x.fillStyle=(i+j)&1?'#D9C9A8':'#EFE3C8';x.fillRect(i*18,j*18,18,18)}
          if(H){const k=Math.min((a-40)/H.width,(b-40)/H.height);x.imageSmoothingQuality='high';x.drawImage(H,(a-H.width*k)/2,(b-H.height*k)/2,H.width*k,H.height*k)}return}
        if(!pot)tulis();isi(x,V,dpr);
        if(kaca){const R=62,z=2.4,kiri=kaca[0]>a/2,cx=kiri?R+12:a-R-12,cy=R+12,ix=(kaca[0]-V.x)/V.k,iy=(kaca[1]-V.y)/V.k;x.save();x.setTransform(dpr,0,0,dpr,0,0);x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle='#17120F';x.fill();x.clip();isi(x,{k:V.k*z,x:cx-ix*V.k*z,y:cy-iy*V.k*z},dpr);x.setTransform(dpr,0,0,dpr,0,0);if(mode!=='garis'){x.beginPath();x.arc(cx,cy,saiz/2*z,0,7);x.lineWidth=2;x.strokeStyle='#fff';x.stroke()}x.restore();x.setTransform(dpr,0,0,dpr,0,0);x.beginPath();x.arc(cx,cy,R,0,7);x.lineWidth=3;x.strokeStyle='#FFF6E3';x.stroke();
          if(mode!=='garis'){x.beginPath();x.arc(kaca[0],kaca[1],saiz/2,0,7);x.lineWidth=2;x.stroke()}}
      }
      const catat=()=>{U.push({y:P.yakin,m:salin(P.topeng),t:T&&T.map(p=>[...p]),s:{...P.set},g:mode});if(U.length>10)U.shift()};
      const ikutT=()=>{P.yakin=null;P.topeng=lukisP(cv(w,h),[T],1);if(P.set.cara==='asal')P.set.cara='garis';tulis();lukis()};
      const mulaT=()=>{const l=luas(P.topeng);T=(l<.96&&bentuk(P.topeng))||kotak();pilih=-1};
      const kotak=()=>{const c=salin(P.topeng,Math.min(1,200/Math.max(w,h))),e=X(c).getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,u=0,v=0;for(let i=3,j=0;i<e.length;i+=4,j++)if(e[i]>127){const p=j%c.width,q=(j/c.width)|0;a=Math.min(a,p);b=Math.min(b,q);u=Math.max(u,p+1);v=Math.max(v,q+1)}if(u<=a||(u-a>c.width*.96&&v-b>c.height*.96)){a=c.width*.12;b=c.height*.12;u=c.width*.88;v=c.height*.88}const k=w/c.width;return[[a*k,b*k],[u*k,b*k],[u*k,v*k],[a*k,v*k]]};
      const tekan=()=>{d.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));d.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===P.set.cara));
        const r=mode==='padam'||mode==='pulih'?'berus':mode;d.querySelectorAll('[data-r]').forEach(b=>b.hidden=b.dataset.r!==r);$('[data-l=kuat]').hidden=P.set.cara!=='warna';$('[data-l=kemas]').hidden=!['pintar','warna'].includes(P.set.cara);
        for(const i of d.querySelectorAll('[data-s]'))i.value=i.dataset.s==='saiz'?saiz:P.set[i.dataset.s];$('[data-a=putih]').setAttribute('aria-pressed',!!P.set.putih);$('[data-a=lihat]').setAttribute('aria-pressed',lihat);$('[data-a=lihat]').hidden=mode==='cerah';$('[data-a=undur]').disabled=!U.length;$('[data-a=buang]').disabled=!T||T.length<=3||pilih<0;if(!(window.App&&App.asli&&App.asli()))$('[data-c=pintar]').hidden=true};
      async function buat(f){if(sibuk)return;sibuk=true;$('.t').hidden=false;await tunggu();try{await f()}finally{sibuk=false;$('.t').hidden=true;tulis();tekan();lukis()}}
      const autoS=c=>buat(async()=>{catat();const l=P.set.cara;P.set.cara=c;if(c==='pintar'&&!await pintar(P)){delete P.mentah.pintar;P.set.cara=l;U.pop();$('.t').textContent='Alat pintar belum sedia. Buka internet dan cuba lagi.';await new Promise(r=>setTimeout(r,2200));$('.t').textContent='Sekejap...';return}T=null;kira(P)});
      let masuk=-1;const tukar=m=>{if(mode==='garis'&&m!=='garis'&&U.length===masuk)undur();const l=mode;mode=m;kaca=null;lihat=false;if(m==='garis'&&l!=='garis'){catat();masuk=U.length;U[U.length-1].g=l;if(!T)mulaT();ikutT()}tekan();lukis();H=null};
      const undur=()=>{const u=U.pop();if(!u)return;P.topeng=u.m;P.yakin=u.y;T=u.t;P.set=u.s;pilih=-1;if(mode==='garis'&&(!T||u.g!=='garis'))mode=u.g==='garis'?'auto':u.g;tulis();tekan();lukis()};
      const tutup=r=>{siap=r;d.close()};
      d.addEventListener('close',()=>{ro.disconnect();d.remove();res(siap)});
      d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||sibuk)return;const{a,m,c}=b.dataset;
        if(m)tukar(m);else if(c)autoS(c);else if(a==='batal')tutup(null);else if(a==='siap'){P.titik=T;tutup(P)}else if(a==='undur')undur();else if(a==='lihat'){lihat=!lihat;tekan();lukis()}
        else if(a==='kotak'){catat();T=kotak();pilih=-1;ikutT();tekan()}else if(a==='ikut'){catat();const s=P.set.cara==='warna'?warna(P.src,P.set.kuat):P.mentah.pintar;if(s)P.topeng=kemas(s,P.set.kemas);mulaT();ikutT();tekan()}
        else if(a==='buang'){if(T.length>3&&pilih>=0){catat();T.splice(pilih,1);pilih=-1;ikutT();tekan()}}else if(a==='putih'){P.set.putih=!P.set.putih;H=null;tekan();lukis()}});
      let ms;d.addEventListener('input',e=>{const s=e.target.dataset.s;if(!s)return;const v=+e.target.value;if(s==='saiz'){saiz=v;const a=K.clientWidth/2,b=K.clientHeight/2;gambar();x.setTransform(dpr,0,0,dpr,0,0);x.beginPath();x.arc(a,b,v/2,0,7);x.lineWidth=2.5;x.strokeStyle='#fff';x.stroke();return}
        P.set[s]=v;clearTimeout(ms);ms=setTimeout(()=>{if(s==='cerah'){H=null;lukis()}else buat(async()=>{catat();if(P.set.cara==='pintar'&&!await pintar(P)){P.set.cara='warna'}T=null;kira(P)})},s==='cerah'?60:220)});
      const di=e=>{const r=C.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},ke=p=>[(p[0]-V.x)/V.k,(p[1]-V.y)/V.k];
      const garis=(a,b)=>{sapu(P.topeng,a,b);if(mode==='pulih'&&P.yakin)sapu(P.yakin,a,b);tulis()},sapu=(c,a,b)=>{const y=X(c);y.globalCompositeOperation=mode==='padam'?'destination-out':'source-over';y.strokeStyle='#fff';y.lineCap=y.lineJoin='round';y.lineWidth=saiz/V.k;y.beginPath();y.moveTo(...a);y.lineTo(b[0]+.01,b[1]);y.stroke();y.globalCompositeOperation='source-over'};
      C.addEventListener('pointerdown',e=>{if(sibuk)return;C.setPointerCapture(e.pointerId);const p=di(e);jari.set(e.pointerId,p);
        if(jari.size===2){if(G&&G.ubah)undur();G=null;kaca=null;const[a,b]=[...jari.values()];cub={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...V}};lukis();return}
        if(jari.size>2||lihat||mode==='cerah')return;const q=ke(p);
        if(mode==='padam'||mode==='pulih'){catat();if(P.yakin)P.yakin=salin(P.yakin);G={l:q,ubah:true};garis(q,q);kaca=p}
        else if(mode==='garis'&&T){let m=30,k=-1;T.forEach((t,i)=>{const l=Math.hypot(t[0]*V.k+V.x-p[0],t[1]*V.k+V.y-p[1]);if(l<m){m=l;k=i}});
          if(k<0){m=26;let s=-1;T.forEach((t,i)=>{const u=T[(i+1)%T.length],L=Math.hypot(t[0]-u[0],t[1]-u[1])*V.k,l=Math.hypot((t[0]+u[0])/2*V.k+V.x-p[0],(t[1]+u[1])/2*V.k+V.y-p[1]);if(L>58&&l<m){m=l;s=i}});if(s>=0){catat();T.splice(s+1,0,[(T[s][0]+T[(s+1)%T.length][0])/2,(T[s][1]+T[(s+1)%T.length][1])/2]);k=s+1;G={t:k,ubah:true}}}else{catat();G={t:k,ubah:true}}
          if(k>=0){pilih=k;G.o=[T[k][0]-q[0],T[k][1]-q[1]];kaca=[T[k][0]*V.k+V.x,T[k][1]*V.k+V.y]}else{pilih=-1;G={g:p,v:{...V}}}}
        else G={g:p,v:{...V}};tekan();lukis()});
      C.addEventListener('pointermove',e=>{if(!jari.has(e.pointerId))return;const p=di(e);jari.set(e.pointerId,p);
        if(cub&&jari.size>=2){const[a,b]=[...jari.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],mn=Math.min(K.clientWidth/w,K.clientHeight/h)*.6,k=Math.max(mn,Math.min(mn*20,cub.v.k*l/cub.d)),z=k/cub.v.k;V={k,x:m[0]-(cub.m[0]-cub.v.x)*z,y:m[1]-(cub.m[1]-cub.v.y)*z};lukis();return}
        if(!G)return;const q=ke(p);if(G.l){garis(G.l,q);G.l=q;kaca=p}else if(G.t!==undefined){T[G.t]=[Math.max(0,Math.min(w,q[0]+G.o[0])),Math.max(0,Math.min(h,q[1]+G.o[1]))];kaca=[T[G.t][0]*V.k+V.x,T[G.t][1]*V.k+V.y];ikutT()}else if(G.g)V={...G.v,x:G.v.x+p[0]-G.g[0],y:G.v.y+p[1]-G.g[1]};lukis()});
      const lepas=e=>{if(!jari.delete(e.pointerId))return;if(jari.size<2)cub=null;if(!jari.size){G=null;kaca=null}tekan();lukis()};
      C.addEventListener('pointerup',lepas);C.addEventListener('pointercancel',lepas);
      C.addEventListener('wheel',e=>{e.preventDefault();const p=di(e),z=Math.exp(-e.deltaY*.0015);V={k:V.k*z,x:p[0]-(p[0]-V.x)*z,y:p[1]-(p[1]-V.y)*z};lukis()},{passive:false});
      const ro=new ResizeObserver(()=>muat());d.showModal();ro.observe(K);tulis();tekan();
    });
  }
  return{auto,hasil,buka,simpan,dari,kemas,luas};
})();
