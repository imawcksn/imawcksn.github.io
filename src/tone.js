// The menu has no background. Each word in it is dark or light, whichever reads better on what lies behind it: a sheet of the page, or the picture itself.
// What scrolls up on a sheet fades into the sheet's own colour just before it reaches the menu, so the two never run through each other.
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
export const lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b);
// how well a word reads on a few spots behind it; more than 5 to 1 gains nothing
const reads=(spots,f)=>spots.reduce((a,l)=>a+Math.min(5,f(l)),0)/spots.length,LIGHT=l=>1.05/(l+.05),DARK=l=>(l+.05)/.0568;
export function tones(nav){
  let words=[],over=[],walls=[],most=true,wide=0,band=0,cut='',under=null;const at=e=>{let x=0,y=0,w=e.offsetWidth,h=e.offsetHeight;while(e){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x0:x,x1:x+w,top:y,bottom:y+h}};
  return{
    measure(w){words=[...nav.querySelectorAll('.where,.hear,ul a,.lang a:not([aria-current])')].flatMap(el=>{const r=el.getBoundingClientRect();if(!r.width||w<960&&el.closest('ul')){el.classList.remove('light');return[]}
        // the icon cannot be cut in two colours like a word, so only what lies behind its middle counts
        const i=el.matches('.hear')?r.width/2:8;return[{el,left:r.left,x0:r.left+i,x1:r.right-i,y:(r.top+r.bottom)/2,light:el.classList.contains('light'),cut:''}]});
      wide=document.documentElement.clientWidth;band=parseFloat(getComputedStyle(nav,'::before').height);under=null;cut='';
      // in the order they are stacked: what comes later lies on top
      over=[...document.querySelectorAll('.roof,.fl,.t,.hello,.sheet,.write,footer')].flatMap(el=>{const k=getComputedStyle(el),c=k.backgroundColor,v=c.match(/[\d.]+/g).map(Number);return v[3]===0?[]:[{...at(el),c,r:parseFloat(k.borderTopLeftRadius)||0,l:lum(...v)}]});
      // words that stand on the wall in the picture have no sheet to fade into; where they reach under the menu they fade themselves
      const x0=Math.min(...words.map(q=>q.x0));for(const o of walls)o.el.style.webkitMaskImage='';
      walls=w<960?[]:[...document.querySelectorAll('.roof,.fl .t')].flatMap(el=>{const k=at(el);return k.x1>x0&&/, 0\)$/.test(getComputedStyle(el.closest('.roof,.fl')).backgroundColor)?[{...k,el,cut:''}]:[]})},
    // s: how far the page has scrolled, seen(x0,x1): how bright the picture is there
    update(s,seen){let n=0,top=null,most0=0;const here=over.filter(o=>o.top-s<band&&o.bottom-s>0);
      for(const q of words){const o=here.findLast(o=>o.top-s<=q.y&&o.bottom-s>=q.y&&o.x0<q.x1&&o.x1>q.x0),l=[];let cut='';
        if(!o)l.push(...seen(q.x0,q.x1));else{l.push(o.l);
          // a word that lies across the edge of a sheet changes colour right on that edge
          const first=o.x0<=q.x0,e=first?o.x1:o.x0;if(e>q.x0&&e<q.x1){const p=first?seen(e,q.x1):seen(q.x0,e),a=reads(l,LIGHT)>reads(l,DARK),b=p.length?reads(p,LIGHT)>reads(p,DARK):a;if(a!==b)cut=`linear-gradient(90deg,${(first?a:b)?'#fff':'#12141a'} ${(e-q.left).toFixed(1)}px,${(first?b:a)?'#fff':'#12141a'} 0)`}}
        if(cut!==q.cut){q.cut=cut;q.el.classList.toggle('split',!!cut);q.el.style.backgroundImage=cut}
        // a word stays as it is, and goes with the others, unless the change is a clear gain
        if(l.length&&(reads(l,LIGHT)+(q.light?.4:-.3)+(most?.5:-.5)>reads(l,DARK))!==q.light){q.light=!q.light;q.el.classList.toggle('light',q.light)}n+=q.light}
      if(words.length&&(n*2>words.length)!==most||!nav.dataset.tone){most=n*2>words.length;nav.dataset.tone=most?'light':'dark'}
      for(const o of walls){const y=o.top-s,c=y<band&&o.bottom>s?`linear-gradient(#0000 ${(.62*band-y).toFixed(1)}px,#000 ${(band-y).toFixed(1)}px)`:'';if(c!==o.cut)o.el.style.webkitMaskImage=o.cut=c}
      // the fade covers the sheet under the menu, and nothing beside it
      for(const o of here){const k=Math.min(o.bottom-s,band)-Math.max(o.top-s,0);if(k>=most0){most0=k;top=o}}
      if(top!==under){if(!top!==!under)nav.classList.toggle('over',!!top);if(top)nav.style.setProperty('--under',top.c);under=top}
      if(top){const c=`inset(${Math.max(top.top-s,-60).toFixed(1)}px ${(wide-top.x1).toFixed(1)}px ${Math.max(band-top.bottom+s,-60).toFixed(1)}px ${top.x0.toFixed(1)}px round ${top.r}px)`;if(c!==cut)nav.style.setProperty('--cut',cut=c)}}}}
