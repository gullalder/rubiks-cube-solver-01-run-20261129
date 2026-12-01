// Development-only: compare against the kit's independent model and checker.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {solved,decode,replay,turnFacelets,view,inverse,isSolved} from './cube.mjs';
const kit=resolve(process.argv[2]), out=resolve(process.argv[3]);
const dataset=process.argv[4]?resolve(process.argv[4]):join(kit,'practice');
const {Cube,parseMoves}=await import(pathToFileURL(join(kit,'program/scorer/checker/cube.mjs')));
const {points}=await import(pathToFileURL(join(kit,'program/scorer/checker/check.mjs')));
let s=solved, reference=new Cube();
for(let i=0;i<540;i++) {
  const m=(i*7+Math.floor(i/18))%18;
  s=turnFacelets(s,m); reference.turn(m);
  assert.equal(s,reference.toFacelets());
  const c=decode(s);
  for(const key of ['cp','co','ep','eo']) assert.deepEqual(c[key],reference[key]);
  assert.ok(isSolved(replay(c,[]))===reference.isSolved());
  for(let axis=0;axis<3;axis++) {
    const v=view(s,axis), m2=axis*5;
    const originalMove=v.back[Math.floor(m2/3)]*3+m2%3;
    const a=view(turnFacelets(s,originalMove),axis).cube;
    assert.deepEqual(a,replay(v.cube,[m2]));
  }
}
const manifest=JSON.parse(readFileSync(join(dataset,'reference/manifest.json'),'utf8'));
let solvedCount=0;
for(const inst of manifest.instances) {
  const text=readFileSync(join(dataset,'input',inst.id,'cube.txt'),'utf8');
  const answer=readFileSync(join(out,inst.id,'solution.txt'),'utf8');
  const path=parseMoves(answer);
  assert.ok(path!==null);
  assert.ok(Cube.fromFacelets(text.trim()).apply(path).isSolved(),inst.id);
  assert.ok(Buffer.byteLength(answer)<=1024);
  const result=points({'cube.txt':text},inst.key,{'solution.txt':answer});
  assert.ok(result.valid&&result.points>0);
  solvedCount++;
  console.log(inst.id,result.detail);
}
console.log('Independent verification: '+solvedCount+'/'+manifest.instances.length);
