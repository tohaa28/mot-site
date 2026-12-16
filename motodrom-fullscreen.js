(() => {
  'use strict';
  const button = document.getElementById('phoneFullscreen');
  const help = document.getElementById('fullscreenHelp');
  const helpText = document.getElementById('fullscreenHelpText');
  const root = document.documentElement;
  const standalone = matchMedia('(display-mode: standalone)');
  const fullDisplay = matchMedia('(display-mode: fullscreen)');
  const active = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  const installed = () => standalone.matches || navigator.standalone === true || (!active() && fullDisplay.matches);
  const status = () => {
    const on = active(), app = !on && installed();
    const label = on ? 'Выйти из полноэкранного режима' : app ? 'Игра открыта как приложение' : 'На весь экран';
    button.setAttribute('aria-pressed',String(on || app));
    button.setAttribute('aria-label',label);
    button.title=label;
  };
  function explain() {
    const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    helpText.textContent = installed() ? 'Игра уже открыта отдельно, без адресной строки браузера.'
      : iOS ? 'В Safari нажмите «Поделиться» → «На экран Домой». Если появится переключатель «Открывать как веб‑приложение», включите его. Затем запустите «Мотодром» с домашнего экрана.'
      : 'Если игра открыта внутри другого приложения, откройте ссылку в Chrome или другом браузере и снова нажмите «На весь экран». Также можно добавить «Мотодром» на главный экран через меню браузера.';
    if(!help.open) {
      if(typeof help.showModal==='function')help.showModal();else help.setAttribute('open','');
    }
  }
  let pending=false;
  button.addEventListener('click', () => {
    if(pending)return;
    const on=active();
    if(!on&&installed()){explain();return;}
    const action=on ? document.exitFullscreen||document.webkitExitFullscreen :
      document.fullscreenEnabled===false && !document.webkitFullscreenEnabled ? null :
      root.requestFullscreen||root.webkitRequestFullscreen;
    if(!action){explain();return;}
    try{
      // Call from the trusted click: asking the browser later loses activation.
      const op=action.call(on?document:root);
      if(op&&typeof op.then==='function'){
        pending=true;
        Promise.resolve(op).catch(explain).finally(()=>{pending=false;status()});
      } else status();
    }catch{pending=false;explain();}
  });
  document.getElementById('fullscreenHelpClose').addEventListener('click',()=>{
    if(typeof help.close==='function')help.close();else help.removeAttribute('open');
  });
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,status);
  for(const name of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(name,()=>{
    if(pending){pending=false;explain();}status();
  });
  for(const mode of [standalone,fullDisplay]) {
    if(mode.addEventListener)mode.addEventListener('change',status);
    else if(mode.addListener)mode.addListener(status);
  }
  status();
})();
