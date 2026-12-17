// The original browser number stays fixed. Only the second line polls Abacus.
function initCounter(){
  const visitor=document.getElementById('visitor'), totalButton=document.getElementById('visitTotal');
  if(!visitor||!totalButton||visitor.dataset.counterReady)return;
  visitor.dataset.counterReady='1';
  const key='vc31.visit.v1', interval=120000;
  const hosted=/^https?:$/.test(location.protocol);
  const namespace=location.hostname==='monzetsushonen.github.io'?'vocalo-club-31':'vc31-preview';
  const stores=['localStorage','sessionStorage'];
  let ordinal=hosted?saved():0, total=0, busy=false, failed=false, attemptedHit=false;
  let nextRead=0, timer, loadingOrdinal=false;

  function saved(){
    for(const name of stores){
      try{
        const value=Number(window[name].getItem(key));
        if(Number.isSafeInteger(value)&&value>0)return value;
      }catch{}
    }
    return 0;
  }
  function line(button,label,value,tip,enabled){
    const [left,right]=label.split('{n}');
    button.firstElementChild.textContent=value?left:tip;
    button.querySelector('b').textContent=value?String(value).padStart(9,'0'):'---------';
    button.lastElementChild.textContent=value?right:'';
    button.title=tip;
    button.disabled=!enabled;
    button.setAttribute('aria-label',value?label.replace('{n}',String(value))+' · '+tip:tip);
  }
  function render(){
    const online=hosted&&navigator.onLine!==false;
    const retry=tr('计数暂不可用')+' · '+tr('重试');
    const unavailable=!hosted?tr('离线版不计数'):!online?tr('计数暂不可用'):retry;
    const firstTip=ordinal?tr('按浏览器首次访问计数，刷新保留原编号。'):
      online&&loadingOrdinal?tr('正在获取访客编号…'):unavailable;
    const totalTip=!online?unavailable:busy?tr('正在获取累计访客数…'):
      failed?retry:tr('刷新累计访客数');
    line(visitor,tr('你是第{n}位访问本站的用户'),ordinal,firstTip,online&&!busy&&!ordinal);
    line(totalButton,tr('累计访问本站的用户共{n}人'),total,totalTip,online&&!busy);
  }
  async function request(action){
    const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch('https://abacus.jasoncameron.dev/'+action+'/'+namespace+'/visitors-39a',{
        credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal
      });
      if(!response.ok)throw Error('Counter unavailable');
      const {value}=await response.json();
      if(!Number.isSafeInteger(value)||value<=0||value<ordinal)throw Error('Bad count');
      return value;
    }finally{clearTimeout(timeout)}
  }
  async function allocate(){
    // Recheck inside the cross-tab lock, after any earlier tab finished its hit.
    ordinal=saved();
    if(ordinal)return false;
    attemptedHit=true;
    ordinal=total=await request('hit');
    for(const name of stores)try{window[name].setItem(key,String(ordinal))}catch{}
    return true;
  }
  async function refresh(allowHit){
    if(busy)return;
    if(!hosted||navigator.onLine===false){render();return}
    busy=true;
    clearTimeout(timer);
    loadingOrdinal=allowHit&&!ordinal;
    failed=false;
    render();
    try{
      let hit=false;
      if(loadingOrdinal)hit=navigator.locks?await navigator.locks.request(key,allocate):await allocate();
      if(!hit)total=await request('get');
    }catch{failed=true}
    finally{
      busy=loadingOrdinal=false;
      nextRead=Date.now()+interval;
      render();
      schedule();
    }
  }
  function schedule(){
    clearTimeout(timer);
    if(!hosted||busy||document.hidden||navigator.onLine===false)return;
    // Timers never increment the counter, even if a previous hit timed out.
    timer=setTimeout(()=>refresh(false),Math.max(0,nextRead-Date.now()));
  }
  visitor.onclick=()=>refresh(true);
  totalButton.onclick=()=>refresh(false);
  window.addEventListener('languagechange-vc',render);
  window.addEventListener('offline',()=>{schedule();render()});
  window.addEventListener('online',()=>refresh(!attemptedHit));
  document.addEventListener('visibilitychange',schedule);
  refresh(true);
}
