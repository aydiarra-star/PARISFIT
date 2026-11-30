const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const raw=fs.readFileSync('assets/coach/coach.glb');
const hash=crypto.createHash('sha256').update(raw).digest('hex');
const gltf=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
const expected=['etirementdos','fentes','gainage','jumpingjacks','mobiliteepaules','mountainclimber','pompes','squat'];
assert.deepEqual(gltf.animations.map(c=>c.name).sort(),expected);
const registry=JSON.parse(fs.readFileSync('animation-validation-registry.json','utf8'));
assert.equal(registry.assetSHA256,hash);
assert(registry.clips.every(c=>c.status==='non évaluée'&&c.reviewer===null&&c.validationDate===null&&c.report===null),'No professional approval may be fabricated');
const runtime=fs.readFileSync('coach-3d.js','utf8');
assert(runtime.includes("fetch('./assets/coach/coach-animation.glb')"));
assert(runtime.includes('actual.length!==8'));
assert(!runtime.includes('function allowed()'));
assert(!runtime.includes('function lock()'));
assert(!runtime.includes('Animation verrouillée'));
const html=fs.readFileSync('index.html','utf8');
for(const id of ['coach-stage-toggle','coach-stage-reset','coach-stage-step','coach-stage-speed','coach-stage-timeline']){
 const tag=html.split('>').find(x=>x.includes('id="'+id+'"'));
 assert(tag&&!/\sdisabled(?:\s|>|=)/.test(tag),id+' must not be hard-disabled in HTML');
}
if(fs.existsSync('.cache/public')){
 const pub=fs.readFileSync('.cache/public/assets/coach/coach-animation.glb');
 assert.equal(crypto.createHash('sha256').update(pub).digest('hex'),hash);
 const publicGltf=JSON.parse(pub.subarray(20,20+pub.readUInt32LE(12)));
 assert.deepEqual(publicGltf.animations.map(c=>c.name).sort(),expected);
 const static=fs.readFileSync('.cache/public/assets/coach/coach-static.glb');
 const staticGltf=JSON.parse(static.subarray(20,20+static.readUInt32LE(12)));
 assert(!staticGltf.animations,'Geometry-only derivative remains unchanged');
 for(const path of ['tools','docs','tests','.git','assets/coach/transitions'])assert(!fs.existsSync('.cache/public/'+path),path);
}
console.log(JSON.stringify({result:'PASS',runtime:'8 experimental clips available',clips:expected,sourceSHA256:hash,professionalStatus:'not evaluated; warning retained'}));
