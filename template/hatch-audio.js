// Layered mechanical sounds; also accepts OfflineAudioContext for rendering checks.
export function scheduleHatchSound(context, kind, level=1){
 const start=context.currentTime+.012;
 const master=context.createGain(),limiter=context.createDynamicsCompressor();
 master.gain.value=.82*Math.max(0,Math.min(1,level));
 limiter.threshold.value=-9;limiter.knee.value=10;limiter.ratio.value=5;
 limiter.attack.value=.003;limiter.release.value=.12;
 master.connect(limiter);limiter.connect(context.destination);
 function tone(hz,delay,duration,volume,end=hz,type='sine'){
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=type;oscillator.frequency.setValueAtTime(hz,start+delay);
  oscillator.frequency.exponentialRampToValueAtTime(end,start+delay+duration);
  gain.gain.setValueAtTime(.0001,start+delay);
  gain.gain.exponentialRampToValueAtTime(volume,start+delay+.005);
  gain.gain.exponentialRampToValueAtTime(.0001,start+delay+duration);
  oscillator.connect(gain);gain.connect(master);
  oscillator.start(start+delay);oscillator.stop(start+delay+duration+.02);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
 }
 function noise(delay,duration,hz,volume){
  const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
  const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.8;
  gain.gain.setValueAtTime(.0001,start+delay);
  gain.gain.exponentialRampToValueAtTime(volume,start+delay+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,start+delay+duration);
  source.connect(filter);filter.connect(gain);gain.connect(master);source.start(start+delay);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 }
 if(kind==='unlock'||kind==='lock'){
  noise(0,.10,1900,.38);tone(1250,0,.09,.23,780,'triangle');
  noise(.24,.12,1100,.32);tone(kind==='unlock'?760:510,.24,.14,.28,kind==='unlock'?1050:300,'triangle');
 }else if(kind==='open'){
  noise(0,.11,1600,.4);tone(290,0,.18,.3,160);
  noise(.08,.65,850,.26);tone(460,.09,.48,.13,230,'triangle');
  tone(160,.69,.16,.24,95);noise(.69,.12,1400,.2);
 }else{
  noise(0,.48,700,.24);tone(360,0,.38,.12,220,'triangle');
  tone(150,.48,.25,.52,65);tone(580,.48,.13,.24,260,'triangle');noise(.48,.16,1800,.5);
 }
 // Disconnect the final graph after playback; works in realtime and offline contexts.
 const cleanup=context.createOscillator();cleanup.connect(context.createGain());
 cleanup.start(start);cleanup.stop(start+1.15);
 cleanup.onended=()=>{master.disconnect();limiter.disconnect();cleanup.disconnect();};
}

let audioContext;
export function playHatchSound(kind,level){
 if(level<=0)return;
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;
 try{
  audioContext||=new AudioContextClass();
  if(audioContext.state==='running')scheduleHatchSound(audioContext,kind,level);
  else audioContext.resume().then(()=>scheduleHatchSound(audioContext,kind,level)).catch(()=>{});
 }catch(error){console.warn('Hatch sound unavailable',error);}
}
