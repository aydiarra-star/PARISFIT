// Diagnose, do not modify: locate per-bone motion peaks and report shoulder-girdle track coverage.
// Uses the original GLB and the isolated coach lab. No generated clip is written or activated.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage();
    const diagnostics = { pageErrors: [], consoleErrors: [], failedRequests: [], served: [] };
    page.on('pageerror', error => diagnostics.pageErrors.push(error.stack || error.message));
    page.on('console', message => {
      if (message.type() === 'error') diagnostics.consoleErrors.push(message.text());
    });
    page.on('requestfailed', request => diagnostics.failedRequests.push({
      url: request.url(), error: request.failure()?.errorText || 'unknown'
    }));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      const name = url.pathname.slice(1);
      const allowed = name === 'tools/motion-review/coach-lab-review.html' ||
        name === 'assets/coach/coach.glb' ||
        name.startsWith('vendor/three/');
      if (!allowed) {
        diagnostics.failedRequests.push({ url: route.request().url(), error: 'blocked by diagnostic allowlist' });
        return route.abort();
      }
      try {
        const body = fs.readFileSync(name);
        diagnostics.served.push({ path: name, bytes: body.length });
        return route.fulfill({
          body,
          contentType: name.endsWith('.js') ? 'text/javascript' :
            name.endsWith('.html') ? 'text/html' : 'application/octet-stream'
        });
      } catch (error) {
        diagnostics.failedRequests.push({ url: route.request().url(), error: error.message });
        return route.abort();
      }
    });
    await page.goto('http://motion.internal/tools/motion-review/coach-lab-review.html?once=1', { waitUntil: 'load' });
    try {
      await page.waitForFunction(() => window.ready === true, { timeout: 45000 });
    } catch (error) {
      const state = await page.evaluate(() => ({
        ready: window.ready === true,
        hasLab: !!window.lab,
        title: document.title,
        body: document.body?.innerText?.slice(0, 1000)
      })).catch(e => ({ evaluationError: e.message }));
      console.error('COACH_LAB_BOOT_FAILURE', JSON.stringify({ state, diagnostics }, null, 2));
      throw new Error('Coach lab did not initialize; see COACH_LAB_BOOT_FAILURE above. ' + error.message);
    }
    const report = await page.evaluate(() => {
      const criticalWindows = {
        jumpingjacks: [['Bip01_L_UpperArm',0.98],['Bip01_L_Forearm',0.98],['Bip01_R_UpperArm',0.98],['Bip01_R_Calf',2.85]],
        mountainclimber: [['Bip01_L_Thigh',0.05],['Bip01_L_Calf',0.05],['Bip01_R_Thigh',2.05],['Bip01_R_Calf',2.05]],
        fentes: [['Bip01_R_Thigh',0.05],['Bip01_R_Calf',0.05],['Bip01_R_Foot',0.25],['Bip01_L_Calf',5.05]],
        etirementdos: [['Bip01_L_Forearm',1.45],['Bip01_R_Forearm',1.45]],
        mobiliteepaules: [['Bip01_L_Clavicle',1.5],['Bip01_R_Clavicle',1.5],['Bip01_L_UpperArm',3],['Bip01_R_UpperArm',3],['Bip01_L_Forearm',3],['Bip01_R_Forearm',3]],
        squat: [['Bip01_L_Thigh',2.5],['Bip01_L_Calf',2.5],['Bip01_L_Forearm',1.25],['Bip01_R_Forearm',1.25]],
        pompes: [['Bip01_L_UpperArm',2.5],['Bip01_R_UpperArm',2.5],['Bip01_L_Forearm',2.5],['Bip01_R_Forearm',2.5]]
      };
      const criticalTrackWindows = Object.fromEntries(Object.entries(criticalWindows).map(([exercise,items]) => {
        lab.select(exercise);
        return [exercise, items.map(([bone,time]) => ({bone,time,keys:lab.trackWindow(exercise,bone,time,.14)}))];
      }));
      const output = [];
      const trackSummary = lab.clips.map(clip => ({ exercise: clip.name, tracks: lab.tracks(clip.name) }));
      lab.select('mobiliteepaules');
      const shoulderPose = lab.skeleton(0);
      const shoulderRigHierarchy = Object.entries(shoulderPose)
        .filter(([name]) => /Clavicle|Scapula|Shoulder|Spine|UpperArm|Forearm/i.test(name))
        .map(([name, joint]) => ({ name, parent: joint.parent }));
      const shoulderTrackCoverage = trackSummary
        .filter(clip => clip.exercise === 'mobiliteepaules')
        .flatMap(clip => clip.tracks)
        .filter(track => /Clavicle|Scapula|Shoulder|Spine|UpperArm|Forearm/i.test(track.name));
      for (const clip of lab.clips) {
        for (const hz of [60, 120, 240]) {
          lab.select(clip.name);
          const dt = 1 / hz;
          const count = Math.round(clip.duration * hz);
          let previous = null;
          let previousVelocity = null;
          let previousAngularVelocity = null;
          const peaks = new Map();
          const angularRateChangePeaks = new Map();
          for (let frame = 0; frame <= count; frame++) {
            const time = Math.min(frame * dt, clip.duration);
            const current = lab.skeleton(time);
            if (previous) {
              const velocity = {};
              for (const [name, joint] of Object.entries(current)) {
                const before = previous[name].position;
                velocity[name] = joint.position.map((value, axis) => (value - before[axis]) / dt);
              }
              const angularVelocity = {};
              for (const [name, joint] of Object.entries(current)) {
                const a = previous[name].quaternion;
                const b = joint.quaternion;
                const dot = Math.min(1, Math.abs(a.reduce((sum, value, i) => sum + value * b[i], 0)));
                angularVelocity[name] = 2 * Math.acos(dot) / dt;
              }
              if (previousVelocity) {
                for (const [name, vector] of Object.entries(velocity)) {
                  const prior = previousVelocity[name];
                  const acceleration = Math.hypot(...vector.map((value, axis) => (value - prior[axis]) / dt));
                  const entry = peaks.get(name) || { bone: name, peak: 0, time: 0 };
                  if (acceleration > entry.peak) {
                    entry.peak = acceleration;
                    entry.time = time;
                  }
                  peaks.set(name, entry);
                  const angularRateChange = Math.abs(angularVelocity[name] - previousAngularVelocity[name]) / dt;
                  const angularEntry = angularRateChangePeaks.get(name) || { bone: name, peak: 0, time: 0 };
                  if (angularRateChange > angularEntry.peak) {
                    angularEntry.peak = angularRateChange;
                    angularEntry.time = time;
                  }
                  angularRateChangePeaks.set(name, angularEntry);
                }
              }
              previousAngularVelocity = angularVelocity;
              previousVelocity = velocity;
            }
            previous = current;
          }
          const ranked = [...peaks.values()].sort((a, b) => b.peak - a.peak);
          const bodyPattern = /^Bip01_(?:Pelvis|Spine\d*|Neck|Head|[LR]_(?:Thigh|Calf|Foot|Toe\d*|Clavicle|UpperArm|Forearm|Hand))$/;
          const bodyJointPeaks = ranked.filter(item => bodyPattern.test(item.bone)).slice(0, 20);
          const bodyAngularRateChangePeaks = [...angularRateChangePeaks.values()].filter(item => bodyPattern.test(item.bone)).sort((a, b) => b.peak - a.peak).slice(0, 20);
          output.push({
            exercise: clip.name,
            duration: clip.duration,
            sampleHz: hz,
            highestJointPeaks: ranked.slice(0, 20),
            bodyJointPeaks,
            bodyAngularRateChangePeaks
          });
        }
      }
      return { samples: output, trackSummary, criticalTrackWindows, shoulderRigHierarchy, shoulderTrackCoverage };
    });
    const target = 'docs/development/motion-review/joint-diagnostics.json';
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify({
      method: 'World-space bone-origin linear acceleration and change in quaternion-derived angular rate; finite differences; 60, 120 and 240 Hz; diagnostic only, not a safety or biomechanical metric.',
      source: 'Original coach.glb; no candidate loaded or changed.',
      servedAssets: diagnostics.served,
      exercises: report.samples,
      trackSummary: report.trackSummary,
      criticalTrackWindows: report.criticalTrackWindows,
      shoulderRigHierarchy: report.shoulderRigHierarchy,
      shoulderTrackCoverage: report.shoulderTrackCoverage
    }, null, 2));
    console.log('COACH_DIAGNOSTICS_OK', JSON.stringify({
      assetsServed: diagnostics.served.length,
      exercises: report.samples.length / 3,
      samples: report.samples.length,
      tracks: report.trackSummary.reduce((n, clip) => n + clip.tracks.length, 0)
    }));
    for (const item of report.samples.filter(x => x.exercise.toLowerCase().includes('jump'))) {
      console.log(JSON.stringify(item));
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
