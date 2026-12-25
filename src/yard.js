import {load} from './load.js';
onmessage=e=>{const P=load(e.data);postMessage(P,Object.values(P.b).flatMap(k=>Object.values(k).map(a=>a.buffer)))};
