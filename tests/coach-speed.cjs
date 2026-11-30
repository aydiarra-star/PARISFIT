const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),player=fs.readFileSync('coach-3d.js','utf8');
const speedControl=html.match(/<select id="coach-stage-speed">([\s\S]*?)<\/select>/)?.[1]||'';
for(const value of ['0.25','0.5','1','2','3'])assert.match(speedControl,new RegExp('value="'+value+'"'),'missing playback speed '+value);
assert.match(speedControl,/value="1" selected/,'normal speed must remain the default');
assert.match(player,/\$\('coach-stage-speed'\)\.onchange=e=>\{speed=Number\(e\.target\.value\);\}/,'speed selector must update player state');
assert.match(player,/mixer\.update\(dt\*speed\)/,'speed must scale actual animation playback time');
assert.match(player,/speed,animationAllowed/,'speed must remain observable for runtime tests');
console.log('PASS coach playback speeds: 0.25x, 0.5x, 1x, 2x and 3x are exposed and connected to playback');
