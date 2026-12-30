/* Dikongsi oleh Semanis Menu dan Kilang Banner: ciri telefon, simpan fail, auto update.
   Setiap app tetapkan window.APP = {nama, tag, fail, folder, warna, gelap} sebelum fail ini. */
window.App=(()=>{
  const VER=0; // diisi masa bina APK sebenar; 0 = ujian
  const REPO='alemmaxx/Semanis',A=window.APP,Cap=window.Capacitor,pc={};
  const asli=()=>{try{return !!(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform())}catch(e){return false}};
  function plug(n){if(n in pc)return pc[n];let p=null;if(asli()){p=(Cap.Plugins&&Cap.Plugins[n])||null;if(!p&&Cap.registerPlugin)try{p=Cap.registerPlugin(n)}catch(e){}}return pc[n]=p}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const st=el('style');st.textContent=`.ap-d{border:0;border-radius:22px;padding:22px;width:min(420px,calc(100vw - 32px));background:#fff;color:#2b1a10;font:500 17px/1.4 inherit;font-family:inherit;box-shadow:0 20px 60px #0006}.ap-d::backdrop{background:#0009}.ap-d h4{margin:0 0 6px;font-size:23px;line-height:1.15}.ap-d p{margin:0 0 18px;overflow-wrap:anywhere}.ap-d div{display:flex;gap:10px}.ap-d button{flex:1;min-height:50px;border:0;border-radius:14px;font:inherit;font-weight:700;background:#ece6dc;color:#2b1a10}.ap-d button.u{background:#17803d;color:#fff}`;document.head.append(st);
  // kotak mesej: butang = [[teks, fungsi, utama]]
  function kotak(tajuk,ayat,butang){const d=el('dialog','ap-d');d.append(el('h4','',tajuk));if(ayat)d.append(el('p','',ayat));const r=el('div');for(const[t,f,u]of butang){const b=el('button',u?'u':'',t);b.type='button';b.onclick=async()=>{if(f&&await f(b)===false)return;d.close()};r.append(b)}d.append(r);d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();return d}
  const b64=b=>new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=x;f.readAsDataURL(b)});
  // simpan ke Documents/<folder>; fail besar ditulis berperingkat
  async function simpan(L){
    const FS=plug('Filesystem');if(!FS)throw Error('tiada');const U=[];
    for(const f of L){let ok=false;for(const dir of['DOCUMENTS','CACHE']){const path=(dir==='CACHE'?'':A.folder+'/')+f.n;
        try{const K=1572864;for(let i=0;i===0||i<f.b.size;i+=K){const data=await b64(f.b.slice(i,i+K));if(i===0)await FS.writeFile({path,data,directory:dir,recursive:true});else await FS.appendFile({path,data,directory:dir})}
          U.push({uri:(await FS.getUri({path,directory:dir})).uri,dir});ok=true;break}catch(e){}}
      if(!ok)throw Error('simpan')}
    const doc=U.every(u=>u.dir==='DOCUMENTS'),S=plug('Share');
    kotak(doc?'Dah disimpan':'Fail dah siap',(doc?'Dalam folder Documents/'+A.folder+': ':'Tekan Kongsi untuk simpan atau hantar: ')+(L.length>3?L.length+' fail':L.map(f=>f.n).join(', ')),[['Tutup'],['Kongsi',async()=>{try{await S.share({files:U.map(u=>u.uri),dialogTitle:A.nama})}catch(e){}return false},1]]);
  }
  // buang latar guna Google ML Kit dalam telefon; pulangkan kanvas, atau null kalau tak boleh
  async function latar(c){
    const P=plug('Latar');if(!P)return null;
    try{const k=Math.min(1,1600/Math.max(c.width,c.height)),t=document.createElement('canvas');t.width=Math.max(1,Math.round(c.width*k));t.height=Math.max(1,Math.round(c.height*k));const x=t.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,t.width,t.height);x.drawImage(c,0,0,t.width,t.height);
      const r=await Promise.race([P.buang({data:t.toDataURL('image/jpeg',.95).split(',')[1]}),new Promise((_,x)=>setTimeout(x,20000))]);
      const i=new Image();i.src='data:image/png;base64,'+r.data;await i.decode();x.clearRect(0,0,t.width,t.height);x.drawImage(i,0,0,t.width,t.height);
      const p=x.getImageData(0,0,t.width,t.height).data;let x0=t.width,y0=t.height,x1=0,y1=0,n=0;for(let j=0;j<t.height;j++)for(let q=0;q<t.width;q++)if(p[(j*t.width+q)*4+3]>40){n++;if(q<x0)x0=q;if(q>x1)x1=q;if(j<y0)y0=j;if(j>y1)y1=j}
      if(n<t.width*t.height*.01)return null;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d',{willReadFrequently:true}).drawImage(t,-x0,-y0);return o;
    }catch(e){return null}
  }
  // auto update: cari keluaran app ini sahaja, contohnya menu-v1.0.4
  let last=0,sibuk=false;
  async function semak(manual,mesej){
    const say=m=>mesej?mesej(m):manual&&kotak(m,'',[['OK']]);
    if(!VER){if(manual)say('Versi ujian, tiada auto update');return}
    if(sibuk||(!manual&&(Date.now()-last<6*36e5||Date.now()<(+(localStorage.getItem(A.tag+'_nanti')||0))||!(A.lapang?A.lapang():true)||document.querySelector('.ap-d'))))return;
    try{const q=await fetch('https://api.github.com/repos/'+REPO+'/releases?per_page=60',{cache:'no-store'});if(!q.ok)throw 0;
      const re=new RegExp('^'+A.tag+'-v1\\.0\\.(\\d+)$'),v=(await q.json()).map(d=>({d,m:re.exec(d.tag_name||'')})).filter(o=>o.m&&!o.d.draft&&(o.d.assets||[]).some(a=>a.name===A.fail)).sort((a,b)=>b.m[1]-a.m[1])[0];last=Date.now();
      if(!v||+v.m[1]<=VER){if(manual)say('App dah versi terkini');return}
      if(!manual&&A.lapang&&!A.lapang()){last=0;return}
      const url='https://github.com/'+REPO+'/releases/download/'+v.d.tag_name+'/'+A.fail;
      kotak('Versi baru dah ada','1.0.'+VER+' → 1.0.'+v.m[1]+'. Data tak hilang.',[['Nanti',()=>{try{localStorage.setItem(A.tag+'_nanti',Date.now()+864e5)}catch(e){}}],['Update sekarang',async b=>{if(sibuk)return false;sibuk=true;const t=b.textContent;b.textContent='Muat turun...';try{await plug('Updater').install({url})}catch(e){window.open(url,'_blank')}finally{sibuk=false;b.textContent=t}},1]]);
    }catch(e){if(manual)say('Tak dapat semak. Pastikan ada internet')}
  }
  if(asli()){setTimeout(semak,7000);setInterval(()=>semak(),9e5);
    const B=plug('StatusBar');if(B){try{B.setBackgroundColor({color:A.warna});B.setStyle({style:A.gelap?'DARK':'LIGHT'})}catch(e){}}
    const X=plug('App');X&&X.addListener&&X.addListener('backButton',()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return}if(!(A.balik&&A.balik()))X.minimizeApp&&X.minimizeApp()})}
  const penuh=on=>{const p=plug('Skrin');if(p)p.penuh({on}).catch(()=>{});return !!p};
  return{asli,plug,simpan,latar,semak,penuh,kotak,versi:()=>A.nama+' · '+(VER?'v1.0.'+VER:'ujian')};
})();
