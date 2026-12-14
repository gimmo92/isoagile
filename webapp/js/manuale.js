function stampaManuale(){
  if(document.body.dataset.dcl!=="1"){ alert("Prima della stampa del Manuale va confermata l'estensione dell'autodichiarazione DPR 445 in testa alla pagina."); return; }
  document.getElementById('mqAz').textContent=document.getElementById('companyName').value||'[Azienda]';
  var lg=document.getElementById('mqLogo');
  if(!lg){lg=document.createElement('img');lg.id='mqLogo';lg.alt='';lg.style.cssText='display:block;margin:0 auto 12px;max-height:90px;max-width:260px;';var cv=document.querySelector('.mq-cover');cv.insertBefore(lg,cv.firstChild);}
  if(window.__logo){lg.src=window.__logo;lg.style.display='block';}else{lg.style.display='none';}
  document.querySelectorAll('#manuale textarea.fld').forEach(function(t){
    var v=t.nextElementSibling;
    if(!v||!v.classList||!v.classList.contains('pv')){v=document.createElement('div');v.className='pv';t.parentNode.insertBefore(v,t.nextSibling);}
    v.textContent=t.value||('['+(t.placeholder||'')+']');
  });
  document.body.classList.add('pm');
  window.print();
  setTimeout(function(){document.body.classList.remove('pm');},600);
}
