// One language per page load, so saved letter IDs and quiz weights never depend on language.
const url=new URL(location.href);
const lang=typeof ClubLanguage==='object'?ClubLanguage.initial(url):url.searchParams.get('lang');
const {ui,book:B,data:terms,stories,misheard}=locales[lang];
const tr=(key,n)=>n==null?ui[key]??key:(ui[key]??key).replace('{n}',String(n));
const plain=s=>s.replaceAll('[[','').replaceAll(']]','');
function quoted(text){
  const [left,right]=({'zh-Hant':['「','」'],ja:['「','」'],fr:['« ',' »'],es:['«','»']})[lang]||['“','”'];
  return left+text+right
}
function localizeData(){
  for(const p of profiles){
    const id=p[0],v=terms[id],count=p[3].length;
    if(id==='M'&&!lang.startsWith('zh'))p[5]+=' SeeU MAIKA AVANNA 시유 Luo Tianyi';
    p[1]=v[0]; p[2]=v[1]; extra[id]=v.slice(2,4);
    p[3]=v.slice(4,4+count); p[4]=v.length>5+count?v[4+count]:'';
    resultPuns[id]=v.at(-1);
  }
  const af=terms.AF;
  profiles.push(['AF',af[0],af[1],af.slice(4,6),af[6],'MIKU EXPO 2019 ASIA happi 大红袍 大紅袍 法披 法被']);
  extra.AF=af.slice(2,4); resultPuns.AF=af[7];
  ending.forEach((row,i)=>row[1]=terms['end'+i][0]);
  ending.splice(15,0,['AF',terms.end18[0]]);
  chatTopics.forEach((topic,i)=>{
    [topic.title,topic.prompt,topic.ending]=terms['topic'+i];
    for(const [id] of profiles)topic.lines[id]=terms['say'+i+id][0]
  });
  ui['搞笑剧场']=stageTranslations[lang][0][0];
  testQuestions.forEach((q,i)=>{
    const values=quizRows[lang][i];
    q.title=values[0];q.pass=values[9];
    q.options.forEach((o,j)=>o.text=values[j+1])
  });
}
localizeData();
function localizePage(){
  document.documentElement.lang=lang;
  const selector=document.getElementById('lang');
  selector.add(new Option(ClubShare.autoLabel(lang),'auto'));
  selector.value=lang;
  selector.addEventListener('change',()=>{
    ClubLanguage.save(url,selector.value);
    try{sessionStorage.setItem('vc31.radio.switch',url.href)}catch{}
    location.replace(url.href)
  });
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    if(Object.hasOwn(ui,n.data))n.data=tr(n.data)
  }
  for(const attr of ['placeholder','aria-label','alt']){
    document.querySelectorAll('['+attr+']').forEach(el=>el.setAttribute(attr,tr(el.getAttribute(attr))))
  }
  document.title=tr('我们都是V家厨')+' · '+tr('V家图鉴');
  document.querySelector('meta[name="description"]').content=tr('我是V家厨。')+' '+tr('啊，我也是……哈哈。')+' '+tr('然而，这五个人却')+tr('无法成为朋友。');
  initCounter()
}
localizePage();
function openRadioLink(){
  const scene=url.searchParams.get('stage');
  if(scene==='all'){stageMenu();return}
  const index=Number(scene)-1;
  if(Number.isInteger(index)&&index>=0&&index<skits.length){runStage(index);return}
  const size=Number(url.searchParams.get('quiz'));
  if([12,24].includes(size)){resumeQuiz(size);return}
  const fan=url.searchParams.get('fan')?.toUpperCase();
  if(Object.hasOwn(byId,fan)){
    detail(fan);
    if(fan==='Y'&&url.searchParams.get('book')==='1'){
      const n=Number(url.searchParams.get('chapter'));
      openBook(url.searchParams.get('chapter')==='toc'?1:Number.isInteger(n)&&n>0&&n<=sources.length?n+1:0)
    }
    if(stories[fan]&&url.searchParams.get("story")==="1")showEpisode()
   }else if(url.searchParams.get('chat')==='1'){
    chat()
  }else if(url.searchParams.has('team')){
    const ids=url.searchParams.get('team').split('.');
    const n=Number(url.searchParams.get('topic'));
    if(ids.length>=3&&ids.length<=5&&new Set(ids).size===ids.length&&ids.every(id=>Object.hasOwn(byId,id))&&
       Number.isInteger(n)&&n>=0&&n<chatTopics.length){
      team=ids;topic=n;conversation()
    }
  }
}
