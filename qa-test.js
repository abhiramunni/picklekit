const fs=require('fs');const {JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/picklekit/',pretendToBeVisual:true,beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));w.HTMLElement.prototype.scrollIntoView=function(){};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const fire=el=>el.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
// default mango 2kg medium: salt200 oil500 jars5 yield2.3
ok($('outSalt').textContent==='200 g','salt '+$('outSalt').textContent);
ok($('outOil').textContent==='500 ml','oil');
ok($('outJars').textContent==='5 jars','jars '+$('outJars').textContent);
ok($('outYield').textContent.includes('2.3 litres'),'yield');
ok($('ingRows').textContent.includes('80 g'),'chilli 80');
ok($('ingRows').textContent.includes('60 g'),'mustard 60');
ok(d.querySelectorAll('[data-recipe]').length===6,'recipes');
// lemon 1kg: salt120 oil100
d.querySelector('[data-recipe="lemon"]').click();
$('kg').value='1';fire($('kg'));
ok($('outSalt').textContent==='120 g','lemon salt '+$('outSalt').textContent);
ok($('outOil').textContent==='100 ml','lemon oil');
ok($('scaleTitle').textContent.includes('Lemon'),'lemon title');
// heat extra on mango 2kg: chilli 40*2*2=160
d.querySelector('[data-recipe="mango"]').click();
$('kg').value='2';$('heat').value='2';fire($('heat'));
ok($('ingRows').textContent.includes('160 g'),'extra hot chilli');
$('heat').value='1';fire($('heat'));
// salt checker defaults 100/1000=10 classic; 30 =>3 too light; 150=>15 very salty
ok($('scPct').textContent==='10.0%','sc pct');
ok($('scVerdict').textContent.includes('Classic'),'sc verdict');
$('scSalt').value='30';fire($('scSalt'));
ok($('scPct').textContent==='3.0%'&&$('scVerdict').textContent.includes('Too light'),'sc light');
$('scSalt').value='150';fire($('scSalt'));
ok($('scVerdict').textContent.includes('Very salty'),'sc salty');
$('scSalt').value='100';fire($('scSalt'));
// brine 1L 3%=30; 2L 5%=100
ok($('brineSalt').textContent==='30 g','brine '+$('brineSalt').textContent);
d.querySelector('[data-brine="5"]').click();
$('brineL').value='2';fire($('brineL'));
ok($('brineSalt').textContent==='100 g','brine 5% 2L '+$('brineSalt').textContent);
d.querySelector('[data-brine="3"]').click();$('brineL').value='1';fire($('brineL'));
// oil cover 10cm 1.5 = pi*25*1.5=117.8 ->118; 8cm 1cm=50.3->50
ok($('oilMl').textContent==='118 ml','oil cover '+$('oilMl').textContent);
$('jarDia').value='8';$('coverCm').value='1';fire($('jarDia'));
ok($('oilMl').textContent==='50 ml','oil cover 8cm '+$('oilMl').textContent);
$('jarDia').value='10';$('coverCm').value='1.5';fire($('jarDia'));
// timeline mango jarred 2026-12-28 ready 2027-01-11 useby Dec 2027
$('jarDate').value='2026-12-28';$('jarDate').dispatchEvent(new dom.window.Event('change',{bubbles:true}));
ok($('tReady').textContent.includes('11 Jan 2027'),'ready '+$('tReady').textContent);
ok($('tUseBy').textContent.includes('Dec 2027'),'useby '+$('tUseBy').textContent);
ok($('tShake').textContent.includes('4 Jan 2027'),'shake '+$('tShake').textContent);
// fridge shelf 18 months -> Jun 2028
d.querySelector('[data-store="fridge"]').click();
ok($('tUseBy').textContent.includes('Jun 2028'),'fridge useby '+$('tUseBy').textContent);
d.querySelector('[data-store="room"]').click();
// log seeds 3, ready: mango 40d ready, lemon 14d not (21), mixed 3d not (7) =>1
ok($('stJars').textContent==='3','seed jars');
ok($('stReady').textContent==='1','ready count '+$('stReady').textContent);
ok(d.querySelectorAll('#jarRows .item').length===3,'jar rows');
// add jar
$('newName').value='Amla test';$('addJar').click();
ok($('stJars').textContent==='4','add jar');
ok($('jarRows').textContent.includes('Amla test'),'add jar name');
// log batch
$('logBatch').click();
ok($('stJars').textContent==='5','log batch');
// remove samples: 5-3=2
$('removeSamples').click();
ok($('stJars').textContent==='2','remove samples '+$('stJars').textContent);
// quiz answers 1,1,1,1,2,1
const ans=[1,1,1,1,2,1];
for(let i=0;i<6;i++){d.querySelectorAll('[data-q]')[ans[i]].click();$('quizNext').click();}
ok($('quizQ').textContent.includes('6 of 6'),'quiz '+$('quizQ').textContent);
ok($('stBest').textContent.includes('6'),'quiz best');
// checklist 8, guides 6
ok(d.querySelectorAll('[data-check]').length===8,'checks');
ok(d.querySelectorAll('#guideRows details').length===6,'guides');
const cb=d.querySelector('[data-check="0"]');cb.checked=true;cb.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
ok($('checkMeta').textContent.includes('1 of 8'),'check tick '+$('checkMeta').textContent);
// intro + coach present, no emoji, persistence
ok(!!$('intro'),'intro');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace(/[\u2605\u2713]/g,'')),'no pictographic emoji');
ok(!!dom.window.localStorage.getItem('picklekit_v1'),'persisted');
ok(errors.length===0,'uncaught errors: '+errors.join(';'));
console.log(pass+'/'+(pass+fail)+' assertions passed');
process.exit(fail?1:0);
