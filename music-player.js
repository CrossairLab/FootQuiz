(()=>{
 const player=document.getElementById('musicPlayer');
 const input=document.getElementById('musicFiles');
 const audio=document.getElementById('musicAudio');
 const label=document.getElementById('musicTrackName');
 const play=document.getElementById('musicPlay');
 const prev=document.getElementById('musicPrev');
 const next=document.getElementById('musicNext');
 const volume=document.getElementById('musicVolume');
 const add=document.getElementById('musicAdd');
 const close=document.getElementById('musicClose');
 const toggle=document.getElementById('musicToggle');
 if(!player||!input||!audio)return;
 const tracks=[
  {file:{name:'XXXTENTACION - Moonlight.mp3'},url:'audio/xxxtentacion-moonlight.mp3',title:'XXXTENTACION · Moonlight',bundled:true},
  {file:{name:'Binki - Landline.mp3'},url:'audio/binki-landline.mp3',title:'Binki · Landline',bundled:true},
  {file:{name:'Joy Crookes - Feet Dont Fail Me Now.mp3'},url:'audio/joy-crookes-feet-dont-fail-me-now.mp3',title:'Joy Crookes · Feet Don’t Fail Me Now',bundled:true}
 ];
 let index=0;
 const displayName=track=>track.title||track.file.name.replace(/\.[^.]+$/,'').replace(/\s*[-–—]\s*/,' · ');
 const setTrack=autoplay=>{
  if(!tracks.length){label.textContent='Aggiungi i tuoi brani';return;}
  const track=tracks[index];audio.src=track.url;label.textContent=displayName(track);
  if(autoplay)audio.play().catch(()=>{label.textContent=displayName(track)+' · premi play';});
  play.textContent=audio.paused?'▶':'Ⅱ';play.setAttribute('aria-label',audio.paused?'Riproduci':'Pausa');
 };
 const go=step=>{if(!tracks.length)return;index=(index+step+tracks.length)%tracks.length;setTrack(true);};
 add.addEventListener('click',()=>input.click());
 input.addEventListener('change',()=>{
  const files=[...input.files].filter(file=>file.type.startsWith('audio/')||/\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(file.name));
  tracks.push(...files.map(file=>({file,url:URL.createObjectURL(file)})));
  if(tracks.length){prev.disabled=tracks.length<2;next.disabled=tracks.length<2;play.disabled=false;label.textContent=displayName(tracks[index])+' · '+tracks.length+' brani';}
  input.value='';
 });
 play.addEventListener('click',()=>{
  if(!tracks.length)return;
  if(audio.paused){if(!audio.src)setTrack(false);audio.play().catch(()=>{});}else audio.pause();
 });
 prev.addEventListener('click',()=>{if(audio.currentTime>3){audio.currentTime=0;return;}go(-1);});
 next.addEventListener('click',()=>go(1));
 volume.addEventListener('input',()=>audio.volume=Number(volume.value)/100);
 audio.volume=Number(volume.value)/100;
 audio.addEventListener('play',()=>{play.textContent='Ⅱ';play.setAttribute('aria-label','Pausa');player.classList.add('is-playing');});
 audio.addEventListener('pause',()=>{play.textContent='▶';play.setAttribute('aria-label','Riproduci');player.classList.remove('is-playing');});
 audio.addEventListener('ended',()=>go(1));
 if(close&&toggle){close.addEventListener('click',()=>{player.hidden=true;toggle.setAttribute('aria-expanded','false');});toggle.addEventListener('click',()=>{player.hidden=!player.hidden;toggle.setAttribute('aria-expanded',String(!player.hidden));if(!player.hidden)play.focus();});}
 const dragHandle=player.querySelector('.music-head');
 if(dragHandle){dragHandle.style.touchAction='none';dragHandle.addEventListener('pointerdown',event=>{if(event.target.closest('button,input'))return;const rect=player.getBoundingClientRect();const dx=event.clientX-rect.left,dy=event.clientY-rect.top;dragHandle.setPointerCapture(event.pointerId);const move=e=>{player.style.left=Math.max(0,Math.min(innerWidth-player.offsetWidth,e.clientX-dx))+'px';player.style.top=Math.max(0,Math.min(innerHeight-60,e.clientY-dy))+'px';player.style.right='auto';};const up=()=>{dragHandle.removeEventListener('pointermove',move);dragHandle.removeEventListener('pointerup',up);dragHandle.removeEventListener('pointercancel',up);};dragHandle.addEventListener('pointermove',move);dragHandle.addEventListener('pointerup',up);dragHandle.addEventListener('pointercancel',up);});}
 prev.disabled=tracks.length<2;next.disabled=tracks.length<2;play.disabled=!tracks.length;if(tracks.length)label.textContent=displayName(tracks[index]);
 window.addEventListener('beforeunload',()=>tracks.filter(track=>!track.bundled).forEach(track=>URL.revokeObjectURL(track.url)));
})();
