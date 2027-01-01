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
 if(!player||!input||!audio)return;
 let tracks=[],index=0;
 const displayName=file=>file.name.replace(/\.[^.]+$/,'').replace(/\s*[-–—]\s*/,' · ');
 const setTrack=autoplay=>{
  if(!tracks.length){label.textContent='Aggiungi i tuoi brani';return;}
  const track=tracks[index];audio.src=track.url;label.textContent=displayName(track.file);
  if(autoplay)audio.play().catch(()=>{label.textContent=displayName(track.file)+' · premi play';});
  play.textContent=audio.paused?'▶':'Ⅱ';play.setAttribute('aria-label',audio.paused?'Riproduci':'Pausa');
 };
 const go=step=>{if(!tracks.length)return;index=(index+step+tracks.length)%tracks.length;setTrack(true);};
 add.addEventListener('click',()=>input.click());
 input.addEventListener('change',()=>{
  const files=[...input.files].filter(file=>file.type.startsWith('audio/')||/\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(file.name));
  tracks.push(...files.map(file=>({file,url:URL.createObjectURL(file)})));
  if(tracks.length){prev.disabled=false;next.disabled=false;play.disabled=false;if(tracks.length===files.length){index=0;setTrack(false);}else label.textContent=displayName(tracks[index].file)+' · '+tracks.length+' brani';}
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
 window.addEventListener('beforeunload',()=>tracks.forEach(track=>URL.revokeObjectURL(track.url)));
})();
