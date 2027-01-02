const $=s=>document.querySelector(s),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const moon=document.querySelector('.switch').innerHTML;let dark=false;
function toggleTheme(b){dark=!dark;document.querySelector('.phone').classList.toggle('dim',dark);const img=$('#screen');if(!reduce)img.animate([{opacity:.95},{opacity:.44},{opacity:1}],{duration:380});img.src=dark?'img/home-dark.jpg':'img/home-dashboard.png';b.setAttribute('aria-label',dark?'Show light dashboard':'Show dark dashboard');b.innerHTML=dark?'☀':moon}
const examples=[
 ['Just say it.', $('#desc').textContent,'“Coffee at Bean Room for €4.50”','☕️','Coffee','Bean Room','4,50'],
 ['One tap.', 'Pay with Apple Pay and Spends logs the purchase for you.', 'Corner Market','🛒','Groceries','Corner Market','24,00'],
 ['Type it in.', 'Start with a name. Spends suggests a category as you type. You can always change it.', 'Five Guys','🍔','Eating out','Five Guys','12,50']
];
const stage=$('.stage'), ctx=$('canvas').getContext('2d');
let method=0, frame, reveal;
function play(){
  cancelAnimationFrame(frame);
  clearTimeout(reveal);
  $('#recognized').replaceChildren();
  const start=performance.now(), example=examples[method], duration=[2050,920,1120][method];
  const result=$('#result'), state=$('#state'), phrase=$('#phrase');
  result.replaceChildren();
  stage.classList.remove('thinking','matched','logged');
  state.textContent=['Listening','Apple Pay','Description'][method];
  function animate(now){
    const t=reduce?duration:Math.min(duration,now-start);
    const progress=t/duration;
    ctx.clearRect(0,0,920,180);
    if(method===0){
      const think=Math.max(0,(progress-.65)/.35);
      stage.classList.toggle('thinking',think>0 && think<1);
      if(think>0) state.textContent='Recognising';
      for(let i=0;i<51;i++){
        const x=i/50, envelope=Math.sin(Math.PI*x)**2;
        const wave=4*envelope*Math.sin(13*x-t/168)*Math.cos(6*x+t/350);
        for(let j=-6;j<=6;j++){
          const peak=Math.exp(-((j-wave)**2)*1.3);
          ctx.fillStyle=peak>.35?'rgba(255,123,59,'+(.55+.45*peak)+')':'rgba(224,225,230,'+(.16+.27*envelope)+')';
          ctx.beginPath();
          ctx.arc(460+(x-.5)*800*(1-.83*think),90+j*13*(1-.67*think),(3.7+peak*2)*(1-.69*think),0,Math.PI*2);
          ctx.fill();
        }
      }
    }else if(method===1){
      for(let i=0;i<4;i++){
        ctx.lineWidth=10;ctx.lineCap='round';ctx.strokeStyle=progress*5>i?'#ff8b55':'#333';
        ctx.beginPath();ctx.arc(390,90,25+i*24,-.71,.71);ctx.stroke();
      }
    }else{
      ctx.font='bold 54px Round';ctx.textAlign='center';ctx.fillStyle='#ff8b55';
      ctx.fillText('€ 12,50'+(progress<1?'|':''),460,108);
    }
    const count=Math.ceil(example[2].length*Math.min(1,progress*1.6));
    phrase.textContent=method===1?example[2]:example[2].slice(0,count);
    if(progress<1){frame=requestAnimationFrame(animate);return}
    stage.classList.remove('thinking');
    state.textContent=['Recognised','Payment received','Description'][method];
    if(!method){
      ctx.clearRect(0,0,920,180);
      $('#recognized').innerHTML='<span>'+example[3]+'</span><strong>'+example[5]+'</strong><b>−€ '+example[6]+'</b>';
      stage.classList.add('matched');
    }
    function showEntry(){
      if(!method) stage.classList.add('logged');
      result.innerHTML='<div class="ticket"><span class="emoji">'+example[3]+'</span><div><small>'+example[4]+'</small>'+example[5]+'</div><b>−€ '+example[6]+'</b></div>';
    }
    if(!method&&!reduce) reveal=setTimeout(showEntry,720);
    else showEntry();
  }
  animate(start);
}
$('.play').onclick=play;
function choose(selector,callback){
  const buttons=document.querySelectorAll(selector+' button');
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    callback(i);
  });
}
choose('.methods',i=>{
  method=i;
  $('#line').textContent=examples[i][0];
  $('#desc').textContent=examples[i][1];
  play();
});
function onceVisible(el,fn,threshold=.45){
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){observer.disconnect();fn()}
  },{threshold});
  observer.observe(el);
}
onceVisible(stage,play);
document.querySelectorAll('nav .wink,.last .wink').forEach(el=>onceVisible(el,()=>el.classList.add('once'),.8));

function flip(el,text){
  el.textContent=text;
  if(!reduce)el.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280});
}
choose('.periods',year=>{
  let total=0;
  document.querySelectorAll('[data-cost]').forEach(row=>{
    const amount=Number(row.dataset.cost)*(year?12:1);
    total+=amount;
    flip(row.querySelector('b'),'€'+amount);
  });
  $('#period').textContent=year?'year':'month';
  flip($('#grand'),'€'+total);
});
const goal=$('#goal'), more=$('.try');
function preview(){
  const value=Number(goal.value),left=Number(goal.max)-value;
  goal.setAttribute('aria-valuetext','€'+value+' per month');
  $('#saving').textContent='€'+value;
  $('#left').textContent='€'+left;
  $('.planner').style.setProperty('--saved',100*value/Number(goal.max)+'%');
  more.firstChild.textContent=left>=100?'What if I saved €100 more? ':'Reset savings goal ';
}
goal.oninput=preview;
more.onclick=()=>{
  goal.value=Number(goal.value)+100<=Number(goal.max)?Number(goal.value)+100:150;
  preview();
  flip($('#left'),$('#left').textContent);
};
preview();
const data=[['🍟','Eating out',130,110,'#ffa77c'],['🛍️','Shopping',96,null,'#eeeef1'],['🛒','Groceries',84,100,'#88f8b1'],['☕️','Coffee',48,null,'#eeeef1'],['🎬','Cinema',35,null,'#eeeef1']];
data.forEach(([icon,name,value,limit,color],i)=>{let b=document.createElement('button');b.className='bar';b.style.cssText='height:'+(30+value*.53)+'%;background:'+color;b.innerHTML='<span>'+icon+'</span>'+value;b.setAttribute('aria-label',name+', €'+value+' spent');b.onclick=()=>{document.querySelectorAll('.bar').forEach(c=>c.setAttribute('aria-pressed',c===b));$('#readout').textContent=name+'　€'+(limit?Math.abs(limit-value)+(limit>=value?' left':' over budget'):value+' spent')};$('.bars').append(b);if(i===2)b.click()});
if(!reduce){
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');e.target.classList.remove('wait');io.unobserve(e.target)}},{threshold:.26});
 document.querySelectorAll('.scene>div,.box,.questions>div,.questions h2,.last,.bars,.art,.profiles').forEach(e=>{e.classList.add(e.matches('.bars,.art,.profiles')?'wait':'rise');io.observe(e)})
}

// Align the headline with the projected edges of the angled phone.
const hero = $('#pin .hero');
const headline = hero.querySelector('h1');
const shell = hero.querySelector('.shell');
const face = hero.querySelector('.face');
function fitHeadline(){
  if(!matchMedia('(min-width:851px)').matches) return;
  const bounds = hero.getBoundingClientRect();
  const gap = Math.max(3, bounds.width * .003);
  const left = shell.getBoundingClientRect().left - bounds.left - gap;
  const right = bounds.right - face.getBoundingClientRect().right - gap;
  // Measure the actual typeface, including the fallback during font loading.
  const range = document.createRange();
  range.selectNodeContents(headline.firstElementChild);
  const em = parseFloat(getComputedStyle(headline).fontSize);
  const measure = [...range.getClientRects()].reduce((sum,r)=>sum+r.width,0);
  if(!measure) return;
  const size = Math.min(196, (left - bounds.width * .027) * em / measure);
  headline.style.setProperty('--left-room',left+'px');
  headline.style.setProperty('--right-room',right+'px');
  headline.style.setProperty('--headline-size',size+'px');
}
new ResizeObserver(fitHeadline).observe(hero);
document.fonts.ready.then(fitHeadline);
