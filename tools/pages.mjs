// Writes the pages from one template and content/en.json, content/id.json: / and /id/. Run by npm run build.
// The Pertamina detail page (/pertamina/, /id/pertamina/) is switched off: nobody can open it and nothing links to it. Add 'pertamina' to ON to bring back the page and its button.
import fs from 'fs';import path from 'path';import {FLOORS} from '../src/floors.js';
const SITE='https://imawcksn.github.io',MAIL='imamwicaksonosuherman@gmail.com',LANGS=['en','id'],ON=['home'];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// data-t marks text, data-a the attributes, that change with the language
const e=(tag,text,at='')=>`<${tag}${at&&' '+at} data-t>${esc(text)}</${tag}>`;
const rows=list=>`<ul class="rows">${list.map(r=>Array.isArray(r)?`<li>${e('b',r[0])}${e('span',r[1])}</li>`:e('li',r)).join('')}</ul>`;
const facts=list=>`<dl class="facts">${list.map(([a,b])=>`<div>${e('dt',a)}${e('dd',b)}</div>`).join('')}</dl>`;
const sheet=(o,body)=>`<div class="stop ${o.side}" data-cam="${o.cam}"${o.id?` id="${o.id}"`:''}><article class="sheet ${o.colour}"${o.label?` aria-labelledby="${o.label}"`:''}>${body}</article></div>`;
const demo=(name,ui,caption)=>`<figure class="demo" data-demo="${name}"><div class="ui ${name}">${ui}</div>${e('figcaption',caption)}</figure>`;
const icon=(n,at='')=>`<svg aria-hidden="true"${at&&' '+at}><use href="#i-${n}"/></svg>`;
const href=(lang,page,hash='')=>(lang==='id'?'/id/':'/')+(page==='home'?'':'pertamina/')+hash;

const defs=`<svg width="0" height="0" class="defs" aria-hidden="true" focusable="false">
<symbol id="i-out" viewBox="0 0 20 20"><path d="M7 5h8v8M15 5 5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-copy" viewBox="0 0 20 20"><path d="M7.5 7.5h8v9h-8zM4.5 12.5v-9h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-check" viewBox="0 0 20 20"><path d="m4.5 10.5 3.7 3.7 7.3-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-down" viewBox="0 0 20 20"><path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-play" viewBox="0 0 20 20"><path d="M6.5 4.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8a.8.8 0 0 0-1.2.7Z" fill="currentColor"/></symbol>
<symbol id="i-truck" viewBox="0 0 34 18"><mask id="arch"><path fill="#fff" d="M0 0h34v18H0z"/><circle cx="7" cy="14" r="3.8"/><circle cx="14" cy="14" r="3.8"/><circle cx="28" cy="14" r="3.8"/></mask><g fill="currentColor"><g mask="url(#arch)"><rect x="1" y="3" width="21" height="10" rx="4.5"/><path d="M24 13V5.5c0-.8.7-1.5 1.5-1.5h3c.6 0 1.1.3 1.3.8L32.5 9c.3.5.5 1 .5 1.6V13Z"/></g><circle cx="7" cy="14" r="2.5"/><circle cx="14" cy="14" r="2.5"/><circle cx="28" cy="14" r="2.5"/></g></symbol>
</svg>`;

const D={
inspect:t=>demo('inspect',`${e('p',t.sub.fat.sample,'class="st"')}<div class="checks" role="group" aria-label="${esc(t.sub.fat.group)}" data-a="aria-label">${t.sub.fat.checks.map((c,i)=>`<label><input type="checkbox" data-check="${i}">${e('span',c)}</label>`).join('')}</div><button type="button" class="act" data-sign disabled>${esc(t.words.inspect.sign)}</button><p class="note" data-note role="status">${esc(t.words.inspect.left[0])}</p>`,t.sub.fat.caption),
handover:t=>{const m=t.sub.moda,w=t.words.handover;return demo('handover',`<button type="button" class="net" role="switch" aria-checked="false" data-net>${e('span',m.signal)}<b data-net-label>${esc(w.off)}</b><i aria-hidden="true"></i></button><div class="pair"><table>${e('caption',m.seals)}<thead><tr>${m.head.map(h=>e('th',h,'scope="col"')).join('')}</tr></thead><tbody>${m.places.map((p,i)=>`<tr>${e('td',p)}<td>A-221${7+i}</td><td data-cell>${esc(w.unread)}</td></tr>`).join('')}</tbody></table><svg class="qr" viewBox="0 0 21 21" data-qr aria-hidden="true"></svg></div><button type="button" class="act" data-step>${esc(w.steps[0])}</button><p class="note" data-note role="status">${esc(w.start)}</p>`,m.caption)},
delivery:t=>{const m=t.sub.spbu,w=t.words.delivery;return demo('delivery',`<div class="phone">${e('b',m.phone)}<p class="st" data-phone>${esc(w.states[0])}</p><button type="button" class="act" data-step>${esc(w.steps[0])}</button></div><table>${e('caption',m.office)}<thead><tr>${m.head.map(h=>e('th',h,'scope="col"')).join('')}</tr></thead><tbody><tr data-row><td>D-2041</td><td data-web>${esc(w.states[0])}</td><td data-time>08:00</td></tr><tr><td>D-2042</td>${e('td',w.states[1])}<td>07:46</td></tr><tr><td>D-2043</td>${e('td',w.states[3])}<td>07:12</td></tr></tbody></table><div class="log"><b>API</b><ol data-log aria-live="polite"><li>GET /deliveries/D-2041 <span>200</span></li></ol></div>`,m.caption)},
track:t=>demo('track',`<svg viewBox="0 0 376 150" role="img" aria-label="${esc(t.blueray.map)}" data-a="aria-label"><path class="land" d="M186.4 81.2L166 76.5L152.5 77.3L147.2 72.6L139.6 76.8L134.5 75.7L131.3 80.5L108.9 77.7L91.6 68.2L53.1 63.8L52.7 58.2L58.6 51.5L57.4 48L50.7 49.4L37.2 42.5L9.7 43.4L8.4 40.4L13.8 36.7L18.6 42.1L24.9 29.4L29.7 30.9L32.9 15.6L38.8 7.3L44 11.8L49.4 9.3L55.9 12.7L64 11.9L68.1 15.4L76.2 14.1L77.7 8.1L89.5 10.5L93.9 16.9L101.8 20.4L109.6 18.5L117.6 23.8L121.1 20.2L127.7 20.7L134.5 29.9L137 40.4L149.9 43.7L152.8 41.4L165.4 44.7L170.7 41.9L187.8 46.5L196.8 43.9L204.5 48.5L211.7 43.2L215.5 30.4L225.1 26.8L230 28.8L232.5 36.1L241.9 38.5L246.7 35.1L256.1 41.1L265.1 41.2L270.1 46L288.2 44.5L292 56L289 56.7L297.3 59.4L294.9 69.6L315.4 79.4L324.1 76L333.9 77L343.7 72.7L356.8 78.2L359.7 81L356.3 107.1L358.1 105.1L358.9 110.3L365.8 114.6L364.7 116.9L355.9 115.6L356.6 112.7L353.5 110.7L345.6 111.6L331.5 107.5L313.2 98.1L291.6 104.4L258.1 97.2L254.4 101.5L244.1 97.6L234.2 98.1L231.9 95.3L228.6 97.1L217.2 94.7Z"/><path class="way" data-way pathLength="1"/><path class="done" data-done pathLength="1"/><g data-stops></g><g data-truck class="truck"><circle r="10"/><circle r="4.5"/></g></svg><p class="st" data-where>${esc(t.words.track.leave)}</p>${e('label',t.blueray.drag,'for="trip"')}<input id="trip" type="range" min="0" max="100" value="0" step="1"><p class="push" data-push role="status">${e('b',t.blueray.parcel)}<span>${esc(t.words.track.push[0])}</span></p>`,t.blueray.caption),
towers:t=>demo('towers',`<svg viewBox="0 0 388 176" data-map><path class="land" d="M60.6 129.8L58.5 142L49.3 151.2L46.6 162.8L39.4 165.1L39.3 160.9L34.2 151.7L29.4 151.9L24.3 157L20.9 156.4L14.3 147.6L28.5 142.6L35.3 136.5ZM112.2 105.8L118.2 101.4L125.1 90.7L131.6 87.6L133.6 73.3L139 68.8L162.9 62.8L187.4 60.4L190.4 57.4L201.6 57.4L214.6 53.2L238.6 57.4L257.4 54.4L276.3 46.1L287.3 49.7L291.4 53.6L310.2 45.4L318.9 45.1L337.4 34L350.8 39.9L363.7 36.6L374.7 43.4L374.3 47.5L343.3 74.4L334.3 76.1L324.1 82.8L307.3 83.9L299.6 87.9L295.1 88.7L282.9 103.7L249.3 108.7L225.2 123.9L214.5 123.6L195.7 131.2L186.2 130.9L162.7 140.9L150 149.3L144.2 156.2L135.4 157.7L127.8 163.5L123.5 148.1L117.3 142.2L116.4 133.3L121.8 130.5L129.1 133.2L137.6 130.4L138.8 116.7L130.6 108.5L126.7 113.9L113.6 118.1L110.9 114.1ZM183.6 21.6L187.5 16.8L192.6 15.7L186.7 32.9L183.6 34.4L176.4 29.8Z"/><path class="link" data-link/><g data-towers></g><g class="pin" data-pin tabindex="0" role="slider" aria-label="${esc(t.slash.pin)}" data-a="aria-label" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"><circle class="hit" r="24"/><path d="M0 0c-6-8-9-12-9-17a9 9 0 0 1 18 0c0 5-3 9-9 17Z"/><circle class="eye" cy="-17" r="3.4"/></g></svg><div class="read"><span class="bars" data-bars aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><p class="st" data-tower>T-01</p><p data-dist></p></div></div>`,t.slash.caption),
till:t=>demo('till',`<div class="menu" data-menu></div><div class="bill"><ul data-bill></ul><p class="sum">${e('span',t.intern.total)}<output data-total>Rp 0</output></p>${e('button',t.intern.pay,'type="button" class="act" data-pay disabled')}<p class="note" data-note role="status">${esc(t.words.till.start)}</p></div>`,t.intern.caption)};

const job=(j,i)=>`<div class="job" data-job="${i}" role="group" aria-labelledby="ask-${i}">${e('p',j.ask,`class="ask" id="ask-${i}"`)}${j.options?`<div class="opts${j.code?' code':''}">${j.options.map(([o],k)=>e('button',o,`type="button" data-pick="${k}" aria-pressed="false"`)).join('')}</div>`:`<div class="opts"><button type="button" data-do>${esc(j.button)}</button></div>`}<div class="said"><p data-say role="status"></p>${[...(j.options||[]).map(o=>o[1]),j.busy,...(j.steps||[]),j.done].filter(Boolean).map(a=>e('p',a,'aria-hidden="true"')).join('')}</div></div>`;
const floor=(i,lang,title,body)=>{const[id,h]=FLOORS[i];return`<section class="fl" id="${id}" data-floor="${i}" aria-labelledby="h-${id}" style="--tall:${h}"><img class="room" src="/assets/rooms/${lang}/${id}.webp" alt="" loading="lazy" width="1100" height="${Math.round(1100*Math.min(h,5.2)/6.4)}" data-a="src"><div class="t">${e('h3',title,`id="h-${id}"`)}${body}</div></section>`};
const contact=t=>`<section id="contact" aria-labelledby="h-contact"><div class="write">${e('h2',t.contact.title,'id="h-contact"')}${e('p',t.contact.lead)}<a class="address" href="mailto:${MAIL}">${MAIL.replace('@','<wbr>@')}</a><div class="go"><button type="button" class="btn" data-copy><span class="ico" aria-hidden="true"><svg class="i0"><use href="#i-copy"/></svg><svg class="i1"><use href="#i-check"/></svg></span>${e('span',t.contact.copy,'data-copy-label')}</button><a class="btn quiet" href="https://www.linkedin.com/in/imawcksn/">LinkedIn</a><a class="btn quiet" href="https://github.com/imawcksn">GitHub</a></div></div><footer>${e('p',t.contact.footer)}</footer></section>`;
const VIDEO={martin:['https://www.youtube.com/playlist?list=PLyqHerj_ogH2qwq2rPVx4x1EB1MN4JrvA','videoseries?list=PLyqHerj_ogH2qwq2rPVx4x1EB1MN4JrvA&amp;'],cagan:['https://www.youtube.com/watch?v=lu0a-VRkKeY','lu0a-VRkKeY?'],tan:['https://www.youtube.com/watch?v=O_zcc6Xl12g','O_zcc6Xl12g?']};

const home=(t,lang)=>`<section class="hero" id="top" aria-label="${esc(t.ui.intro)}" data-a="aria-label"><div class="hello">${e('p',t.hello)}<div class="go">${e('a',t.go[0],`class="btn" href="mailto:${MAIL}"`)}${e('a',t.go[1],'class="btn quiet" href="#do"')}</div></div></section>

<section class="lift" id="do" aria-labelledby="h-do">
<div class="roof">${e('h2',t.do,'id="h-do"')}${e('p',t.roof,'class="invite"')}</div>
${t.floors.map((f,i)=>floor(i,lang,f.title,e('p',f.text)+job(f.job,i))).join('\n')}
${floor(6,lang,t.next.title,t.next.items.map(([a,b])=>`<p>${e('b',a+'.')} ${e('span',b)}</p>`).join(''))}
</section>

<section id="pertamina" aria-labelledby="h-ppn">
${sheet({side:'right',cam:'ppn',colour:'red'},`<header><h2 id="h-ppn">Pertamina Patra Niaga</h2>${e('p',t.pertamina.meta,'class="meta"')}</header>${e('p',t.pertamina.lead)}<p class="stack">${t.pertamina.stack}</p>${ON.includes('pertamina')?e('a',t.pertamina.more,`class="btn quiet" href="${href(lang,'pertamina')}" data-a="href"`):''}`)}
</section>
<div class="ride"></div>

<section id="blueray" aria-labelledby="h-blueray">${sheet({side:'right',cam:'blueray',colour:'cobalt'},`<header><h2 id="h-blueray">Blueray Cargo</h2>${e('p',t.blueray.meta,'class="meta"')}</header>${e('p',t.blueray.lead)}<p class="stack">${t.blueray.stack}</p>${D.track(t)}`)}</section>

<section id="slash" aria-labelledby="h-slash">
${sheet({side:'left',cam:'slash',colour:'coral'},`<header><h2 id="h-slash">Slash Studio</h2>${e('p',t.slash.meta,'class="meta"')}</header>${e('p',t.slash.lead)}<p class="stack">${t.slash.stack}</p>${D.towers(t)}`)}
${sheet({side:'right',cam:'waru',colour:'sky',label:'h-intern'},`<header>${e('h3',t.intern.title,'id="h-intern"')}${e('p',t.intern.meta,'class="meta"')}</header>${e('p',t.intern.lead)}<p class="stack">${t.intern.stack}</p>${D.till(t)}`)}
</section>

<section id="code" aria-labelledby="h-code">${sheet({side:'left',cam:'code',colour:'white'},`${e('h2',t.code.title,'id="h-code"')}${e('p',t.code.lead)}<ul class="repos">${t.code.repos.map(([n,d])=>`<li><a href="https://github.com/imawcksn/${n}"><b>${n}</b>${e('span',d)}${icon('out')}</a></li>`).join('')}</ul><p>${e('a',t.code.all,'class="line" href="https://github.com/imawcksn?tab=repositories"')}</p>`)}</section>

<section id="skills" aria-labelledby="h-skills">${sheet({side:'right',cam:'skills',colour:'ink'},`${e('h2',t.skills.title,'id="h-skills"')}${facts(t.skills.facts)}${e('h3',t.skills.school)}${facts(t.skills.schools)}`)}</section>

<section id="learn" aria-labelledby="h-learn">${sheet({side:'middle',cam:'learn',colour:'white wide'},`${e('h2',t.learnTitle,'id="h-learn"')}${e('p',t.learn.lead,'class="only-js"')}<ul class="people">${t.people.map(([k,n,d])=>`<li><a class="video" href="${VIDEO[k][0]}" data-embed="${VIDEO[k][1]}"><span class="pic"><img src="/assets/videos/${k}.webp" alt="" width="640" height="360" loading="lazy"><i aria-hidden="true">${icon('play')}</i></span><b>${n}</b><span class="sr"> ${e('span',t.learn.on)}</span></a>${e('p',d)}</li>`).join('')}</ul>`)}</section>

${contact(t)}`;

const pertamina=(t,lang)=>{const s=t.sub;return`<section class="hero" id="top" aria-label="${esc(t.ui.intro)}" data-a="aria-label"><div class="hello">${e('p',s.hello)}<div class="go">${e('a',s.go[0],'class="btn" href="#fat"')}${e('a',s.go[1],`class="btn quiet" href="${href(lang,'home')}" data-a="href"`)}</div></div></section>
<section id="fat" aria-labelledby="h-fat">${sheet({side:'left',cam:'fat',colour:'yellow'},`${e('h2',s.fat.title,'id="h-fat"')}${e('p',s.fat.lead)}${rows(s.fat.rows)}${D.inspect(t)}`)}</section>
<section id="moda" aria-labelledby="h-moda">${sheet({side:'right',cam:'moda',colour:'teal'},`${e('h2',s.moda.title,'id="h-moda"')}${e('p',s.moda.lead)}${rows(s.moda.rows)}${D.handover(t)}`)}</section>
<section id="spbu" aria-labelledby="h-spbu">${sheet({side:'left',cam:'spbu',colour:'lime'},`${e('h2',s.spbu.title,'id="h-spbu"')}${e('p',s.spbu.lead)}${rows(s.spbu.rows)}${D.delivery(t)}`)}</section>
${contact(t)}`};

const brief=t=>{const b=t.brief;return`<section class="brief" id="brief" aria-labelledby="h-brief"><div class="page">
<div class="who"><img src="/assets/imam.webp" alt="" width="240" height="240" loading="lazy"><h2 id="h-brief">Imam Wicaksono Suherman</h2>${e('p',t.hello)}<p class="ways"><a href="mailto:${MAIL}">${MAIL}</a><a href="https://www.linkedin.com/in/imawcksn/">linkedin.com/in/imawcksn</a><a href="https://github.com/imawcksn">github.com/imawcksn</a></p><div class="go only-js"><button type="button" class="btn" data-back>${e('span',b.back)}</button><button type="button" class="btn quiet" data-print>${e('span',b.print)}</button></div></div>
<div class="what">${e('h3',b.work)}<ul class="roles">${b.roles.map(([d,c,r,w])=>`<li>${e('span',d,'class="when"')}<div><b>${c}</b> ${e('span',r,'class="role"')}${e('p',w)}</div></li>`).join('')}</ul><dl><div>${e('dt',b.tools)}${e('dd',b.toolsText)}</div><div>${e('dt',b.school)}${e('dd',b.schoolText)}</div></dl></div>
</div></section>`};

function page(lang,which,t){const main=which==='home',s=t.sub,title=main?t.title:s.title,about=main?t.about:s.hello,nav=main?t.nav:s.nav,other=l=>href(l,which);
return`<!doctype html>
<html lang="${lang}" data-page="${which}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${SITE}${other(lang)}">
${LANGS.map(l=>`<link rel="alternate" hreflang="${l}" href="${SITE}${other(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${other('en')}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang==='id'?'id_ID':'en_US'}">
<meta property="og:url" content="${SITE}${other(lang)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(main?t.share:s.hello)}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3a2f78">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/mona-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script>document.documentElement.classList.add('js',matchMedia('(prefers-reduced-motion:reduce)').matches?'still':'live')${lang==='en'?`;try{if(localStorage.lang==='id')location.replace('/id'+location.pathname+location.hash)}catch{}`:''}</script>
<script type="module" src="/js/main.js"></script>${main?`
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Imam Wicaksono Suherman","jobTitle":"Software Engineer","url":"${SITE}/","email":"mailto:${MAIL}","address":{"@type":"PostalAddress","addressLocality":"Jakarta","addressCountry":"ID"},"sameAs":["https://github.com/imawcksn","https://www.linkedin.com/in/imawcksn/"]}</script>`:''}
</head>
<body>
${defs}
${e('a',t.skip,`class="skip" href="${main?'#do':'#fat'}"`)}
<canvas id="sky" aria-hidden="true"></canvas>
<h1>${main?'<span>Imam</span> <span>Wicaksono</span> <span>Suherman</span>':s.h1.map(w=>e('span',w)).join(' ')}</h1>
<canvas id="city" role="img" aria-label="${esc(main?t.scene:s.scene)}" data-a="aria-label"></canvas>

<nav class="nav" aria-label="${esc(t.ui.menu)}" data-a="aria-label"><button type="button" class="where" aria-expanded="false" aria-controls="stops"><span data-now>${esc(t.ui.stops)}</span>${icon('down')}</button><ul id="stops">${nav.map(([h,n])=>`<li>${e('a',n,`href="${h}"`)}</li>`).join('')}${main?`<li class="quick">${e('a',t.brief.open,'class="short" href="#brief"')}</li>`:''}</ul><button type="button" class="hear" aria-pressed="false" aria-label="${esc(t.ui.sound)}" data-a="aria-label" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="box" d="M4 9.6v4.8h3.1l4.5 3.7V5.9L7.100 9.6Z"/><path class="w1" d="M14.800 9.300a4 4 0 0 1 0 5.400"/><path class="w2" d="M17.300 6.800a7.500 7.500 0 0 1 0 10.400"/><path class="no" d="m15.200 9.700 4.600 4.600m0-4.600-4.600 4.600"/></svg></button><div class="lang" role="group" aria-label="${esc(t.ui.language)}" data-a="aria-label">${LANGS.map(l=>`<a href="${other(l)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="true"':''}>${l.toUpperCase()}</a>`).join('')}</div>${e('a',t.ui.email,`class="mailto" href="mailto:${MAIL}"`)}<span class="route" aria-hidden="true"><i></i><svg><use href="#i-truck"/></svg></span></nav>
${main?`<nav class="floors" aria-label="${esc(t.ui.floors)}" data-a="aria-label">${FLOORS.map(([id],i)=>`<a href="#${id}"><b aria-hidden="true">${7-i}</b>${e('span',(t.floors[i]||t.next).title,'class="sr"')}${t.floors[i]?`<i class="mark">${e('span',t.ui.done,'class="sr" hidden')}</i>`:''}</a>`).join('')}<img src="/assets/imam.webp" alt="" width="240" height="240"></nav>
`:''}
<main>
${main?home(t,lang):pertamina(t,lang)}
</main>
${main?brief(t):''}
<script type="application/json" id="words">${JSON.stringify({...t.words,...(main?{inspect:undefined,handover:undefined,delivery:undefined}:{}),stops:t.ui.stops,jobs:main?t.floors.map(f=>f.job):[]}).replace(/</g,'\\u003c')}</script>
</body>
</html>
`}
for(const lang of LANGS){const t=JSON.parse(fs.readFileSync(`content/${lang}.json`,'utf8'));for(const which of ON){const f=path.join('.',href(lang,which),'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,page(lang,which,t))}}
