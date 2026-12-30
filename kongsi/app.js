/* Dikongsi oleh Semanis Menu dan Semanis Banner: ciri telefon, kongsi fail, auto update.
   Setiap app tetapkan window.APP = {nama, tag, fail, warna, gelap} sebelum fail ini, dan muatkan update.js dahulu. */
window.App=(()=>{
  const VER=0; // diisi masa bina APK sebenar; 0 = ujian
  const A=window.APP,Cap=window.Capacitor,pc={};
  const asli=()=>{try{return !!(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform())}catch(e){return false}};
  function plug(n){if(n in pc)return pc[n];let p=null;if(asli()){p=(Cap.Plugins&&Cap.Plugins[n])||null;if(!p&&Cap.registerPlugin)try{p=Cap.registerPlugin(n)}catch(e){}}return pc[n]=p}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const st=el('style');st.textContent=`.ap-d{border:0;border-radius:22px;padding:22px;width:min(420px,calc(100vw - 32px));background:#fff;color:#2b1a10;font:500 17px/1.4 inherit;font-family:inherit;box-shadow:0 20px 60px #0006}.ap-d::backdrop{background:#0009}.ap-d h4{margin:0 0 6px;font-size:23px;line-height:1.15}.ap-d p{margin:0 0 18px;overflow-wrap:anywhere}.ap-d div{display:flex;gap:10px}.ap-d button{flex:1;min-height:50px;border:0;border-radius:14px;font:inherit;font-weight:700;background:#ece6dc;color:#2b1a10}.ap-d button.u{background:#17803d;color:#fff}.ap-d button.padam{background:#b3261e}`;document.head.append(st);
  // kotak mesej: butang = [[teks, fungsi, utama]]
  function kotak(tajuk,ayat,butang){const d=el('dialog','ap-d');d.append(el('h4','',tajuk));if(ayat)d.append(el('p','',ayat));const r=el('div');for(const[t,f,u,j]of butang){const b=el('button',u?'u '+(j||''):'',t);if(j)b.id='ya';b.type='button';b.onclick=async()=>{if(f&&await f(b)===false)return;d.close()};r.append(b)}d.append(r);d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();return d}
  const b64=b=>new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=x;f.readAsDataURL(b)});
  // kongsi terus (WhatsApp dan lain-lain); fail sementara sahaja, tiada folder
  async function kongsi(L){
    const FS=plug('Filesystem'),S=plug('Share');if(!FS||!S)throw Error('tiada');const U=[],K=1572864;
    try{await FS.rmdir({path:'kongsi',directory:'CACHE',recursive:true})}catch(e){}
    for(const f of L){const path='kongsi/'+f.n;for(let i=0;i===0||i<f.b.size;i+=K){const data=await b64(f.b.slice(i,i+K));if(i===0)await FS.writeFile({path,data,directory:'CACHE',recursive:true});else await FS.appendFile({path,data,directory:'CACHE'})}
      U.push((await FS.getUri({path,directory:'CACHE'})).uri)}
    S.share({files:U,dialogTitle:'Kongsi'}).catch(()=>{});
  }
  // cari objek guna Google ML Kit dalam telefon; pulangkan topeng sama saiz, atau null kalau tak boleh
  async function topeng(c){
    const P=plug('Latar');if(!P)return null;
    try{const k=Math.min(1,1600/Math.max(c.width,c.height)),t=document.createElement('canvas');t.width=Math.max(1,Math.round(c.width*k));t.height=Math.max(1,Math.round(c.height*k));const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,t.width,t.height);x.drawImage(c,0,0,t.width,t.height);
      const r=await Promise.race([P.buang({data:t.toDataURL('image/jpeg',.95).split(',')[1]}),new Promise((_,x)=>setTimeout(x,20000))]);
      const i=new Image();i.src='data:image/png;base64,'+r.data;await i.decode();const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const y=m.getContext('2d',{willReadFrequently:true});y.drawImage(i,0,0,m.width,m.height);
      const p=y.getImageData(0,0,m.width,m.height).data;let n=0;for(let q=3;q<p.length;q+=16)if(p[q]>127)n++;return n<p.length/16*.01?null:m;
    }catch(e){return null}
  }
  const semak=Kemaskini({tag:A.tag,fail:A.fail,ver:VER,lapang:()=>!document.querySelector('dialog[open]')&&!(A.lapang&&!A.lapang())});
  if(asli()){
    const B=plug('StatusBar');if(B){try{B.setBackgroundColor({color:A.warna});B.setStyle({style:A.gelap?'DARK':'LIGHT'})}catch(e){}}
    const X=plug('App');X&&X.addListener&&X.addListener('backButton',()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return}if(!(A.balik&&A.balik()))X.minimizeApp&&X.minimizeApp()})}
  const penuh=on=>{const p=plug('Skrin');if(p)p.penuh({on}).catch(()=>{});return !!p};
  return{asli,plug,kongsi,topeng,semak,penuh,kotak,versi:()=>A.nama+' · '+(VER?'v1.0.'+VER:'ujian')};
})();
