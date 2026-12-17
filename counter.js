// One anonymous browser profile keeps its first ordinal. No reading of other storage.
function initCounter(){
  const button=document.getElementById('visitor'),key='vc31.visit.v1',digits=button.querySelector('b');
  let busy=false, state='',ordinal=0;
  function display(){
    const [left,right]=tr('你是第{n}位访问本站的用户').split('{n}');
    const tip=state==='ok'?tr('按浏览器首次访问计数，刷新保留原编号。'):state==='error'?tr('计数暂不可用')+' · '+tr('重试'):state==='offline'?tr('离线版不计数'):tr('正在获取访客编号…');
    digits.textContent=ordinal?String(ordinal).padStart(9,'0'):'---------';
    button.firstElementChild.textContent=ordinal?left:tip;
    button.lastElementChild.textContent=ordinal?right:'';
    button.title=tip;
    button.disabled=state!=='error';
  }
  function saved(){
    for(const name of ['localStorage','sessionStorage']){
      try{const value=Number(window[name].getItem(key));if(Number.isSafeInteger(value)&&value>0)return value}catch{}
    }
    return 0
  }
  async function allocate(){
    ordinal=saved();if(ordinal)return;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),12000);
    try{
      const path=location.hostname==='monzetsushonen.github.io'?'vocalo-club-31':'vc31-preview';
      const r=await fetch('https://abacus.jasoncameron.dev/hit/'+path+'/visitors-39a',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});
      if(!r.ok)throw Error('Counter unavailable');
      const n=Number((await r.json()).value);
      if(!Number.isSafeInteger(n)||n<=0)throw Error('Bad count');
      ordinal=n;
      for(const name of ['localStorage','sessionStorage'])try{window[name].setItem(key,String(n))}catch{}
    }finally{clearTimeout(timer)}
  }
  async function visit(){
    if(busy||ordinal)return;
    if(!/^https?:$/.test(location.protocol)){state='offline';display();return}
    busy=true;state='loading';display();
    try{
      if(navigator.locks)await navigator.locks.request(key,allocate);else await allocate();
      state='ok'
    }catch{state='error'}
    busy=false;display()
  }
  button.onclick=visit;
  window.addEventListener('languagechange-vc',display);
  window.addEventListener('online',()=>{if(state==='error')visit()});
  visit()
}
