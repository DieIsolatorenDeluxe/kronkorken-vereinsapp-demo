const $=id=>document.getElementById(id);
// Browser back and bottom tabs always lead to the beginning of a short view.
function appView(){const key=location.hash.slice(1)||'start';document.body.dataset.appView=key;requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));}
window.addEventListener('hashchange',appView);appView();
const geo=document.createElement('button');geo.type='button';geo.className='app-location';geo.textContent='◎ Meinen Standort verwenden';$('nearby').querySelector('.search-row').after(geo);const locationNote=document.createElement('p');locationNote.className='app-location-note';locationNote.textContent='Optional: Die Freigabe fragt dein Browser ab. Dein Standort wird nur für die Entfernungssuche verwendet.';geo.after(locationNote);
let request=0;const cancel=()=>{request++;geo.disabled=false;};window.addEventListener('hashchange',cancel);$('address').addEventListener('input',cancel);$('nearby').addEventListener('submit',cancel);
geo.onclick=()=>{if(!navigator.geolocation){$('search-status').textContent='Dein Browser unterstützt die Standortsuche nicht. Bitte Ort oder PLZ eingeben.';return;}window.cancelStationSearch?.();const current=++request;geo.disabled=true;$('search-status').textContent='Standort wird ermittelt …';navigator.geolocation.getCurrentPosition(position=>{if(current!==request)return;geo.disabled=false;$('address').value='';window.showStationResults([position.coords.latitude,position.coords.longitude],'deinen Standort');$('search-status').textContent=$('search-status').textContent.replace('ab dem erkannten Ortsmittelpunkt.','ab deinem Standort.');},error=>{if(current!==request)return;geo.disabled=false;$('search-status').textContent=error.code===1?'Standort nicht freigegeben. Du kannst einfach Ort oder PLZ eingeben.':'Standort gerade nicht verfügbar. Bitte Ort oder PLZ eingeben.';},{enableHighAccuracy:false,timeout:12000,maximumAge:60000});};
// Keep contact detail routing compatible with the app navigation.
const moreTab=document.querySelector('.app-tabs a[href="#mehr"]');window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#kontakt-'))moreTab.setAttribute('aria-current','page');});

const results=$('results'),returnBar=$('view-return'),back=returnBar.querySelector('a');
let stationNavigation=0;
function resetStationView(){
 delete document.body.dataset.stationOpen;
 results.querySelectorAll('.app-station-selected').forEach(li=>li.classList.remove('app-station-selected'));
 back.textContent='← Zur Übersicht';
}
function scrollToStationResults(item){
 const navigation=++stationNavigation,view=location.hash;
 // Wait for hidden search/results sections to be visible and laid out again.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(navigation!==stationNavigation||location.hash!==view||document.body.dataset.stationOpen||!results.children.length)return;
  const target=item&&results.contains(item)?item:results;
  const summary=target.querySelector('summary');
  summary?.focus({preventScroll:true});
  const top=window.scrollY+target.getBoundingClientRect().top-returnBar.getBoundingClientRect().height-12;
  window.scrollTo({top:Math.max(0,top),behavior:'instant'});
 }));
}
function leaveStation(restore=true){
 const item=results.querySelector('.app-station-selected');
 stationNavigation++;
 results.querySelectorAll('details[open]').forEach(d=>d.open=false);
 resetStationView();
 if(restore)scrollToStationResults(item);
}
results.addEventListener('toggle',event=>{
 const detail=event.target;
 if(detail.tagName!=='DETAILS'||!results.contains(detail)||detail.parentElement?.parentElement!==results)return;
 if(detail.open){
  stationNavigation++;
  const item=detail.closest('li');
  results.querySelectorAll('details[open]').forEach(d=>{if(d!==detail)d.open=false;});
  results.querySelectorAll('li').forEach(li=>li.classList.toggle('app-station-selected',li===item));
  document.body.dataset.stationOpen='true';
  back.textContent='← Zurück zu den Treffern';
  window.scrollTo({top:0,behavior:'instant'});
 }else if(!results.querySelector('details[open]')&&document.body.dataset.stationOpen){
  leaveStation(true);
 }
},true);
back.addEventListener('click',event=>{
 if(!document.body.dataset.stationOpen)return;
 event.preventDefault();event.stopPropagation();leaveStation(true);
});
window.addEventListener('hashchange',()=>leaveStation(false));
// A new search or changed input must not inherit the previous detail view.
$('nearby').addEventListener('submit',()=>leaveStation(false),true);
$('address').addEventListener('input',()=>leaveStation(false),true);
