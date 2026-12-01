import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {decode,view,inverse,replay,isSolved,nameOf} from './cube.mjs';
import {initialize} from './tables.mjs';
import {search,simplify} from './search.mjs';

const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
initialize();
for(const id of readdirSync(input).sort()) {
  const text=readFileSync(join(input,id,'cube.txt'),'utf8').trim();
  const original=decode(text);
  let best=null;
  for(let axis=0;axis<3;axis++) {
    const v=view(text,axis);
    for(let inv=0;inv<2;inv++) {
      if(best&&best.length<=14) break;
      const c=inv?inverse(v.cube):v.cube;
      const r=search(c,best?best.length-1:26,500000);
      if(r.path) {
        let path=r.path;
        if(inv) path=path.slice().reverse().map(m=>Math.floor(m/3)*3+2-m%3);
        path=simplify(path.map(m=>v.back[Math.floor(m/3)]*3+m%3));
        if(!isSolved(replay(original,path))) throw Error('Search replay failed');
        if(!best||path.length<best.length) best=path;
      }
    }
  }
  if(best===null) {
    // A complete first-solution pass is reserved for exceptional inputs.
    const r=search(original,30,Infinity,true,18);
    if(!r.path) throw Error('No solution found');
    best=simplify(r.path);
  }
  if(!isSolved(replay(original,best))) throw Error('Output replay failed');
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),best.map(nameOf).join(' ')+'\n');
  console.error(id+': '+best.length+' moves');
}
