"use client";
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/providers/LanguageProvider';
const labels = {en:['Cleared for takeoff','Above the clouds','Cleared to land','Enable flight sound','Mute flight sound'],hi:['à¤‰à¤¡à¤¼à¤¾à¤¨ à¤•à¥‡ à¤²à¤¿à¤ à¤¤à¥ˆà¤¯à¤¾à¤°','à¤¬à¤¾à¤¦à¤²à¥‹à¤‚ à¤•à¥‡ à¤Šà¤ªà¤°','à¤‰à¤¤à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¤à¥ˆà¤¯à¤¾à¤°','à¤§à¥à¤µà¤¨à¤¿ à¤šà¤¾à¤²à¥‚ à¤•à¤°à¥‡à¤‚','à¤§à¥à¤µà¤¨à¤¿ à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚'],te:['à°µà°¿à°®à°¾à°¨ à°ªà±à°°à°¯à°¾à°£à°¾à°¨à°¿à°•à°¿ à°¸à°¿à°¦à±à°§à°‚','à°®à±‡à°˜à°¾à°² à°ªà±ˆà°¨','à°²à±à°¯à°¾à°‚à°¡à°¿à°‚à°—à±â€Œà°•à± à°¸à°¿à°¦à±à°§à°‚','à°§à±à°µà°¨à°¿ à°ªà±à°°à°¾à°°à°‚à°­à°¿à°‚à°šà°‚à°¡à°¿','à°§à±à°µà°¨à°¿ à°†à°ªà°‚à°¡à°¿']};
export function FlightScene({kind}:{kind:'takeoff'|'cruise'|'landing'}) {
 const ref=useRef<HTMLElement>(null); const {locale}=useLanguage();
 useEffect(()=>{const el=ref.current; if(!el)return; let frame=0; const update=()=>{frame=0;const r=el.getBoundingClientRect();const p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)));el.style.setProperty('--flight',String(p));};const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};},[]);
 return <section ref={ref} id={'flight-'+kind} className={'flight-scene flight-'+kind}><div className="flight-stage"><div className="flight-sky"/><div className="flight-cloud-layer"/><div className="flight-ground"><div className="flight-runway"/></div><div className="flight-scene-copy"><span>MR AIRBOY / {kind==='takeoff'?'01':kind==='cruise'?'02':'03'}</span><h2>{labels[locale][kind==='takeoff'?0:kind==='cruise'?1:2]}</h2></div></div></section>;
}
type SoundRig = { ctx: AudioContext; master: GainNode; engine: OscillatorNode; engineGain: GainNode; windGain: GainNode; rumbleGain: GainNode; filter: BiquadFilterNode };
function makeSound(): SoundRig {
 const ctx = new AudioContext();
 const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
 const engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 45;
 const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 150;
 const engineGain = ctx.createGain(); engineGain.gain.value = 0;
 engine.connect(filter).connect(engineGain).connect(master); engine.start();
 const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
 const samples = buffer.getChannelData(0); for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
 const noise = ctx.createBufferSource(); noise.buffer=buffer; noise.loop=true;
 const wind = ctx.createBiquadFilter(); wind.type='bandpass'; wind.frequency.value=650; wind.Q.value=.5;
 const rumble = ctx.createBiquadFilter(); rumble.type='lowpass'; rumble.frequency.value=100;
 const windGain=ctx.createGain(); const rumbleGain=ctx.createGain(); windGain.gain.value=0; rumbleGain.gain.value=0;
 noise.connect(wind).connect(windGain).connect(master); noise.connect(rumble).connect(rumbleGain).connect(master); noise.start();
 return {ctx,master,engine,engineGain,windGain,rumbleGain,filter};
}
export function FlightSound(){
 const {locale}=useLanguage(); const [enabled,setEnabled]=useState(false); const audio=useRef<SoundRig|null>(null);
 useEffect(()=>()=>{const a=audio.current;audio.current=null;if(a)void a.ctx.close();},[]);
 useEffect(()=>{if(!enabled)return;
 const update=()=>{const a=audio.current;if(!a)return;let kind='';let p=0;let visibility=0;
 for(const id of ['takeoff','cruise','landing']){const r=document.getElementById('flight-'+id)?.getBoundingClientRect();if(!r)continue;const v=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/innerHeight;if(v>visibility){visibility=v;kind=id;p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)));}}
 const take=kind==='takeoff', cruise=kind==='cruise', land=kind==='landing';
 const touchdown=land?Math.max(0,1-Math.abs(p-.65)/.08):0;
 const t=a.ctx.currentTime; const smooth=(param:AudioParam,value:number)=>param.setTargetAtTime(value,t,.12);
 smooth(a.master.gain,document.hidden?0:visibility*.65);
 smooth(a.engine.frequency,take?38+65*p:cruise?78+5*Math.sin(p*Math.PI*2):land?85-48*p:40);
 smooth(a.filter.frequency,take?110+190*p:cruise?190:land?220-110*p:120);
 smooth(a.engineGain.gain,take?.10+.10*p:cruise?.10:land?.15-.07*p:0);
 smooth(a.windGain.gain,take?.025+.13*p:cruise?.15:land?.14*(1-p):0);
 smooth(a.rumbleGain.gain,take?.25*Math.max(0,1-p/.5):land?.35*touchdown+(p>.65?.18*(1-p):0):0);
 };update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);document.addEventListener('visibilitychange',update);return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);document.removeEventListener('visibilitychange',update);};},[enabled]);
 async function toggle(){try{if(enabled){await audio.current?.ctx.suspend();setEnabled(false);return;}if(!audio.current)audio.current=makeSound();await audio.current.ctx.resume();setEnabled(true);}catch{setEnabled(false);}}
 return <button className="flight-sound" type="button" aria-pressed={enabled} onClick={()=>void toggle()}>{enabled?'â—–':'â™ª'} {labels[locale][enabled?4:3]}</button>;
}
