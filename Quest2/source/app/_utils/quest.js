import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { panel } from './questPanel';

const tools = {
  hammer: [.016, 0, -6.1, 1.2],
  rasp: [.0015, 0, .58, 30],
  spoon: [1.22, .023, 0, .003],
};
const fire = (code, down, repeat=false) => window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,repeat,bubbles:true,cancelable:true}));
const tap = code => { fire(code,true);fire(code,false); };
function pose(obj,transform) {
  obj.position.copy(transform.position);
  obj.quaternion.copy(transform.orientation);
}
function glove(parent,left,model) {
  const hand=model.clone(true);
  hand.scale.x=left?-1:1;
  parent.add(hand);
  const fingers=[];
  hand.traverse(o=>{
    const match=/Digit(\d)_(\d)/.exec(o.name);
    if(match) fingers.push([o,+match[1],+match[2]]);
  });
  const thumb=hand.getObjectByName('Thumb0'),tip=hand.getObjectByName('Thumb1');
  return amount=>{
    for(const [part,i,k] of fingers) {
      part.rotation.y=[.16,.25,.18][k]+amount*[.24,1.17,1.08][k];
      part.rotation.x=k===0?(1.5-i)*.055*(1-amount):0;
    }
    thumb.rotation.set(.45-.8*amount,1.14+.35*amount,0);
    tip.rotation.y=.12-.95*amount;
  };
}
export function quest({renderer,base,input,room=false,turn,state,ready,start,stop,frame}) {
  const lab=room&&new URLSearchParams(location.search).has("tools");
  const xr=renderer.xr, loader=new GLTFLoader();
  const root=new T.Group(),head=new T.Group(),hands=[new T.Group(),new T.Group()];
  root.add(head,...hands);base.add(root);root.visible=false;
  const ui=panel(head), aim=new T.Group(), laser=new T.Mesh(new T.CylinderGeometry(.001,.001,1,6),new T.MeshBasicMaterial({color:0xff9c41,transparent:true,opacity:.65,depthTest:false,depthWrite:false}));
  laser.rotation.x=Math.PI/2;laser.renderOrder=1005;aim.add(laser);root.add(aim);
  const ray=new T.Ray(), raycast=new T.Raycaster(),dir=new T.Vector3();
  const meshes={}, grips=[],curl=[0,0];
  let equipped='',inventory=[],active=false,neutral=null,prior=0,repeatAt=0,held=false,latched=false,run=false,arrows=false;
  const button=document.getElementById('enter');
  const loaded=Promise.all(['hand',...(lab?['spoon','rasp','hammer']:room?['spoon']:['hammer','rasp'])].map(async name=>{
    const model=(await loader.loadAsync('/assets/quest/'+name+'.glb')).scene;
    if(name==='hand') hands.forEach((h,i)=>grips[i]=glove(h,i===0,model));
    else {
      const [s,p,x,y]=tools[name];
      const socket=new T.Group();socket.add(model);model.scale.setScalar(s);model.position.set(-x*s,-y*s,-p*s);
      if(name==='spoon')socket.rotation.x=Math.PI/2;
      if(name==='hammer')socket.rotation.set(0,Math.PI,Math.PI/2);
      if(name==='spoon')model.traverse(o=>{if(o.isMesh){o.material.metalness=.35;o.material.roughness=.4;}});
      hands[1].add(socket);socket.visible=false;meshes[name]=socket;
    }
  }));
  loaded.then(()=>renderer.domElement.dataset.gear='ready',()=>renderer.domElement.dataset.gear='error');
  function reset(){
    input.x=input.z=0;input.running=false;
    if(held)fire('KeyE',false);
    if(run)fire('ShiftLeft',false);
    run=held=latched=arrows=false;prior=0;
  }
  function end(){
    reset();active=false;root.visible=false;neutral=null;
    button.hidden=false;button.textContent='Return to VR';stop();
  }
  button.onclick=async event=>{event.stopPropagation();
    let session;
    try{
      button.disabled=true;
      session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
      xr.enabled=true;xr.setFramebufferScaleFactor(.82);xr.setReferenceSpaceType('local-floor');
      await xr.setSession(session);
      xr.setFoveation?.(.55);
      session.addEventListener('end',end,{once:true});
      session.addEventListener('visibilitychange',()=>{if(session.visibilityState!=='visible')reset()});
      document.exitPointerLock?.();active=true;button.hidden=true;root.visible=true;
      start(); 
    }catch(e){session?.end().catch(()=>{});button.textContent='Retry VR · '+e.message;}
    finally{button.disabled=false;}
  };
  let check;
  Promise.all([loaded,navigator.xr?.isSessionSupported('immersive-vr')]).then(([,ok])=>{
    if(!ok){button.textContent=window.isSecureContext?'Open in Quest Browser · VR unavailable':'HTTPS required for Quest';return}
    check=setInterval(()=>{if(ready()){clearInterval(check);button.disabled=false;button.textContent='Enter VR'}},180);
  }).catch(e=>button.textContent='VR unavailable · '+e.message);
  function update(stamp,f){
    if(!active||!f)return;
    if(f.session.visibilityState==='hidden'){reset();return}
    const space=xr.getReferenceSpace(),view=f.getViewerPose(space);
    if(!view){reset();return}
    pose(head,view.transform);
    if(!neutral)neutral=head.position.clone();
    const dt=Math.min(.06,Math.max(.001,(stamp-(api.last||stamp-12))/1000));api.last=stamp;
    const st=state();
    if(lab&&!st.modal){
      st.items=['hammer','rasp','spoon'];
      st.title='TOOLS   /   '+(equipped||'EMPTY').toUpperCase();
      st.info='Left grip  ·  Switch tool      Right grip  ·  Stow / draw';
      st.prompt='Practice only   •   B to exit';
      st.back=()=>f.session.end().then(()=>location.assign('/'));
    }
    let bits=0,leftX=0,leftY=0,rightX=0,rightY=0,hasRay=false,pad;
    hands.forEach(h=>h.visible=false);
    for(const src of f.session.inputSources){
      if(!src.gamepad||!['left','right'].includes(src.handedness))continue;
      const i=Number(src.handedness==='right'),gp=src.gamepad;
      const grip=src.gripSpace&&f.getPose(src.gripSpace,space);
      if(grip){hands[i].visible=true;pose(hands[i],grip.transform)}
      const [,,x=0,y=0]=gp.axes;
      for(const k of [0,1,3,4,5])if(gp.buttons[k]?.pressed)bits|=1<<(i*8+k);
      if(i){
        pad=gp;rightX=x;rightY=y;
        const target=f.getPose(src.targetRaySpace,space);
        if(target){pose(aim,target.transform);hasRay=true}
      } else {leftX=x;leftY=y;}
    }
    if(f.session.visibilityState==='visible-blurred'){reset();return}
    const edge=bits&~prior;prior=bits;
    const available=st.items.map(s=>s.split('/').pop().split('.')[0]).filter(k=>meshes[k]);
    const picked=available.find(k=>!inventory.includes(k));inventory=available;
    if(picked)equipped=picked;
    if(st.work&&st.prompt.includes('Saw Bar')&&available.includes('rasp'))equipped='rasp';
    if(st.work&&st.prompt.includes('Break Rock')&&available.includes('hammer'))equipped='hammer';
    if(!available.includes(equipped))equipped='';
    if(!st.modal && (edge&2))equipped=available[(available.indexOf(equipped)+1)%available.length]||'';
    if(!st.modal && (edge&512)){
      if(equipped){api.stored=equipped;equipped=''}
      else equipped=available.includes(api.stored)?api.stored:available.at(-1)||'';
    }
    for(const [name,mesh] of Object.entries(meshes))mesh.visible=name===equipped&&!st.modal;
    for(let i=0;i<2;i++){
      const close=(bits&(2<<(8*i)))||(i&&equipped&&!st.modal);
      curl[i]+=((close?1:.1)-curl[i])*Math.min(1,dt*18);grips[i]?.(curl[i]);
    }
    if(!st.modal){
      if(!latched&&Math.abs(rightX)>.72){turn(-Math.sign(rightX)*Math.PI/6);latched=true}
      if(Math.abs(rightX)<.33)latched=false;
    }

    const forward=new T.Vector3(0,0,-1).applyQuaternion(head.quaternion);
    const theta=Math.atan2(-forward.x,-forward.z),c=Math.cos(theta),s=Math.sin(theta);
    const radius=Math.hypot(leftX,leftY),power=st.modal||radius<.18?0:Math.min(1,(radius-.18)/.82)/radius;
    input.x=power*(leftX*c+leftY*s);input.z=power*(-leftX*s+leftY*c);
    base.position.x=-neutral.x;base.position.z=-neutral.z;
    base.position.y=st.height-neutral.y;
    base.rotation.set(0,0,0);
    base.updateWorldMatrix(true,true);
    const pointer=hasRay?aim:head;
    pointer.getWorldPosition(ray.origin);pointer.getWorldQuaternion(aimWorld);
    ray.direction.set(0,0,-1).applyQuaternion(aimWorld);
    raycast.ray.copy(ray);
    input.running=!st.modal && radius>.18 && (Boolean(bits&8)||radius>=(input.running ? .75:.90));
    if(!st.modal && !lab)st.info=(input.running?'RUN  •  ':'')+st.info;
    const hit=ui.update(stamp,st,equipped,raycast,rightY);
    aim.visible=hasRay;
    laser.scale.y=hit?.distance||1.25;laser.position.z=-laser.scale.y/2;
    const trigger=Boolean(bits&256);
    // Measure the working end in tracking space so joystick travel is never a strike.
    const tip=toolTip.set(0,equipped==='hammer'?.236:.28,equipped==='hammer'?-.082:0)
      .applyQuaternion(hands[1].quaternion).add(hands[1].position);
    if(!st.modal&&hands[1].visible&&st.work&&!trigger&&lastTool===equipped&&stamp-lastSample<100){
      const delta=tip.distanceTo(lastTip);
      if(delta<.16&&delta/dt>.18)travel+=delta;
      else travel=0;
      if(travel>(equipped==='hammer'?.135:.075)&&stamp-lastStrike>230){
        travel=0;lastStrike=stamp;tap('KeyE');
        pad?.hapticActuators?.[0]?.pulse?.(.32,45);
      }
    }else travel=0;
    lastSample=stamp;lastTool=equipped;lastTip.copy(tip);
    if(st.modal){
      if(edge&256)st.saw?tap('Space'):ui.press(hit,st);
      if(st.fight){
        if(!arrows&&Math.max(Math.abs(rightX),Math.abs(rightY))>.65){
          tap(Math.abs(rightX)>Math.abs(rightY)?rightX>0?'ArrowRight':'ArrowLeft':rightY>0?'ArrowDown':'ArrowUp');arrows=true;
        }
        if(Math.hypot(rightX,rightY)<.32)arrows=false;
      }
      if(edge&4096)st.fight||st.saw?tap('Enter'):ui.press(hit,st);
      if((edge&8192)||((edge&1)&&st.miniMap)||((edge&16)&&st.bagOpen))st.back?.();
    }else{
      if(edge&4096)tap(room?'KeyC':'Space');
      if(edge&8192)st.back?.();
      if(edge&16)room?tap('KeyH'):st.bag?.();
      if(edge&32)room?tap('KeyH'):tap('KeyZ');
      if(edge&1&&!room)tap('KeyM');
      if(!lab&&(edge&256)){
        held=true;repeatAt=stamp+320;fire('KeyE',true);
        pad?.hapticActuators?.[0]?.pulse?.(.24,50);
      }else if(held&&trigger&&stamp>=repeatAt&&!room&&st.work){
        repeatAt=stamp+115;fire('KeyE',true,true);
        pad?.hapticActuators?.[0]?.pulse?.(.16,35);
      }
    }
    if(held&&(!trigger||st.modal)){fire('KeyE',false);held=false}
    const sprint=!room&&input.running;
    if(sprint!==run){run=sprint;fire('ShiftLeft',run)}
    frame(stamp);
  }
  const aimWorld=new T.Quaternion(),toolTip=new T.Vector3(),lastTip=new T.Vector3();
  let lastSample=0,lastStrike=0,lastTool='',travel=0;
  const api={update,get neutralHeight(){return neutral?.y||0},get active(){return active},get ray(){return active&&neutral?ray:null},dispose(){
    clearInterval(check);button.onclick=null;reset();xr.getSession()?.end();base.remove(root);ui.dispose();
    root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  }};
  return api;
}
