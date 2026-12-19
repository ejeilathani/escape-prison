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
  const board=new T.Mesh(new T.PlaneGeometry(1.80,1.0125),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
  board.position.set(0,-.065,-1.36);board.renderOrder=1000;head.add(board);
  const dot=new T.Mesh(new T.CircleGeometry(.009,16),new T.MeshBasicMaterial({color:0xffb258,transparent:true,depthTest:false,depthWrite:false}));
  dot.renderOrder=1010;head.add(dot);
  let last=-Infinity,signature='';
  let page=0, pages=1, dialogue='', targets=[];
  function wrap(value,size,width){
    ctx.font='bold '+size+'px sans-serif';
    const lines=[];
    let line='';
    for(let word of String(value||'').trim().split(/\s+/)){
      if(line && ctx.measureText(line+' '+word).width>width){lines.push(line);line=''}
      while(word.length>1 && ctx.measureText(word).width>width){
        let i=1;
        while(i<word.length && ctx.measureText(word.slice(0,i+1)).width<=width)i++;
        lines.push(word.slice(0,i));word=word.slice(i);
      }
      line+=(line?' ':'')+word;
    }
    return [...lines,line];
  }
  function text(value,x,y,size,width,color='#fafaff',rows=1){
    let lines=wrap(value,size,width);
    while(lines.length>rows && size>14)lines=wrap(value,--size,width);
    if(lines.length>rows)lines=[...lines.slice(0,rows-1),lines.slice(rows-1).join(' ')];
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    lines.forEach((line,i)=>ctx.fillText(line,x,y+i*(size+4),width));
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
      const id=JSON.stringify([st.line,st.choices]);
      if(id!==dialogue){dialogue=id;page=0;targets=[]}
      const key=JSON.stringify([page,st.modal,st.title,st.prompt,st.line,st.choices,st.info,tool]);
      if(key===signature&&(!st.modal||st.line||now-last<(st.saw?30:95)))return hit;
      last=now;signature=key;ctx.clearRect(0,0,1024,576);
      if(st.line){
        ctx.fillStyle='rgba(9,16,23,.97)';ctx.fillRect(16,24,992,528);
        text(st.title,512,58,23,940,'#ff9852');
        const lines=wrap(st.line,26,920), per=st.choices?7:st.introControls?9:10;
        if(st.introControls)text('Left stick: push fully to run   •   Right stick: turn   •   Right trigger: use',512,412,20,918,'#ffb578');
        pages=Math.ceil(lines.length/per);
        lines.slice(page*per,(page+1)*per).forEach((line,i)=>text(line,512,103+i*32,26,926));
        targets=[];
        if(st.choices && page===pages-1){
          const h=188/st.choices.length;
          st.choices.forEach((label,i)=>{
            const y=342+i*h;
            targets.push({y,h:h-5});
            ctx.fillStyle='#724023';ctx.fillRect(42,y,940,h-5);
            text(label,512,y+Math.min(24,(h-5)/2),22,910,'#fff',Math.max(1,Math.floor((h-6)/26)));
          });
        }else{
          ctx.fillStyle='#724023';ctx.fillRect(44,448,936,76);
          text((pages>1?(page+1)+' / '+pages+'    •    ':'')+'A or right trigger   /   '+(page+1<pages?'Next page':'Continue'),512,486,23,898);
        }
      }else if(st.modal){
        ctx.fillStyle='rgba(9,15,23,.88)';ctx.fillRect(0,0,1024,576);mirror(ctx);
      }else{
        ctx.fillStyle='rgba(4,11,17,.76)';ctx.fillRect(144,8,736,77);
        text(st.title,512,30,20,707,'#ffad69');text(st.info,512,59,18,704);
        if(st.prompt||tool){
          ctx.fillStyle='rgba(4,11,17,.82)';ctx.fillRect(48,404,928,157);text((st.prompt||'').replaceAll('[E]','Right trigger').replaceAll('[Z]','Y'),512,432,22,884,'#fafaff',4);
          text(tool?tool.toUpperCase()+'   /   RIGHT GRIP TO STOW':'',512,538,16,700,'#ffc181');
        }
      }
      tex.needsUpdate=true;return hit;
    },
    press(hit,st){
      if(st.line && page+1<pages){page++;signature='';return}
      if(st.choices){
        const i=hit&&hit.x>=42&&hit.x<=982?targets.findIndex(t=>hit.y>=t.y&&hit.y<t.y+t.h):-1;
        if(i>=0)st.pick(i);
      }else if(st.continue)st.continue();
      else if(hit?.el?.closest('#root'))hit.el.click();
    },
    dispose(){tex.dispose();for(const o of [board,dot]){o.geometry.dispose();o.material.dispose()}}
  };
}
