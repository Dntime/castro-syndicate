(()=>{
'use strict';
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{reduced=reduced||localStorage.getItem('castro-motion')==='off'}catch{}
let motion=!reduced;
const motionButton=q('.motion-toggle'),canvas=q('#ambient-canvas'),ctx=canvas?.getContext('2d');
let points=[],raf=0,width=0,height=0,dpr=1,last=0,slideTimer;
const slides=qa('.hero-slide'),dots=qa('[data-slide]');let slide=0;
function setSlide(i){if(!slides.length)return;slide=(i+slides.length)%slides.length;slides.forEach((s,j)=>s.classList.toggle('active',j===slide));dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(j===slide)))}
function setAuto(){clearInterval(slideTimer);if(motion&&slides.length>1)slideTimer=setInterval(()=>{if(!document.hidden&&window.scrollY<innerHeight)setSlide(slide+1)},9000)}
q('#prev-slide')?.addEventListener('click',()=>{setSlide(slide-1);setAuto()});q('#next-slide')?.addEventListener('click',()=>{setSlide(slide+1);setAuto()});dots.forEach(d=>d.addEventListener('click',()=>{setSlide(Number(d.dataset.slide));setAuto()}));
function resize(){if(!ctx)return;width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:Math.min(47,Math.round(width/24))},(_,i)=>({x:Math.random()*width,y:Math.random()*height,r:.45+Math.random()*1.05,v:.08+Math.random()*.23,a:.17+Math.random()*.42,phase:Math.random()*6.28,c:i%3===0?'177,59,66':i%3===1?'95,167,102':'222,190,121'}))}
function animate(ts){if(!motion||!ctx)return;const delta=last?Math.min(2,(ts-last)/16.67):1;last=ts;ctx.clearRect(0,0,width,height);for(const p of points){p.x+=Math.sin(ts*.00016+p.phase)*.13*delta;p.y-=p.v*delta;if(p.y<0){p.y=height;p.x=Math.random()*width}ctx.fillStyle='rgba('+p.c+','+(p.a*(.74+.26*Math.sin(ts*.001+p.phase)))+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}raf=requestAnimationFrame(animate)}
function applyMotion(){document.body.classList.toggle('motion-off',!motion);if(motionButton){motionButton.setAttribute('aria-pressed',String(motion));motionButton.textContent=motion?'Efektler: Açık':'Efektler: Kapalı'}cancelAnimationFrame(raf);last=0;if(motion&&ctx){resize();raf=requestAnimationFrame(animate)}else ctx?.clearRect(0,0,width,height);setAuto();if(!motion)qa('.reveal').forEach(x=>x.classList.add('visible'))}
motionButton?.addEventListener('click',()=>{motion=!motion;try{localStorage.setItem('castro-motion',motion?'on':'off')}catch{}applyMotion()});
window.addEventListener('resize',()=>{if(motion)resize()},{passive:true});applyMotion();
const nav=q('.nav'),toggle=q('.menu-toggle');
function closeMenu(){if(!nav||!toggle)return;nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menü ☰'}
if(toggle&&nav){toggle.addEventListener('click',()=>{const on=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(on));toggle.textContent=on?'Kapat ×':'Menü ☰'});qa('a',nav).forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})}
const progress=q('.progress span'),top=q('.to-top'),sections=qa('main > section[id]'),links=qa('.nav a');
function scrollUpdate(){const max=document.documentElement.scrollHeight-innerHeight;const curr=window.scrollY;if(progress)progress.style.width=(max>0?Math.min(100,curr/max*100):0)+'%';if(top)top.classList.toggle('show',curr>innerHeight*.65);let active=sections[0]?.id;for(const s of sections){if(s.getBoundingClientRect().top<=150)active=s.id}links.forEach(a=>{if(a.getAttribute('href')==='#'+active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
window.addEventListener('scroll',scrollUpdate,{passive:true});window.addEventListener('resize',scrollUpdate);scrollUpdate();
if('IntersectionObserver' in window&&motion){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.04,rootMargin:'0px 0px 60px 0px'});document.documentElement.classList.add('js');qa('.reveal').forEach(x=>observer.observe(x))}else qa('.reveal').forEach(x=>x.classList.add('visible'));
function wireTabs(list){const tabs=qa('[role=tab]',list);function select(index,focus=false){tabs.forEach((t,i)=>{const selected=i===index;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;const panel=document.getElementById(t.getAttribute('aria-controls'));if(panel)panel.hidden=!selected});if(focus)tabs[index]?.focus();scrollUpdate()}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(i));t.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();select(j,true)})});return select}
qa('[role=tablist]').forEach(wireTabs);
qa('[data-division-link]').forEach(a=>a.addEventListener('click',()=>{const target=q('[data-division-tab="'+a.dataset.divisionLink+'"]');target?.click()}))
function followDivisionHash(){if(!location.hash.startsWith('#panel-'))return;const id=location.hash.slice(7);const tab=qa('[data-division-tab]').find(t=>t.dataset.divisionTab===id);if(tab){tab.click();document.getElementById('divizyonlar')?.scrollIntoView({block:'start',behavior:'auto'})}}
window.addEventListener('hashchange',followDivisionHash);followDivisionHash();

const before=new WeakMap();
function openModal(d,from){if(!d)return;before.set(d,from);if(d.showModal){if(!d.open)d.showModal();q('[data-close]',d)?.focus()}}
qa('[data-profile]').forEach(b=>b.addEventListener('click',()=>openModal(document.getElementById(b.dataset.profile),b)));
qa('dialog:not(.archive-modal)').forEach(d=>{q('[data-close]',d)?.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>before.get(d)?.focus())});
const read=q('#read-story'),story=q('#story-frame'),iframe=q('#story-reader');
function closeStory(){if(story&&read){story.hidden=true;read.setAttribute('aria-expanded','false');read.textContent='Hikâyeyi burada oku →'}}
if(read&&story&&iframe){read.addEventListener('click',()=>{if(!story.hidden){closeStory();return}story.hidden=false;read.setAttribute('aria-expanded','true');read.textContent='Okuma alanını kapat ×';if(!iframe.getAttribute('src'))iframe.src=iframe.dataset.src;story.scrollIntoView({behavior:motion?'smooth':'auto',block:'start'})});q('#close-story')?.addEventListener('click',()=>{closeStory();read.focus()})}
const pictures=qa('.gallery button'),filters=qa('[data-filter]'),lightbox=q('#lightbox'),lightImg=q('#lightbox-image'),caption=q('#lightbox-caption');
let visible=pictures.slice(),current=0;
function displayImage(i){if(!visible.length||!lightImg||!caption)return;current=(i+visible.length)%visible.length;const item=visible[current],img=q('img',item);lightImg.src=img.src;lightImg.alt=img.alt;caption.textContent=item.dataset.caption+' • '+(current+1)+' / '+visible.length}
filters.forEach(b=>b.addEventListener('click',()=>{const category=b.dataset.filter;filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)));pictures.forEach(p=>p.hidden=category!=='all'&&category!==p.dataset.category);visible=pictures.filter(p=>!p.hidden);scrollUpdate()}));pictures.forEach(p=>p.addEventListener('click',()=>{visible=pictures.filter(x=>!x.hidden);displayImage(visible.indexOf(p));openModal(lightbox,p)}));
q('#prev-image')?.addEventListener('click',()=>displayImage(current-1));q('#next-image')?.addEventListener('click',()=>displayImage(current+1));lightbox?.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();displayImage(current-1)}if(e.key==='ArrowRight'){e.preventDefault();displayImage(current+1)}});
const dock=q('#audio-dock'),dockPlay=q('#dock-play'),dockTrack=q('#dock-track'),dockAlbum=q('#dock-album'),volume=q('#dock-volume'),audioButtons=qa('[data-audio]'),seek=q('#dock-seek'),dockTime=q('#dock-time');
let audio,activeKey=null,activeSource=null;
function keyOf(btn){return btn.dataset.divisionAudio||btn.dataset.track}
function sourceOf(btn){const title=globalThis.CASTRO_MUSIC_TITLES?.[keyOf(btn)];return {url:btn.dataset.audio,title:typeof title==='string'&&title.trim()?title:btn.dataset.track}}
audioButtons.forEach(b=>{const l=q('.track-label',b);if(l){l.textContent=sourceOf(b).title+' · MP3';l.title=l.textContent}});
function syncAudio(){const isPlaying=audio&&!audio.paused;audioButtons.forEach(b=>{const on=keyOf(b)===activeKey&&isPlaying;b.classList.toggle('playing',!!on);b.setAttribute('aria-pressed',String(!!on));const symbol=q('.play-symbol',b);if(symbol)symbol.textContent=on?'Ⅱ':'▶'});if(dockPlay){dockPlay.textContent=isPlaying?'Ⅱ':'▶';dockPlay.setAttribute('aria-label',isPlaying?'Müziği duraklat':'Müziği oynat')}}
function syncSeek(){if(!audio||!seek||!dockTime)return;const t=Number.isFinite(audio.currentTime)?audio.currentTime:0,d=Number.isFinite(audio.duration)?audio.duration:0;seek.value=d?String(t/d*100):'0';seek.disabled=!d;const fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');dockTime.textContent=fmt(t)+(d?' / '+fmt(d):'')}
function ensureAudio(){if(audio)return;audio=new Audio();audio.loop=true;audio.volume=Number(volume?.value||.45);['play','pause','ended'].forEach(e=>audio.addEventListener(e,syncAudio));['timeupdate','loadedmetadata','durationchange'].forEach(e=>audio.addEventListener(e,syncSeek));audio.addEventListener('error',()=>{if(dockAlbum)dockAlbum.textContent='Müzik dosyası şu anda açılamıyor.';syncAudio()})}
async function play(){try{await audio.play()}catch{if(dockAlbum)dockAlbum.textContent='Ses oynatılamadı. Oynat düğmesine tekrar dokun.'}syncAudio()}
function toggleSound(btn,force=false){if(!dock)return;ensureAudio();const key=keyOf(btn),src=sourceOf(btn);dock.hidden=false;if(!force&&activeKey===key&&activeSource===src.url){if(audio.paused)play();else audio.pause();return}audio.pause();activeKey=key;activeSource=src.url;audio.src=src.url;dockTrack.textContent=src.title;dockAlbum.textContent=btn.dataset.album+' / MP3';syncSeek();play()}
audioButtons.forEach(b=>{b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>toggleSound(b))});dockPlay?.addEventListener('click',()=>{if(!audio)return;if(audio.paused)play();else audio.pause()});volume?.addEventListener('input',()=>{if(audio)audio.volume=Number(volume.value)});seek?.addEventListener('input',()=>{if(audio&&Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(seek.value)/100});q('#dock-close')?.addEventListener('click',()=>{audio?.pause();dock.hidden=true;syncAudio()});
qa('details').forEach(d=>d.addEventListener('toggle',scrollUpdate));
})();
