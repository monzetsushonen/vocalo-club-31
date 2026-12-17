// A letter is a shortcut to a profile wherever it refers to a person.
const person=(id,kind='chip')=>'<button type="button" class="person '+kind+'" data-person="'+id+'" title="'+id+' · '+byId[id].name+'" aria-label="'+tr("查看")+' '+id+' '+byId[id].name+'" style="'+tint(byId[id])+'">'+(kind==='inlineID'?id:badge(id))+'</button>';
const historyStack=[];
let posterURL;
function releasePoster(){
  if(posterURL){URL.revokeObjectURL(posterURL);posterURL=null}
}
function wireNames(root) {
  root.querySelectorAll('.prologue b,.who .mark,.bubble>.mark,.cardHead>.mark,.headLeft>.mark').forEach(el=>{
    if(!el.closest('button')&&byId[el.textContent])el.outerHTML=person(el.textContent);
  });
  const matcher=/\[\[(A[A-F]|[A-Z])\]\]/g;
  root.querySelectorAll('.description,.aside,.moreText p,.sayings p,.profileintro,.saying,.lineText,.chatEnd,.groupnote,.finish,.chit p,.mineText,.episode p,.resultLine span,.quip,.event>span:not(.who),.closing').forEach(el=>{
    if(el.dataset.linked)return;
    el.dataset.linked='1';
    for(const node of [...el.childNodes]){
      if(node.nodeType!==3)continue;
      const s=node.textContent, parts=document.createDocumentFragment();let start=0;
      for(const m of s.matchAll(el.matches(".mineText")?/(A[A-F]|[A-Z])/g:matcher)){
        const id=m[1],i=m.index;
        const wrap=document.createElement('span');wrap.innerHTML=person(id,'inlineID');
        parts.append(s.slice(start,i),wrap.firstElementChild);start=i+m[0].length;
      }
      if(start){parts.append(s.slice(start));node.replaceWith(parts)}
    }
  });
}
function reference(id,trigger){
  if(!panel.open){
    historyStack.length=0;detail(id,visible.some(p=>p.id===id)?'browse':'all');return;
  }
  if(mode==='detail'&&id===current){panel.scrollTop=0;return}
  historyStack.push({html:inner.innerHTML,position:panel.scrollTop,mode,current,order,origin,active: [...inner.querySelectorAll('[data-person]')].indexOf(trigger)});
  detail(id,'all');
  const stepper=inner.querySelector('.step');
  if(stepper)stepper.innerHTML='<button class="secondary" data-do="backtrack">'+tr("返回上文")+'</button>';
}
function goBack(){
  const h=historyStack.pop(); if(!h)return;
  mode=h.mode;current=h.current;order=h.order;origin=h.origin;
  panel.dataset.page=mode;inner.innerHTML=h.html;
  if(mode==='detail'){
    const b=inner.querySelector('[data-do="heart"]');
    if(b){const yes=saved.has(current);b.className=yes?'secondary chosen':'primary';b.setAttribute('aria-pressed',yes);b.innerHTML=ic('heart')+(yes?tr("已加入成分"):tr("这不就是我"))}
  }
  if(mode==='mine'){myList();wireNames(inner)}
  const before=inner.querySelectorAll('[data-person]')[h.active];
  (before||inner.querySelector('.dismiss')).focus({preventScroll:true});panel.scrollTop=h.position;if(h.volumePage)openBook(h.volumePage);
}
function linkAll(){
  wireNames(document);const active=inner.querySelector('.headLeft .person');if(mode==='detail'&&active)active.title=tr("查看")+' '+current+' · '+byId[current].name;
}
panel.addEventListener('close',()=>{historyStack.length=0;releasePoster()});
panel.addEventListener('cancel',e=>{if(historyStack.length){e.preventDefault();goBack()}});
document.addEventListener('keydown',e=>{if(!volume.open&&historyStack.length&&['ArrowLeft','ArrowRight'].includes(e.key))e.stopImmediatePropagation()},true);
document.addEventListener('click',e=>{
 const ref=e.target.closest('button[data-person]');if(ref){e.stopImmediatePropagation();reference(ref.dataset.person,ref);return}
 const a=e.target.closest('button[data-do]')?.dataset.do;
 if(a==='backtrack'){e.stopImmediatePropagation();goBack()}
 else if(a&&!['heart','copy','reveal','remove','save-poster','select-quiz','save-mix'].includes(a))historyStack.length=0;
},true);
const attach=new MutationObserver(()=>{wireNames(grid);wireNames(inner)});
attach.observe(grid,{childList:true});
attach.observe(inner,{childList:true,subtree:true});
linkAll();

// The browser keeps both unfinished answers and the last result, independently of hearts.
const quizKey='vclub.play.v1';
let answers=[],question=0,leaders=[];
try{const t=JSON.parse(localStorage.getItem(quizKey));if(Array.isArray(t)&&t.length<=testQuestions.length&&t.every((x,i)=>Number.isInteger(x)&&testQuestions[i].options[x]))answers=t}catch{}
function keepTest(){try{localStorage.setItem(quizKey,JSON.stringify(answers))}catch{}}
function startTest(){
  if(answers.length===testQuestions.length){report();return}
  question=answers.length;quizScreen()
}
function quizScreen(){
  mode='quiz';
  const item=testQuestions[question],total=testQuestions.length;
  const choices=item.options.map((o,i)=>'<button class="choice" data-do="select-quiz" data-choice="'+i+'" aria-pressed="'+(answers[question]===i)+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+o.text+'</button>').join('');
  const body='<div class="progress"><i style="width:'+100*(question+1)/total+'%"></i></div><h3 class="qt">'+item.title+'</h3><div class="choices">'+choices+'</div>';
  modal(tr("成分测试")+' · '+(question+1)+' / '+total,ic('wave'),body,'<button class="secondary" data-do="last-q" '+(!question?'disabled':'')+'>'+tr("上一题")+'</button><span class="faint">'+tr("单选，选最像你的一句")+'</span>');
}
function report(){
  releasePoster();
  mode='report';leaders=scoreTest(answers);const lead=byId[leaders[0].id];
  const rows=leaders.map(({id,points},i)=>'<div class="resultLine" style="'+tint(byId[id])+'">'+person(id)+'<div><b>'+byId[id].name+'</b><span>'+resultPuns[id]+'</span></div><strong>'+points+' '+tr("分")+'</strong></div>').join('');
  const body='<div class="resultHero"><img src="'+$('.art img').getAttribute('src')+'" alt=""><span>'+tr("最像你的群友")+'</span><h3>'+person(lead.id,'inlineID')+' '+lead.name+'</h3></div>'+rows+
  '<details class="rules"><summary>'+tr("这三位怎么算出来的？")+'</summary><p>'+tr("每题给三个相关类型依次加 3、2、1 分。总分相同时，先比拿到 3 分的次数，再看更靠后的命中题目和选项权重。取前三位，只图一乐。点字母可看完整介绍。")+'</p></details>'+
  '<div class="reportBtns"><button class="secondary" data-do="save-mix">'+ic('heart')+tr("加入我的成分")+'</button><button class="secondary" data-do="result-room">'+ic('chat')+tr("让这三位聊聊")+'</button></div>';
  modal(tr("你的V家厨成分"),ic('wave'),body,'<button class="bare" data-do="again">'+tr("重新测")+'</button><button class="primary" data-do="save-poster">'+tr("保存结果卡")+'</button>');
}
function addMix(b){
  leaders.forEach(x=>saved.add(x.id));persistPicks();filterCards();
  b.textContent=tr("已加入我的成分");
}
function drawPoster(){
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d'),paint=(s,x,y,size,color='#fafaff',w=600,max=930)=>{
    c.font=w+' '+size+'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    c.fillStyle=color;c.fillText(s,x,y,max)
  };
  const box=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()};
  const g=c.createLinearGradient(0,0,900,1440);g.addColorStop(0,'#172f35');g.addColorStop(.52,'#191b25');g.addColorStop(1,'#272036');box(0,0,1080,1440,0,g);
  for(let i=0;i<1080;i+=25)for(let j=0;j<605;j+=25)box(i,j,3,3,1,'#ffffff16');
  paint(tr("我们都是V家厨"),65,108,61,'#59ebd3',900,655);
  paint(tr("我的成分  /  TOP 3"),760,98,30,'#e4ebfd',650,260);
  c.drawImage($('.art img'),64,124,952,476);
  const palette=['#61ebd0','#ff9ec4','#ffd681'];
  leaders.forEach(({id,points},i)=>{
    const y=642+i*222;box(60,y,960,200,28,'#30333f');box(90,y+36,105,118,21,palette[i]);
    c.textAlign='center';paint(id,142,y+116,id.length===1?62:45,'#20212b',900);c.textAlign='left';
    paint(byId[id].name,226,y+78,42,'#fafafe',800,608);paint(points+' '+tr("分"),874,y+77,32,palette[i],700,105);
    const text=plain(resultPuns[id]),unit=/^(zh|ko|ja)/.test(lang)?'':' ';
    let lines=[];
    for(let size=30;size>=18;size-=2){
      c.font='500 '+size+'px sans-serif';
      lines=[''];
      for(const word of (unit?text.split(' '):Array.from(text))){
        const next=lines.at(-1)+(lines.at(-1)?unit:'')+word;
        if(c.measureText(next).width>728)lines.push(word);
        else lines[lines.length-1]=next;
      }
      if(lines.length<=2||size===18){
        lines.slice(0,2).forEach((line,j)=>paint(j?lines.slice(1).join(unit):line,226,y+(lines.length>1?122+j*39:142),size,'#e1e2ea',500,740));
        break
      }
    }

  });
  paint(tr("V家图鉴    /    12 道题  ·  32 种群友"),64,1374,29,'#c4c6d9',500,785);
  paint(tr("仅供娱乐"),875,1374,28,'#c4c6d9',500,155);
  return canvas;
}
async function poster(){
  mode='poster';
  const fail=()=>modal(tr("我的成分"),ic('wave'),'<p class="small">'+tr("图片还没加载好，请返回结果页再试。")+'</p>','<button class="secondary" data-do="results">'+tr("返回结果")+'</button>');
  const photo=$('.art img');
  modal(tr("结果卡"),ic('wave'),'<p class="small" role="status">'+tr("正在生成图片…")+'</p>','<button class="bare" data-do="results">'+tr("返回结果")+'</button>');
  let blob;
  try{
    if(!photo.complete)await photo.decode();
    blob=await new Promise(resolve=>drawPoster().toBlob(resolve,'image/png'));
  }catch{}
  if(!panel.open||mode!=='poster')return;
  if(!blob){fail();return}
  releasePoster();
  posterURL=URL.createObjectURL(blob);
  const links=leaders.map(({id},i)=>'<button type="button" class="posterID" data-person="'+id+'" style="top:'+100*(665+i*222)/1440+'%" title="'+id+' · '+byId[id].name+'" aria-label="'+tr("查看")+' '+id+' '+byId[id].name+'"></button>').join('');
  modal(tr("结果卡"),ic('wave'),'<div class="posterWrap"><img class="poster" src="'+posterURL+'" alt="'+tr("V家厨前三项成分及分数")+'">'+links+'</div><p class="small centered">'+tr("点字母看介绍，手机上可长按图片保存。")+'</p>','<button class="bare" data-do="results">'+tr("返回结果")+'</button><a class="primary save" href="'+posterURL+'" download="'+tr("我的V家厨成分")+'.png">'+tr("下载 PNG")+'</a>');
}
let team=['A','B','F','Z','AE'],topic=0;
function shufflePeople(amount=5,from=[]){
  const pool=data.map(p=>p.id).filter(id=>!from.includes(id));
  const list=from.slice(0,amount);while(list.length<amount)list.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return list
}
function setupRoom(){
  mode='setup';
  const body='<div class="rooms">'+chatTopics.map((t,i)=>'<button class="roomTab" data-do="topic" data-topic="'+i+'" aria-pressed="'+(topic===i)+'">'+t.title+'</button>').join('')+'</div><p id="topicPrompt">'+chatTopics[topic].prompt+'</p>'+
  '<div class="flexRow"><span>'+tr("选 3–5 位，点字母看介绍")+'</span><button class="bare" data-do="clear-team">'+tr("清空")+'</button></div>'+
  '<div class="pickers">'+data.map(a=>'<div class="pickPerson" style="'+tint(a)+'">'+person(a.id)+'<button class="addMember" aria-pressed="'+team.includes(a.id)+'" data-do="invite" data-id="'+a.id+'" title="'+a.name+'">'+a.name+'</button></div>').join('')+'</div>';
  modal(tr("拉个群试试"),ic('group'),body,'<button data-do="roll" class="secondary">'+ic('dice')+tr("随机组局")+'</button><button class="primary" data-do="run-room"></button>');
  refreshTeam();
}
function refreshTeam(){
  const go=inner.querySelector('[data-do="run-room"]');if(!go)return;inner.querySelector('.flexRow span').textContent=tr("选 3–5 位，点字母看介绍");
  go.disabled=team.length<3;
  go.textContent=team.length<3?tr("还差 {n} 位",3-team.length):tr("开聊 · {n} 人",team.length);
  inner.querySelectorAll('.addMember').forEach(b=>{b.setAttribute('aria-pressed',team.includes(b.dataset.id))});
  inner.querySelectorAll('.roomTab').forEach((b,i)=>b.setAttribute('aria-pressed',topic===i));
  $('#topicPrompt').textContent=chatTopics[topic].prompt;
}
function conversation(){
  mode='room';const t=chatTopics[topic];
  const body='<div class="rooms">'+chatTopics.map((item,i)=>'<button class="roomTab" data-do="new-topic" data-topic="'+i+'" aria-pressed="'+(i===topic)+'">'+item.title+'</button>').join('')+'</div><div class="opener">'+t.prompt+'</div>'+
    team.map(id=>'<div class="chit" style="'+tint(byId[id])+'">'+person(id)+'<div><b>'+byId[id].name+'</b><p>'+t.lines[id]+'</p></div></div>').join('')+
    (team.includes('H')&&team.includes('J')?'<p class="closing mixEvent">'+locales[lang].pair+'</p>':'')+
    '<p class="closing">'+t.ending+'</p>';
  modal(tr("临时群聊 · {n} 人",team.length),ic('chat'),body,'<button class="secondary" data-do="game">'+tr("换群友")+'</button><button class="primary" data-do="shuffle-room">'+ic('dice')+tr("随机换一桌")+'</button>');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  switch(b.dataset.do){
    case 'test':startTest();break;
    case 'last-q':if(question>0){question--;quizScreen()}break;
    case 'select-quiz':answers[question]=Number(b.dataset.choice);keepTest();question++;if(question<testQuestions.length)quizScreen();else report();break;
    case 'results':report();break;
    case 'again':answers=[];keepTest();startTest();break;
    case 'save-mix':addMix(b);break;
    case 'save-poster':poster();break;
    case 'game':setupRoom();break;
    case 'my-room':team=picked().slice(0,5).map(p=>p.id);setupRoom();break;
    case 'result-room':team=leaders.map(p=>p.id);conversation();break;
    case 'topic':topic=Number(b.dataset.topic);refreshTeam();break;
    case 'clear-team':team=[];refreshTeam();break;
    case 'invite':{
      const id=b.dataset.id;
      if(team.includes(id))team=team.filter(i=>i!==id);
      else if(team.length<5)team.push(id);
      else {
        const tip=inner.querySelector('.flexRow span');tip.textContent=tr("已满 5 位，先取消一位。");
        $('#topicPrompt').textContent=tr("已满 5 位。点亮着的名字可以取消选择。");
        const go=inner.querySelector('[data-do="run-room"]');go.textContent=tr("已满 5 位 · 开聊");break
      }
      refreshTeam();break
    }
    case 'roll':team=shufflePeople();refreshTeam();break;
    case 'run-room':if(team.length>=3)conversation();break;
    case 'shuffle-room':team=shufflePeople(team.length);conversation();break;
    case 'new-topic':topic=Number(b.dataset.topic);conversation();break;
  }
});
