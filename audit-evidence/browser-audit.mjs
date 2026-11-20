import puppeteer from '../node_modules/.pnpm/puppeteer-core@24.43.1_supports-color@5.5.0/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import { writeFileSync, readFileSync } from 'node:fs';
const out = new URL('./', import.meta.url).pathname;
const browser = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-first-run','--remote-debugging-port=9223']});
const page = await browser.newPage();
const results = {date:new Date().toISOString(),browser:await browser.version(),checks:[],errors:[]};
page.on('pageerror',e=>results.errors.push({url:page.url(),message:e.message}));
await page.setRequestInterception(true);
page.on('request',r=>{ if(r.method() !== 'GET' || !new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/)) { r.abort(); } else r.continue(); });
const paths=['/','/tours/','/tours/trekking/','/tours/trekking/aksuu-traverse/','/tours/day-trips/felt-workshop/','/destinations/','/destinations/kel-suu/','/practical/','/practical/altitude-and-acclimatisation/','/faq/','/compare/','/compare/song-kul-or-kel-suu/','/glossary/','/about/','/guesthouse/','/heritage/','/heritage/ala-kul-1998/','/contact/','/contact/thank-you/','/reviews/','/blog/','/blog/acclimatising-properly/','/404.html','/500.html','/styleguide/','/ru/','/ru/tours/','/ru/about/','/ru/practical/altitude-and-acclimatisation/','/de/tours/','/fr/contact/'];
const screenshotPaths = ['/','/tours/','/tours/trekking/aksuu-traverse/','/destinations/kel-suu/','/about/','/contact/','/de/tours/','/ru/practical/altitude-and-acclimatisation/'];
try {
 for(const width of [360,390,768,1440]) {
  await page.setViewport({width,height:900,deviceScaleFactor:1});
  for(const path of paths) {
   const response=await page.goto('http://127.0.0.1:4321'+path,{waitUntil:'networkidle0'});
   const data=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main *')].filter(x=>{let r=x.getBoundingClientRect();return r.width && (r.right>innerWidth+2||r.left< -2)&&getComputedStyle(x).position!=='absolute'}).slice(0,8).map(x=>({tag:x.tagName,cls:x.className,text:x.textContent.slice(0,100)})),images:[...document.images].filter(x=>!x.complete||!x.naturalWidth).map(x=>x.currentSrc),forms:document.querySelectorAll('form[data-enquiry-form]').length,robots:document.querySelector('meta[name=robots]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href}));
   results.checks.push({path,width,status:response.status(),...data});
   if(screenshotPaths.includes(path)&&[390,1440].includes(width)) { const name=path.replaceAll('/','_')||'home'; await page.screenshot({path:decodeURIComponent(out)+`screenshots/${name}-${width}.png`,fullPage:true}); }
   if(width===390)writeFileSync(decodeURIComponent(out)+'page-text-'+path.replaceAll('/','_')+'.txt',await page.$eval('main',e=>e.innerText));
  }
  console.log('completed width',width);
 }
 await page.setViewport({width:390,height:844});
 await page.goto('http://127.0.0.1:4321/');
 await page.focus('[data-menu-toggle]'); await page.keyboard.press('Enter');
 results.menuOpen=await page.$eval('[data-menu-panel]',x=>!x.hidden);
 await page.screenshot({path:decodeURIComponent(out)+'screenshots/mobile-menu-390.png'});
 await page.keyboard.press('Escape');
 results.menuEscape=await page.evaluate(()=>({hidden:document.querySelector('[data-menu-panel]').hidden,focus:document.activeElement?.getAttribute('data-menu-toggle')}));
 await page.goto('http://127.0.0.1:4321/tours/?category=trekking&month=7');
 results.filters=await page.evaluate(()=>({shown:document.querySelector('[data-count-shown]').textContent,category:document.querySelector('#f-category').value,month:document.querySelector('#f-month').value,ru:document.querySelector('header a[hreflang="ru"]').getAttribute('href')}));
 await page.select('#f-category','ski-touring');
 results.empty=await page.$eval('main',x=>x.innerText);
 await page.screenshot({path:decodeURIComponent(out)+'screenshots/empty-filter-390.png',fullPage:true});
 await page.click('[data-clear-all]');
 results.reset=await page.$eval('[data-count-shown]',x=>x.textContent);
 await page.setJavaScriptEnabled(false);
 await page.goto('http://127.0.0.1:4321/tours/');
 results.noJsCatalogue=await page.evaluate(()=>({cards:document.querySelectorAll('[data-tour]').length,filters:getComputedStyle(document.querySelector('[data-catalog-filters]')).display}));
 await page.goto('http://127.0.0.1:4321/tours/trekking/aksuu-traverse/');
 results.noJsTour=await page.evaluate(()=>({openDetails:document.querySelectorAll('details[open]').length,body:document.querySelector('main').innerText.length}));
 await page.setJavaScriptEnabled(true);
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await page.goto('http://127.0.0.1:4321/');
 results.reducedMotion=await page.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,animated:[...document.querySelectorAll('*')].filter(e=>parseFloat(getComputedStyle(e).animationDuration)>0.01).length}));
 await page.setViewport({width:320,height:900});
 await page.goto('http://127.0.0.1:4321/contact/');
 results.reflow320=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
} finally { writeFileSync(decodeURIComponent(out)+'browser-results.json',JSON.stringify(results,null,2)); await browser.close(); }
