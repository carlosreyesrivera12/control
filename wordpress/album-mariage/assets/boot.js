/* arranque en WordPress: abre la web directamente y añade teclado */
(function(){if(!AMD.admin){const e=$('wEdit');if(e)e.style.display='none'}
  openWeb();
  document.addEventListener('keydown',e=>{if(e.target.isContentEditable||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return;
    if($('wLb').classList.contains('on')){if(e.key==='ArrowRight')wlGo(1,1);else if(e.key==='ArrowLeft')wlGo(-1,1);else if(e.key==='Escape')wlClose();return}
    if(WV==='home'){if(e.key==='ArrowRight')webCar(1);else if(e.key==='ArrowLeft')webCar(-1);else if(e.key===' '){e.preventDefault();stTog()}}});
  addEventListener('beforeunload',e=>{if(WEDIT){e.preventDefault();e.returnValue=''}})})();
