/* Auto update dalam app, dikongsi oleh ketiga-tiga app Semanis. Tidak pernah buka pelayar.
   const semak = Kemaskini({tag:'menu', fail:'Semanis-Menu.apk', ver:3, lapang:()=>true, sebelum:()=>{}});  semak(true, mesej) */
window.Kemaskini=o=>{
  const Cap=window.Capacitor,REPO='alemmaxx/Semanis',K=o.tag+'_nanti',T=o.tag+'_terus';let P=null,last=0,gagal=0,D=null;
  try{if(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform())P=(Cap.Plugins&&Cap.Plugins.Updater)||(Cap.registerPlugin&&Cap.registerPlugin('Updater'))||null}catch(e){}
  const get=k=>{try{return +localStorage.getItem(k)||0}catch(e){return 0}},set=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
  const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e};
  const s=el('style');s.textContent=`#up{border:0;border-radius:22px;padding:22px;margin:auto;width:min(420px,calc(100vw - 32px));background:#fff;color:#2b1a10;font-family:inherit;font-size:17px;line-height:1.4;box-shadow:0 20px 60px #0006}#up::backdrop{background:#000A}#up h4{margin:0 0 6px;font-size:23px;line-height:1.15;color:inherit}#up p{margin:0 0 18px}#up .r{display:flex;gap:10px}#up button{flex:1;min-height:52px;border:0;border-radius:14px;font:inherit;font-weight:700;background:#ece6dc;color:#2b1a10;cursor:pointer;margin:0}#up button.u{flex:1.5;background:#17803d;color:#fff}#up .upb{height:14px;border-radius:9px;background:#ece6dc;overflow:hidden;margin:4px 0 8px}#up .upb i{display:block;height:100%;width:0;background:#17803d;border-radius:9px;transition:width .2s}`;document.head.append(s);
  function kotak(tajuk,ayat,butang,bar){if(!D){D=el('dialog');D.id='up';D.addEventListener('close',()=>{D.remove();D=null});document.body.append(D)}D.replaceChildren(el('h4',tajuk));if(bar){const b=el('div');b.className='upb';b.append(el('i'));D.append(b)}D.append(el('p',ayat));if(butang){const r=el('div');r.className='r';for(const[t,f,u]of butang){const b=el('button',t);b.type='button';if(u)b.className='u';b.onclick=f;r.append(b)}D.append(r)}if(!D.open)D.showModal()}
  const tutup=()=>D&&D.close();
  const nanti=()=>{set(K,Date.now()+216e5);set(T,0);tutup()};
  let jalan=false;
  async function pasang(v){
    if(jalan)return;const url=`https://github.com/${REPO}/releases/download/${o.tag}-v1.0.${v}/${o.fail}`;
    try{o.sebelum&&o.sebelum()}catch(e){}
    let ok=true;try{ok=(await P.boleh()).ok}catch(e){}
    if(!ok){set(T,Date.now());kotak('Benarkan update','Hidupkan "Benarkan dari sumber ini", kemudian tekan balik.',[['Nanti',nanti],['Buka tetapan',()=>P.tetapan(),1]]);
      const f=async()=>{if(document.hidden)return;if((await P.boleh()).ok){document.removeEventListener('visibilitychange',f);if(D)pasang(v)}};document.addEventListener('visibilitychange',f);return}
    set(T,0);jalan=true;let h=null;kotak('Sedang muat turun','0%',null,true);
    try{h=await P.addListener('muat',e=>{if(!D||!jalan)return;const i=D.querySelector('.upb i'),p=D.querySelector('p');if(i)i.style.width=e.p+'%';if(p)p.textContent=e.p+'%'});await P.install({url});
      kotak('Tekan Update','Tekan Update bila telefon tanya. Data tak hilang.',[['Tutup',tutup],['Buka semula',()=>pasang(v),1]])}
    catch(e){kotak('Muat turun terputus','Semak internet. Muat turun akan disambung.',[['Nanti',nanti],['Cuba lagi',()=>pasang(v),1]])}
    finally{jalan=false;try{h&&h.remove()}catch(e){}}
  }
  async function terkini(){
    if(P)try{const r=await P.terkini();if(r&&r.v)return r.v}catch(e){}
    const q=await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=60`,{cache:'no-store'});if(!q.ok)throw 0;const re=new RegExp('^'+o.tag+'-v1\\.0\\.(\\d+)$');
    return Math.max(0,...(await q.json()).filter(d=>!d.draft&&(d.assets||[]).some(a=>a.name===o.fail)).map(d=>re.exec(d.tag_name||'')).filter(Boolean).map(m=>+m[1]));
  }
  const lapang=()=>!D&&!document.hidden&&(!o.lapang||o.lapang());
  async function semak(manual,mesej){
    const say=m=>mesej?mesej(m):kotak(m,'',[['OK',tutup,1]]);
    if(!o.ver||!P){if(manual)say('Versi ujian, tiada auto update');return}
    if(jalan||(!manual&&(Date.now()-last<18e5||Date.now()<get(K)||!lapang())))return;
    try{const v=await terkini();last=Date.now();gagal=0;
      if(v<=o.ver){set(T,0);if(manual)say('App dah versi terkini');return}
      if(!manual&&!lapang()){last=0;return}
      if(Date.now()-get(T)<9e5&&(await P.boleh()).ok)return pasang(v); // baru balik dari tetapan
      kotak('Versi baru dah ada',`1.0.${o.ver} → 1.0.${v}. Data tak hilang.`,[['Nanti',nanti],['Update sekarang',()=>pasang(v),1]]);
    }catch(e){last=Date.now()-18e5+(++gagal<9?14e3:3e5);if(manual)say('Tak dapat semak. Pastikan ada internet')}
  }
  if(P){setTimeout(semak,2500);setInterval(()=>semak(),15e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(semak,1500)})}
  return semak;
};
