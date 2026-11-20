import puppeteer from '../node_modules/.pnpm/puppeteer-core@24.43.1_supports-color@5.5.0/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {writeFileSync,readFileSync} from 'node:fs';
const out=decodeURIComponent(new URL('./',import.meta.url).pathname);
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const p=await b.newPage(); const r={}; let mode='abort'; let posts=[];
await p.setRequestInterception(true);
p.on('request',q=>{
 if(q.method()==='POST') { posts.push({url:q.url(),method:q.method(),body:q.postData()}); if(mode==='success')q.respond({status:303,headers:{location:'http://127.0.0.1:4322/contact/thank-you/'}}); else if(mode==='failure')q.respond({status:503,contentType:'text/html',body:'<h1>Simulated endpoint unavailable</h1>'}); else q.abort(); }
 else if(!['127.0.0.1','localhost'].includes(new URL(q.url()).hostname)) q.abort(); else q.continue();
});
const go=async(path='/contact/?tour=aksuu-traverse')=>{await p.goto('http://127.0.0.1:4322'+path,{waitUntil:'networkidle0'});};
const fill=async()=>{await p.type('#enq-name','Audit Test');await p.type('#enq-email','audit@example.invalid');await p.$eval('[data-started-at]',e=>e.value=String(Date.now()-5000));};
try {
 await p.setViewport({width:390,height:844});await go();
 r.preselect=await p.$eval('#enq-tour',e=>e.value);
 r.langLink=await p.$eval('header a[hreflang="ru"]',e=>e.getAttribute('href'));
 await p.click('[data-submit]');
 r.required=await p.evaluate(()=>({focused:document.activeElement.id,invalid:[...document.querySelectorAll('[aria-invalid=true]')].map(e=>e.id),summary:document.querySelector('[data-error-summary]').innerText}));
 await p.screenshot({path:out+'screenshots/form-errors-390.png',fullPage:true});
 await go();await fill();
 r.fields=await p.$$eval('input,select,textarea',els=>els.map(e=>({name:e.name,type:e.type})));
 await p.$eval('#enq-travellers',e=>e.value='0');
 await p.evaluate(()=>document.addEventListener('submit',e=>{window.auditWouldSubmit=!e.defaultPrevented;e.preventDefault();}));
 await p.click('[data-submit]');
 r.invalidTravellers=await p.evaluate(()=>({wouldSubmit:window.auditWouldSubmit,value:document.querySelector('#enq-travellers').value,disabled:document.querySelector('[data-submit]').disabled,invalid:document.querySelector('#enq-travellers').getAttribute('aria-invalid')}));
 await go();await fill();mode='success';
 await Promise.all([p.waitForNavigation({waitUntil:'networkidle0'}),p.click('[data-submit]')]);
 r.success={url:p.url(),posts:posts.slice()};
 await p.goBack({waitUntil:'networkidle0'});
 r.backAfterSuccess=await p.evaluate(()=>({url:location.href,disabled:document.querySelector('[data-submit]')?.disabled,label:document.querySelector('[data-submit]')?.textContent}));
 await go();await fill();mode='failure';
 await Promise.all([p.waitForNavigation({waitUntil:'networkidle0'}),p.click('[data-submit]')]);
 r.failure={url:p.url(),text:await p.$eval('body',e=>e.innerText)};
 await p.goBack({waitUntil:'networkidle0'});
 r.backAfterFailure=await p.evaluate(()=>({url:location.href,disabled:document.querySelector('[data-submit]')?.disabled,name:document.querySelector('#enq-name')?.value}));
 await p.setJavaScriptEnabled(false);await go();r.noJs=await p.evaluate(()=>({action:document.querySelector('form').action,novalidate:document.querySelector('form').noValidate,required:document.querySelectorAll('[required]').length,preselect:document.querySelector('#enq-tour').value}));
 await p.setJavaScriptEnabled(true);
 for(const theme of ['light','dark']) {
  await p.evaluateOnNewDocument(t=>localStorage.setItem('theme',t),theme);
  for(const width of [390,1440]) {await p.setViewport({width,height:900});for(const path of ['/','/tours/trekking/aksuu-traverse/','/about/','/contact/','/destinations/kel-suu/']){
   await go(path);await p.screenshot({path:out+`screenshots/viewport-${path.replaceAll('/','_')}-${width}-${theme}.png`});
   if(path==='/tours/trekking/aksuu-traverse/'&&width===390){await p.$eval('#departures',e=>e.scrollIntoView()).catch(()=>{});await p.screenshot({path:out+`screenshots/departures-${theme}-390.png`});}
  }}
 }
 await p.setViewport({width:390,height:844});await go('/destinations/kel-suu/');
 const gallery=await p.$('[data-gallery-open]');r.gallerySelectorFound=!!gallery;
 r.galleryLinks=await p.$$eval('a',es=>es.filter(e=>e.href.includes('_astro')&&e.querySelector('img')).map(e=>({href:e.href,attrs:e.outerHTML.slice(0,350)})).slice(0,2));
 // Native keyboard focus, zoom/reflow and reduced motion on the configured form.
 await go('/contact/');await p.keyboard.press('Tab');r.firstTab=await p.evaluate(()=>({text:document.activeElement.textContent.trim(),href:document.activeElement.getAttribute('href'),outline:getComputedStyle(document.activeElement).outline}));
 await p.addStyleTag({content:'html{font-size:200% !important}'});r.text200=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));await p.screenshot({path:out+'screenshots/contact-text200-390.png',fullPage:true});
 await p.setViewport({width:320,height:900});await go('/contact/');r.reflow320=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
 r.posts=posts;
}finally{writeFileSync(out+'journeys.json',JSON.stringify(r,null,2));await b.close();}
