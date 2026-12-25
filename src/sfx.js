// Extra sound layer: rotor, sirens, footsteps, crowd, passing traffic, gear shifts, exhaust pops, crash debris.
// Everything is synthesised, so there are no audio files to download.
export function initSfx(A){
  const c=A.ctx,out=A.master,now=()=>c.currentTime,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const gain=(v,to=out)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
  const filt=(type,f,q,to)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
  const noise=to=>{const s=c.createBufferSource();s.buffer=A.noiseBuf;s.loop=true;s.connect(to);s.start();return s};
  const osc=(type,f,to)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start();return o};
  const set=(p,v,t=.08)=>p.setTargetAtTime(v,now(),t);
  // one-shot filtered noise
  const burst=(f,dur,vol,type='bandpass',q=1,at=0)=>{const t=now()+at,s=c.createBufferSource(),g=gain(0);s.buffer=A.noiseBuf;s.connect(filt(type,f,q,g));
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.start(t,Math.random(),dur)};

  // helicopter: low noise chopped by the blades, plus turbine whine
  const rotor=gain(0),chop=gain(.5,rotor),lfo=c.createOscillator(),depth=c.createGain();lfo.type='sawtooth';lfo.frequency.value=12;depth.gain.value=-.5;lfo.connect(depth);depth.connect(chop.gain);lfo.start();
  noise(filt('lowpass',420,1,chop));osc('sawtooth',48,filt('lowpass',200,1,chop));
  const whine=gain(0),wo=osc('sine',900,whine);
  // police siren
  const siren=gain(0),so=osc('square',700,filt('lowpass',1800,1,siren)),sw=c.createOscillator(),sd=c.createGain();sw.frequency.value=.55;sd.gain.value=260;sw.connect(sd);sd.connect(so.frequency);sw.start();
  // passing traffic and crowd chatter
  const pass=gain(0),passF=filt('bandpass',300,.8,pass);noise(passF);
  const crowd=gain(0),cf=filt('bandpass',520,2.5,crowd);noise(cf);

  // bigger crashes: glass and metal on top of the thud
  const thud=A.impact.bind(A);
  A.impact=s=>{thud(s);if(s>8){for(let i=0;i<6;i++)burst(3500+Math.random()*4000,.08,Math.min(.25,s/80),'bandpass',9,.04+Math.random()*.35);burst(900,.25,Math.min(.5,s/40),'bandpass',5)}};

  let gear=0,thr=0,step=0,t=0;
  return{update(dt,w){
    t+=dt;const h=w.heli;
    set(rotor.gain,h?.45*h:0,.2);set(whine.gain,h?.02*h:0,.3);if(h){set(lfo.frequency,5+h*8+w.load*3,.2);set(wo.frequency,500+h*700+w.load*200,.3)}
    set(siren.gain,w.cop<160?clamp(1-w.cop/160,0,1)*.09:0,.3);
    set(pass.gain,clamp(1-w.car/28,0,1)*.16,.12);set(passF.frequency,180+clamp(1-w.car/28,0,1)*500,.1);
    set(crowd.gain,clamp(w.people/8,0,1)*.07,.4);set(cf.frequency,420+Math.sin(t*3.1)*130+Math.sin(t*7.7)*90,.05);
    if(w.driving){
      if(w.gear>gear&&gear>0){burst(1400,.12,.22,'bandpass',1.5);burst(160,.18,.4,'lowpass')}          // shift
      if(thr>.6&&w.throttle<.2&&w.rpm>4200)for(let i=0;i<4;i++)burst(300+Math.random()*500,.05,.35,'lowpass',2,i*.07+Math.random()*.03); // exhaust pops
      gear=w.gear;thr=w.throttle}else{gear=0;thr=0}
    if(w.walk>.8){step-=dt;if(step<=0){step=clamp(1.7/w.walk,.24,.55);burst(w.indoor?900:600,.07,w.indoor?.22:.14,'lowpass')}}else step=0;
    if(w.knock){burst(700,.22,.5,'bandpass',6);burst(1100,.16,.3,'bandpass',8,.06)} // grunt
    if(w.car<12&&Math.random()<dt*.08)A.honk(w.car,true);
  }};
}
