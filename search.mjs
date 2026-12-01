import {moves,multiply} from './cube.mjs';
import {T,second,orient,rank,slice,lower1,lower2} from './tables.mjs';
const next=Array.from({length:7},(_,last)=>Array.from({length:18},(_,m)=>m).filter(m=>{
  const f=Math.floor(m/3); return last===6||(f!==last&&f!==last-3);
}));
const next2=next.map(a=>a.map(m=>second.indexOf(m)).filter(j=>j>=0));
const inSecond=new Set(second);
export function simplify(path) {
  const out=[];
  for(const m of path) {
    const face=Math.floor(m/3), prev=out.at(-1);
    if(prev!==undefined&&Math.floor(prev/3)===face) {
      out.pop(); const power=((prev%3+1)+(m%3+1))%4;
      if(power) out.push(face*3+power-1);
    } else out.push(m);
  }
  return out;
}

// Return the shortest solution encountered within a fixed amount of work.
export function search(cube,ceiling,budget,first=false,phase2Limit=13) {
  const path=new Int8Array(40);
  let best=null, bound=ceiling+1, spent=0, halted=false;
  const t0=orient(cube.co,3), f0=orient(cube.eo,2), s0=slice(cube.ep);
  function phase2(c,e,s,left,depth,last) {
    if(++spent>budget) { halted=true; return false; }
    if(lower2(c,e,s)>left) return false;
    if(left===0) return c===0&&e===0&&s===0;
    const cc=c*10, ee=e*10, ss=s*10;
    for(const j of next2[last]) {
      const nc=T.corner[cc+j], ne=T.edge[ee+j], ns=T.middle[ss+j];
      if(lower2(nc,ne,ns)>=left) continue;
      const m=second[j]; path[depth]=m;
      if(phase2(nc,ne,ns,left-1,depth+1,Math.floor(m/3))) return true;
      if(halted) return false;
    }
    return false;
  }
  function endpoint(depth,last) {
    let c=cube;
    for(let i=0;i<depth;i++) c=multiply(c,moves[path[i]]);
    const cp=rank(c.cp), ep=rank(c.ep.slice(0,8)), sp=rank(c.ep.slice(8).map(x=>x-8));
    const low=lower2(cp,ep,sp), high=Math.min(phase2Limit,bound-depth-1);
    for(let d=low;d<=high;d++) {
      if(phase2(cp,ep,sp,d,depth,last)) {
        bound=depth+d; best=Array.from(path.subarray(0,bound));
        if(first||bound<=14) halted=true;
        return;
      }
      if(halted) return;
    }
  }
  function phase1(t,f,s,left,depth,last) {
    if(++spent>budget) { halted=true; return; }
    if(lower1(t,f,s)>left) return;
    if(left===0) {
      if(t===0&&f===0&&s===0&&(depth===0||!inSecond.has(path[depth-1]))) endpoint(depth,last);
      return;
    }
    // Enter phase two at the first subgroup hit. Paths staying inside the
    // subgroup can be represented by the phase-two continuation.
    if(t===0&&f===0&&s===0&&left<5) return;
    const tt=t*18, ff=f*18, ss=s*18;
    for(const m of next[last]) {
      const nt=T.twist[tt+m], nf=T.flip[ff+m], ns=T.slice[ss+m];
      if(lower1(nt,nf,ns)>=left) continue;
      path[depth]=m;
      phase1(nt,nf,ns,left-1,depth+1,Math.floor(m/3));
      if(halted) return;
    }
  }
  for(let d=lower1(t0,f0,s0);d<=12&&d<bound&&!halted;d++) phase1(t0,f0,s0,d,0,6);
  return {path:best,nodes:spent};
}
