import * as T from 'three';

// DOM controls are not part of the stereo framebuffer. Draw the same controls
// on a ray-addressable surface and forward hits to the original React handlers.
function mirror(ctx) {
  ctx.save();ctx.scale(1024/innerWidth,576/innerHeight);
  const draw=el=>{
    if(el.matches('style,script,a-scene,.touch-controls,.game-vignette,.interact-prompt'))return;
    const s=getComputedStyle(el),b=el.getBoundingClientRect();
    if(s.visibility==='hidden'||s.display==='none'||s.opacity==='0'||b.bottom<0||b.top>innerHeight)return;
    ctx.save();
    if(['auto','hidden','scroll'].includes(s.overflowY)){
      ctx.beginPath();ctx.rect(b.x,b.y,b.width,b.height);ctx.clip();
    }
    if(el!==document.querySelector('#root>div')){
      ctx.fillStyle=s.backgroundColor;
      ctx.fillRect(b.x,b.y,b.width,b.height);
      if(el.tagName==='BUTTON'||parseFloat(s.borderTopWidth)>0){
        ctx.strokeStyle=el.tagName==='BUTTON'?'#ff914c':s.borderTopColor;
        ctx.strokeRect(b.x,b.y,b.width,b.height);
      }
      if(el.tagName==='CANVAS'&&el.width&&el.height)ctx.drawImage(el,b.x,b.y,b.width,b.height);
      if(el.tagName==='IMG'&&el.naturalWidth)ctx.drawImage(el,b.x,b.y,b.width,b.height);
    }
    for(const child of el.childNodes){
      if(child.nodeType===1){draw(child);continue}
      if(child.nodeType!==3||!child.data.trim())continue;
      const r=document.createRange();r.selectNodeContents(child);
      const lines=r.getClientRects();
      ctx.fillStyle=s.color;ctx.font=s.fontWeight+' '+s.fontSize+' monospace';ctx.textBaseline='middle';
      if(lines.length===1){const a=lines[0];ctx.fillText(child.data.trim(),a.left,a.top+a.height/2,a.width)}
      else for(let i=0;i<child.length;i++){
        r.setStart(child,i);r.setEnd(child,i+1);const a=r.getBoundingClientRect();
        ctx.fillText(child.data[i],a.x,a.y+a.height/2);
      }
    }
    ctx.restore();
  };
  draw(document.querySelector('#root>div'));ctx.restore();
}
export function panel(head){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=576;
  const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  const board=new T.Mesh(new T.PlaneGeometry(1.62,.91125),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
  board.position.set(0,-.065,-1.36);board.renderOrder=1000;head.add(board);
  const dot=new T.Mesh(new T.CircleGeometry(.009,16),new T.MeshBasicMaterial({color:0xffb258,transparent:true,depthTest:false,depthWrite:false}));
  dot.renderOrder=1010;head.add(dot);
  let last=-Infinity,signature='';
  function text(value,x,y,size,width,color='#fafaff'){
    ctx.fillStyle=color;ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    let line='';
    for(const word of String(value||'').split(/\s+/)){
      if(line&&ctx.measureText(line+' '+word).width>width){ctx.fillText(line,x,y,width);line='';y+=size+5}
      line+=(line?' ':'')+word;
    }
    ctx.fillText(line,x,y,width);
  }
  return {
    update(now,st,tool,raycaster,axis){
      const hit=raycaster.intersectObject(board,false)[0];
      dot.visible=!!hit;
      if(hit){
        dot.position.copy(head.worldToLocal(hit.point.clone()));dot.position.z+=.008;
        hit.x=hit.uv.x*1024;hit.y=(1-hit.uv.y)*576;
        hit.el=document.elementFromPoint(hit.x*innerWidth/1024,hit.y*innerHeight/576);
        if(st.modal&&Math.abs(axis)>.35&&!st.fight){
          for(let el=hit.el;el;el=el.parentElement)if(el.scrollHeight>el.clientHeight+1){el.scrollTop+=axis*9;break}
        }
      }
      const key=JSON.stringify([st.modal,st.title,st.prompt,st.line,st.choices,st.info,tool]);
      if(key===signature&&(!st.modal||st.line||now-last<(st.saw?30:95)))return hit;
      last=now;signature=key;ctx.clearRect(0,0,1024,576);
      if(st.line){
        ctx.fillStyle='rgba(9,16,23,.95)';ctx.fillRect(38,112,948,410);
        text(st.title,512,155,23,900,'#ff9852');
        text(st.line,512,199,st.line.length>280?20:24,890);
        const list=st.choices||['Continue'];
        const w=906/list.length;
        list.forEach((o,i)=>{
          ctx.fillStyle='#79401f';ctx.fillRect(59+i*w,369,w-9,132);
          text(o,55+(i+.5)*w,404,21,w-27);
        });
      }else if(st.modal){
        ctx.fillStyle='rgba(9,15,23,.88)';ctx.fillRect(0,0,1024,576);mirror(ctx);
      }else{
        ctx.fillStyle='rgba(4,11,17,.76)';ctx.fillRect(144,8,736,77);
        text(st.title,512,30,20,707,'#ffad69');text(st.info,512,59,18,704);
        if(st.prompt||tool){
          ctx.fillStyle='rgba(4,11,17,.82)';ctx.fillRect(96,455,832,105);text((st.prompt||'').replace('[E]','RT'),512,482,23,810);
          text(tool?tool.toUpperCase()+'   /   GRIP TO STOW':'',512,538,16,700,'#ffc181');
        }
      }
      tex.needsUpdate=true;return hit;
    },
    press(hit,st){
      if(st.choices){
        if(hit&&hit.y>=369&&hit.y<=501&&hit.x>=59&&hit.x<965)st.pick(Math.floor((hit.x-59)*st.choices.length/906));
      }else if(st.continue)st.continue();
      else if(hit?.el?.closest('#root'))hit.el.click();
    },
    dispose(){tex.dispose();for(const o of [board,dot]){o.geometry.dispose();o.material.dispose()}}
  };
}
