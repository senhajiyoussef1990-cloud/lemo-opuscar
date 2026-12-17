// prints the start of each line, each beat and each transition (for stills and the timeline)
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const { browser, page } = await openDemo(process.argv[2], { w: 1080, h: 1920, gl: false });
const r = await page.evaluate(async () => { const m = await import('./story.js'), s = await import('./main.js'); return { VO: m.VO, W: m.WIPES, C: m.CUES, B: m.BEATS, S: s.SUBS }; });
console.log(JSON.stringify(r)); await browser.close(); closeServer();
