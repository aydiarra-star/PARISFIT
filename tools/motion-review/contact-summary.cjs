const fs=require('fs');
const input='docs/development/motion-review/foot-contact-analysis.json';
const output='docs/development/motion-review/foot-contact-summary.json';
const data=JSON.parse(fs.readFileSync(input,'utf8'));
const threshold=0.006,minSamples=4,summary={method:'Exploratory contact candidates: foot-surface minimum Y <= 6 mm above the lab floor for at least 4 consecutive samples. Horizontal drift is the change in the mean tracked foot-surface vertex position from interval start to end. This is a geometric heuristic, not validated biomechanics or proof of load-bearing contact.',thresholdMeters:threshold,minimumSamples:minSamples,exercises:{}};
for(const [exercise,entry] of Object.entries(data.exercises)){
 const feet={};
 for(const side of ['L_Foot','R_Foot']){
  const rows=entry.samples,segments=[];let start=-1;
  for(let i=0;i<=rows.length;i++){
   const active=i<rows.length&&Number.isFinite(rows[i].feet[side].minY)&&rows[i].feet[side].minY<=threshold;
   if(active&&start<0)start=i;
   if(!active&&start>=0){const end=i-1,count=end-start+1;if(count>=minSamples){const a=rows[start].feet[side].centroid,b=rows[end].feet[side].centroid;const dx=b[0]-a[0],dz=b[2]-a[2];segments.push({start:rows[start].time,end:rows[end].time,duration:rows[end].time-rows[start].time,samples:count,horizontalDriftMeters:Math.hypot(dx,dz),maxSoleHeightMeters:Math.max(...rows.slice(start,end+1).map(x=>x.feet[side].minY))});}start=-1;}
  }
  feet[side]=segments;
 }
 summary.exercises[exercise]={duration:entry.duration,fps:entry.fps,feet};
}
fs.writeFileSync(output,JSON.stringify(summary,null,2));
console.log('Generated exploratory contact-candidate intervals for '+Object.keys(summary.exercises).join(', '));
