/* Pemilih gambar gaya WhatsApp untuk semua app Semanis: Terkini, album telefon dan kamera.
   Cukup muatkan fail ini: setiap <input type="file" accept="image/*"> terus guna pemilih ini dalam APK.
   Kalau bukan APK, pemilih biasa telefon digunakan. */
window.Galeri=(()=>{
  const Cap=window.Capacitor;let P=null;
  try{if(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform())P=(Cap.Plugins&&Cap.Plugins.Galeri)||(Cap.registerPlugin&&Cap.registerPlugin('Galeri'))||null}catch(e){}
  const NAMA={camera:'Kamera',download:'Muat turun',downloads:'Muat turun',screenshots:'Screenshot','whatsapp images':'WhatsApp','whatsapp business images':'WhatsApp Business'};
  const nm=s=>NAMA[String(s).toLowerCase()]||s,num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==='button')e.type='button';return e};
  const IK={x:'M6 6l12 12M18 6L6 18',v:'M6 9l6 6 6-6',k:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z'},ik=(k,s=26)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[k]}"/></svg>`;
  let D=null,siap=null,gaya=false;
  function css(){if(gaya)return;gaya=true;const s=el('style');s.textContent=`
#gl{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#17120F;color:#FFF6E3;font-family:inherit}
#gl[open]{display:flex;flex-direction:column}
#gl *{box-sizing:border-box}#gl button{font:inherit;color:inherit;border:0;cursor:pointer;margin:0}
#gl .h{flex:none;display:flex;align-items:center;gap:6px;padding:8px 10px;background:#241B16}
#gl .h>button{width:48px;height:48px;border-radius:14px;background:none;display:grid;place-items:center;flex:none;padding:0}
#gl .h .n{width:auto;flex:1;min-width:0;display:flex;justify-content:flex-start;align-items:center;gap:8px;font-weight:700;font-size:20px;padding:0 10px;background:#3A2C23}
#gl .h .n span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gl .i{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}
#gl .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(31%,150px),1fr));gap:3px;padding:3px}
#gl .g button{aspect-ratio:1;background:#2B211B;padding:0;position:relative;overflow:hidden;border-radius:4px}
#gl .g img,#gl .a img{width:100%;height:100%;object-fit:cover;display:block}
#gl .g .on::after{content:attr(data-n);position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;background:#F8C24C;color:#3A1D0D;font-weight:800;font-size:16px;display:grid;place-items:center}
#gl .g .on img{opacity:.55}
#gl .g .k{background:#F8C24C;color:#3A1D0D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:700;font-size:15px}
#gl .a{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))}
#gl .a button{display:flex;align-items:center;gap:14px;padding:8px 14px;background:none;text-align:left;min-height:80px}
#gl .a i{width:64px;height:64px;border-radius:12px;overflow:hidden;background:#2B211B;flex:none}
#gl .a b{display:block;font-size:18px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}#gl .a small{font-size:15px;color:#CDB79C}
#gl .p{padding:40px 24px;text-align:center;font-size:17px;line-height:1.45}#gl .p button,#gl .s button{min-height:52px;padding:10px 24px;border-radius:14px;background:#F8C24C;color:#3A1D0D;font-weight:700;font-size:17px}#gl .p button{margin-top:16px}
#gl .m{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;background:#33261E;font-size:15px}#gl .m button{background:#F8C24C;color:#3A1D0D;font-weight:700;border-radius:10px;min-height:44px;padding:6px 16px;flex:none}
#gl .s{flex:none;padding:10px 14px;background:#241B16}#gl .s button{width:100%}
#gl [hidden]{display:none!important}
#gl .t{position:absolute;inset:0;display:grid;place-items:center;background:#17120FCC;font-weight:700;font-size:18px}
#gl button:focus-visible{outline:3px solid #fff;outline-offset:-3px}`;document.head.append(s)}
  const fail=async(r,i)=>{const b=await(await fetch('data:'+r.jenis+';base64,'+r.data)).blob();return new File([b],'gambar-'+(i+1)+(r.jenis==='image/png'?'.png':'.jpg'),{type:r.jenis})};
  function pilih(banyak){
    if(!P)return Promise.resolve(null);
    css();if(D)D.close();
    return new Promise(res=>{
      const d=D=el('dialog');d.id='gl';d.setAttribute('aria-label','Pilih gambar');
      const h=el('div','h'),x=el('button'),n=el('button','n'),kam=el('button'),isi=el('div','i'),kaki=el('div','s'),ok=el('button'),nt=el('span','','Terkini'),tunggu=el('div','t','Sekejap...');
      x.innerHTML=ik('x');x.setAttribute('aria-label','Tutup');kam.innerHTML=ik('k');kam.setAttribute('aria-label','Ambil gambar');n.append(nt);n.insertAdjacentHTML('beforeend',ik('v',22));n.setAttribute('aria-label','Tukar album');
      h.append(x,n,kam);kaki.append(ok);kaki.hidden=true;tunggu.hidden=true;d.append(h,isi,kaki,tunggu);document.body.append(d);
      let hasil=[],A=null,kini='',mode='g',L=[],habis=false,muat=false,ke=0,izin='';const T=[];
      d.addEventListener('close',()=>{io.disconnect();d.remove();if(D===d)D=null;res(hasil)});
      const io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){io.unobserve(e.target);const t=e.target;if(t.dataset.lagi){lagi();continue}
        P.kecil({id:t.dataset.k}).then(r=>{const i=new Image();i.alt='';i.src='data:image/jpeg;base64,'+r.data;t.append(i)}).catch(()=>{})}},{root:isi,rootMargin:'500px'});
      const siapkan=async f=>{tunggu.hidden=false;try{hasil=await f()}catch(e){hasil=[];tunggu.textContent='Gambar tak dapat dibuka';await new Promise(r=>setTimeout(r,1300));tunggu.textContent='Sekejap...';tunggu.hidden=true;return}if(hasil.length)d.close();else tunggu.hidden=true};
      const ambil=()=>siapkan(async()=>{const r=await P.kamera();return r&&r.data?[await fail(r,0)]:[]});
      const penuh=I=>siapkan(async()=>{const o=[];for(const i of I)o.push(await fail(await P.penuh({id:i}),o.length));return o});
      const nombor=()=>{for(const b of isi.querySelectorAll('.g [data-k]')){const i=T.indexOf(b.dataset.k);b.classList.toggle('on',i>=0);b.dataset.n=i+1}kaki.hidden=!T.length;ok.textContent='Guna '+T.length+' gambar'};
      async function lagi(){if(muat||habis)return;muat=true;const v=++ke,al=kini;let r;try{r=(await P.senarai({album:al,dari:L.length,had:120})).id||[]}catch(e){r=[]}muat=false;if(v!==ke||mode!=='g')return;
        const g=isi.querySelector('.g');if(!g)return;g.querySelector('[data-lagi]')?.remove();L.push(...r);habis=r.length<120;
        for(const i of r){const b=el('button');b.dataset.k=i;b.setAttribute('aria-label','Gambar');g.append(b);io.observe(b)}
        if(!habis){const s=el('span');s.dataset.lagi=1;g.append(s);io.observe(s)}else if(!L.length)isi.append(el('div','p','Tiada gambar di sini.'));nombor()}
      function grid(id,nama){mode='g';kini=id;nt.textContent=nama;ke++;muat=false;L=[];habis=false;isi.replaceChildren();isi.scrollTop=0;
        if(izin==='sebahagian'){const m=el('div','m','Hanya gambar yang awak benarkan dipapar.'),b=el('button','','Tambah');b.onclick=async()=>{izin=(await P.minta()).izin;A=null;grid('','Terkini')};m.append(b);isi.append(m)}
        const g=el('div','g');if(!id){const k=el('button','k');k.innerHTML=ik('k',34);k.append('Kamera');k.onclick=ambil;g.append(k)}isi.append(g);lagi()}
      async function album(){mode='a';ke++;isi.replaceChildren();isi.scrollTop=0;nt.textContent='Pilih album';if(!A)try{A=await P.album()}catch(e){A={n:0,album:[]}}if(mode!=='a')return;
        const a=el('div','a'),pangkat=o=>{const s=String(o.nama).toLowerCase();const i=['camera','whatsapp images','screenshots','download','downloads'].indexOf(s);return i<0?9:i};
        for(const o of[{id:'',nama:'Terkini',n:A.n,kulit:A.kulit},...[...A.album].sort((p,q)=>pangkat(p)-pangkat(q))]){const b=el('button'),i=el('i'),s=el('span');i.dataset.k=o.kulit;s.append(el('b','',nm(o.nama)),el('small','',num(o.n)+' gambar'));b.append(i,s);b.onclick=()=>grid(o.id,nm(o.nama));a.append(b);if(o.kulit)io.observe(i)}
        isi.replaceChildren(a)}
      function tanya(tolak){mode='p';const p=el('div','p',tolak?'Izin gambar belum diberi. Buka tetapan, pilih Izin, kemudian benarkan Foto.':'Benarkan app buka gambar dalam telefon.'),b=el('button','',tolak?'Buka tetapan':'Benarkan');p.append(el('br'),b);b.onclick=async()=>{if(tolak){P.tetapan();return}mula(true)};isi.replaceChildren(p)}
      async function mula(minta){try{izin=(await P.izin()).izin;if(izin==='tiada'&&minta)izin=(await P.minta()).izin}catch(e){izin='tiada'}if(izin==='tiada')tanya(true);else grid('','Terkini')}
      document.addEventListener('visibilitychange',function f(){if(!d.isConnected){document.removeEventListener('visibilitychange',f);return}if(!document.hidden&&mode==='p')P.izin().then(r=>{if(r.izin!=='tiada'){izin=r.izin;grid('','Terkini')}})});
      x.onclick=()=>d.close();kam.onclick=ambil;n.onclick=()=>{if(mode==='g')album();else if(mode==='a')grid('','Terkini')};
      isi.addEventListener('click',e=>{const b=e.target.closest('.g [data-k]');if(!b)return;const i=b.dataset.k;if(!banyak)return penuh([i]);const q=T.indexOf(i);q>=0?T.splice(q,1):T.push(i);nombor()});
      ok.onclick=()=>penuh([...T]);
      d.showModal();mula(true);
    });
  }
  if(P)document.addEventListener('click',e=>{const i=e.target;if(!(i instanceof HTMLInputElement)||i.type!=='file'||!/^image\//.test(i.accept||''))return;
    e.preventDefault();e.stopPropagation();
    pilih(i.multiple).then(F=>{if(!F||!F.length)return;const t=new DataTransfer();F.forEach(f=>t.items.add(f));i.files=t.files;i.dispatchEvent(new Event('change',{bubbles:true}))})},true);
  return{pilih,tutup(){if(!D)return false;D.close();return true}};
})();
