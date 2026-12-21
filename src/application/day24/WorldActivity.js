import * as T from "three";
import { Day22MiniGamePresenter } from "../../presentation/Day22MiniGamePresenter.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

export const p=(vi,en)=>i18n.pick(vi,en);
export const sound=id=>tetSfx.play(id,.85);
const up=new T.Vector3(0,1,0);

// A close-up uses the live scene, its normal renderer and its real objects.
export function startWorldTask(ctrl,task,finish){
  if(ctrl.worldTask)return;
  const rig=ctrl.cameraRig, cam=rig.camera, avatar=ctrl.vrm.scene, hud=new Day22MiniGamePresenter();
  const old={lock:rig.allowPointerLock,input:rig.isInputLocked,mouse:!!document.pointerLockElement,
    pos:cam.position.clone(),q:cam.quaternion.clone(),visible:avatar.visible};
  const events=new AbortController(),ray=new T.Raycaster(),ndc=new T.Vector2();
  const on=(type,fn)=>window.addEventListener(type,fn,{capture:true,signal:events.signal});
  const canvas=rig.environment.renderer.domElement;
  let time=0,id,previous="",ended=false;
  const plane=new T.Plane(up,-(task.height??0));
  function close(commit){
    if(ended)return;
    ended=true;events.abort();hud.hide();task.cancel?.();task.dispose?.(commit);
    cam.position.copy(old.pos);cam.quaternion.copy(old.q);avatar.visible=old.visible;
    document.body.classList.remove("world-activity");
    ctrl.worldTask=null;ctrl.cameraLockedByActivity=false;
    rig.allowPointerLock=old.lock;rig.setInputLocked(old.input);
    if(commit)finish(task);
    task.onExit?.(ctrl,commit);
    if(old.mouse && (!commit || task.restore))rig.requestLock();
  }
  function pointer(e){
    if(task.dialogue?.isOpen)return;
    if(time<.42 || task.done || e.button>0)return;
    const type=e.type.slice(7);
    if(type==="down" && id==null && e.target===canvas){
      id=e.pointerId;canvas.setPointerCapture(id);
    }
    if(id!==e.pointerId)return;
    const r=canvas.getBoundingClientRect();
    ndc.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    cam.updateMatrixWorld();ray.setFromCamera(ndc,cam);
    const hit=ray.ray.intersectPlane(plane,new T.Vector3());
    if(type==="cancel")task.cancel?.();
    else task.input(type,hit,ray,ndc.clone());
    if(type==="up"||type==="cancel")id=null;
    e.stopImmediatePropagation();e.preventDefault();
  }
  on("keydown",e=>{
    if(task.dialogue?.isOpen && (e.key==="Enter" || e.key===" ") && !e.repeat)return;
    e.stopImmediatePropagation();
    if(!task.dialogue?.isOpen && e.key==="Escape"){e.preventDefault();close(false);}
  });
  for(const type of ["pointerdown","pointerup","pointermove","pointercancel"])on(type,pointer);
  ctrl.input.keys.clear();ctrl.input.setVirtualAxes(0,0,false);ctrl.velocity.set(0,0,0);
  rig.setOverviewHold(false);rig.allowPointerLock=false;rig.setInputLocked(true);
  ctrl.cameraLockedByActivity=true;avatar.visible=false;
  document.body.classList.add("world-activity");
  ctrl.worldTask={update(dt){
    time+=dt;
    const u=Math.min(1,time/.42),blend=u*u*(3-2*u);
    if(u===1)task.update?.(dt);
    cam.position.copy(task.eye);cam.lookAt(task.look);
    cam.position.lerp(old.pos,1-blend);cam.quaternion.slerp(old.q,1-blend);
    if(task.dialogue?.isOpen){
      if(id!=null && canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
      id=null;
      if(previous){hud.hide();previous="";}
      return;
    }
    const label=task.tip, pct=Math.round(task.progress??0);
    const key=label+pct+Boolean(task.done);
    if(key!==previous){
      hud.show(label,pct,task.done?{label:p("Xong","Finish"),onClick:()=>close(true)}:null);
      previous=key;
    }
  }};
}
