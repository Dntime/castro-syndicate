(()=>{
'use strict';
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const allowed=new Set(['handbook-file','fib-file','letter-file']);
const previous=new WeakMap();
function revealArchive(id,source){
 if(!allowed.has(id))return false;
 const d=document.getElementById(id);if(!d)return false;
 if(source)previous.set(d,source);
 if(!d.open){
  try{if(typeof d.showModal==='function')d.showModal();else throw Error('dialog unavailable')}
  catch{d.setAttribute('open','');d.classList.add('archive-dialog-fallback')}
 }
 d.scrollTop=0;
 const target=q('input:not([type=hidden]),[data-close]',d);
 target?.focus();
 return true;
}
function closeArchive(d){
 if(!d)return;
 if(d.open){
  if(d.classList.contains('archive-dialog-fallback')||typeof d.close!=='function'){
   d.removeAttribute('open');d.classList.remove('archive-dialog-fallback');d.dispatchEvent(new Event('close'));
  }else d.close();
 }
 if(location.hash==='#'+d.id)history.replaceState(null,'',location.pathname+location.search);
}
function archiveFromHash(){const id=location.hash.slice(1);if(allowed.has(id))revealArchive(id,null)}
document.addEventListener('click',e=>{const a=e.target?.closest?.('[data-secret]');if(!a)return;const id=a.dataset.secret;if(revealArchive(id,a))e.preventDefault()});
qa('.archive-modal').forEach(d=>{
 q('[data-close]',d)?.addEventListener('click',()=>closeArchive(d));
 d.addEventListener('cancel',e=>{e.preventDefault();closeArchive(d)});
 d.addEventListener('close',()=>{if(location.hash==='#'+d.id)history.replaceState(null,'',location.pathname+location.search);previous.get(d)?.focus()});
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeArchive(d)}});
});
window.addEventListener('hashchange',archiveFromHash);
function decode64(s){return Uint8Array.from(atob(s),ch=>ch.charCodeAt(0))}
function wireVault(dialogId,prefix,normalise){
 const vault=q('#'+dialogId),gate=q('#'+prefix+'-gate'),vform=q('#'+prefix+'-form'),pin=q('#'+prefix+'-pin'),vstatus=q('#'+prefix+'-status'),vsubmit=q('#'+prefix+'-submit'),vcontent=q('#'+prefix+'-content'),vp=q('#'+prefix+'-payload');
 if(!vault||!vform||!vp)return;
 let epoch=0;
 function lock(){epoch++;vcontent.replaceChildren();vcontent.hidden=true;gate.hidden=false;vault.classList.remove('unlocked');pin.value='';vstatus.textContent='';vsubmit.disabled=false;vault.scrollTop=0}
 vault.addEventListener('close',lock);
 vform.addEventListener('submit',async e=>{
  e.preventDefault();const current=++epoch;vstatus.textContent='Arşiv anahtarı doğrulanıyor…';vsubmit.disabled=true;
  if(!globalThis.crypto?.subtle){vstatus.textContent='Bu tarayıcı dosyayı çözemiyor. Güncel bir tarayıcıyla veya HTTPS üzerinden aç.';vsubmit.disabled=false;return}
  try{
   const p=JSON.parse(vp.textContent),material=await crypto.subtle.importKey('raw',new TextEncoder().encode(normalise(pin.value)),'PBKDF2',false,['deriveKey']);
   const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode64(p.salt),iterations:p.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
   const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode64(p.iv)},key,decode64(p.ciphertext));
   if(current!==epoch||!vault.open)return;
   const template=document.createElement('template');template.innerHTML=new TextDecoder('utf-8',{fatal:true}).decode(result);vcontent.replaceChildren(template.content.cloneNode(true));
   gate.hidden=true;vcontent.hidden=false;vault.classList.add('unlocked');pin.value='';vstatus.textContent='';
   qa('[data-paper]',vcontent).forEach(b=>b.addEventListener('click',()=>{qa('[data-paper]',vcontent).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));qa('[data-paper-page]',vcontent).forEach(page=>page.hidden=page.dataset.paperPage!==b.dataset.paper);vault.scrollTop=0}));
   q('#dossier-relock, [data-vault-relock]',vcontent)?.addEventListener('click',()=>{lock();pin.focus()});q('[data-paper]',vcontent)?.focus();vault.scrollTop=0;
   const search=q('[data-handbook-search]',vcontent);search?.addEventListener('input',()=>{const query=search.value.trim().toLocaleLowerCase('tr-TR');let count=0;qa('[data-term]',vcontent).forEach(card=>{const match=card.textContent.toLocaleLowerCase('tr-TR').includes(query);card.hidden=!match;if(match)count++});const empty=q('[data-handbook-empty]',vcontent);if(empty)empty.hidden=count>0});
   const copy=q('[data-copy-tag]',vcontent);copy?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy.dataset.copyTag);copy.textContent='Kopyalandı'}catch{copy.textContent='Etiket: '+copy.dataset.copyTag}});
  }catch(err){if(current===epoch&&vault.open){vstatus.textContent='Arşiv anahtarı eşleşmedi. Tarihçe bölümüne tekrar bak.';pin.select();vsubmit.disabled=false}}
 });
}
wireVault('fib-file','vault',s=>s.trim());
wireVault('handbook-file','guide',s=>s.trim().toUpperCase());

archiveFromHash();
})();
