// The parts of the page that are not the drive: two languages, the videos, the address, the 30-second version.
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const words=()=>JSON.parse($('#words').textContent);
export const store=(k,v)=>{try{localStorage[k]=v}catch{}};

/* the other language is swapped in place, so the visitor keeps their spot. The link itself still works if anything is off */
const pages=new Map(),load=u=>{if(!pages.has(u))pages.set(u,fetch(u).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>new DOMParser().parseFromString(t,'text/html')));return pages.get(u)};
export function languages(before,after){
  for(const a of $$('.lang a')){a.addEventListener('pointerenter',()=>load(a.pathname).catch(()=>pages.delete(a.pathname)),{once:true});
    a.addEventListener('click',async e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(a.hasAttribute('aria-current'))return;store('lang',a.lang);
      try{const doc=await load(a.pathname);before();const mine=$$('[data-t]'),theirs=$$('[data-t]',doc),A=$$('[data-a]'),B=$$('[data-a]',doc);if(mine.length!==theirs.length||A.length!==B.length)throw 0;
        // hold the line nearest to the middle of the screen still
        let hold=null,best=1e9;for(const n of mine){if(!n.closest('main'))continue;const r=n.getBoundingClientRect();if(!r.height)continue;const d=Math.abs(r.top-innerHeight*.45);if(d<best){best=d;hold=n}}const y=hold?.getBoundingClientRect().top;
        mine.forEach((n,i)=>{n.textContent=theirs[i].textContent});A.forEach((n,i)=>{for(const k of n.dataset.a.split(' '))n.setAttribute(k,B[i].getAttribute(k))});$('#words').textContent=$('#words',doc).textContent;
        document.title=doc.title;root.lang=a.lang;$$('.lang a').forEach(q=>q===a?q.setAttribute('aria-current','true'):q.removeAttribute('aria-current'));if(document.activeElement===a&&!a.getClientRects().length)$('.lang a:not([aria-current])').focus({preventScroll:true});history.replaceState(history.state,'',a.pathname+location.hash);
        after(words());if(hold&&best<innerHeight)scrollBy(0,hold.getBoundingClientRect().top-y)}
      catch{location.href=a.pathname+location.hash}})}}

/* a video takes the place of its picture. YouTube hears nothing before the click */
export function videos(open){for(const a of $$('a.video'))a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(a.previousElementSibling){a.previousElementSibling.focus();return}const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.embed+'autoplay=1';f.title=$('b',a).textContent;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';$('.pic',a).hidden=true;a.before(f);f.focus();open()})}

export function address(say){const copy=$('[data-copy]'),label=$('[data-copy-label]');let back=0,home='';label.setAttribute('aria-live','polite');
  copy.onclick=async()=>{const w=say();if(!back)home=label.textContent;try{await navigator.clipboard.writeText($('.address').textContent);label.textContent=w.done;copy.classList.add('copied');dispatchEvent(new CustomEvent('scene',{detail:{type:'copy'}}))}catch{const r=document.createRange();r.selectNodeContents($('.address'));getSelection().removeAllRanges();getSelection().addRange(r);label.textContent=w.manual}
    clearTimeout(back);back=setTimeout(()=>{back=0;label.textContent=home;copy.classList.remove('copied')},1900)};
  return()=>{clearTimeout(back);back=0;copy.classList.remove('copied')}}

/* the 30-second version: an address of its own (#brief), so it can be sent, and the back button leaves it */
export function brief(turn){const el=$('#brief');if(!el)return{is:()=>false,sync(){}};let on=false,from=null,pushed=false;const rest=$$('main,.nav,.floors,.skip,h1');
  // the browser drops the focus itself when the address changes to a floor, so it is given once more a frame later
  const focus=n=>{n?.focus({preventScroll:true});requestAnimationFrame(()=>document.activeElement===document.body&&n?.focus({preventScroll:true}))};
  const set=v=>{if(v===on)return;on=v;root.classList.toggle('brief-on',v);rest.forEach(n=>n.inert=v);turn(v);if(v){from=document.activeElement;const h=$('h2',el);h.tabIndex=-1;focus(h);el.scrollTop=0}
    // on a phone the button that opened it is inside the closed menu
    else focus([from,$('.short'),$('.where')].find(n=>n&&n!==document.body&&n.getClientRects().length&&getComputedStyle(n).visibility==='visible'))};
  const leave=()=>{if(pushed)history.back();else{history.replaceState(null,'',location.pathname);set(false)}};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href="#brief"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();history.pushState(null,'','#brief');pushed=true;set(true)});
  $('[data-back]').onclick=leave;$('[data-print]').onclick=()=>print();addEventListener('keydown',e=>{if(on&&e.key==='Escape')leave()});
  return{is:()=>on,sync(){const v=location.hash==='#brief';if(!v)pushed=false;const was=on;set(v);return v||was}}}
