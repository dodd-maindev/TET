import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";

export function returnTeapot(ctrl,dt,props) {
      const p = props.teapot.position;
      const centered = Math.hypot(p.x,p.z+.67)<.01 && Math.abs(props.teapot.rotation.y)<.08;
      ctrl.restPos.set(0, TABLE_HEIGHT + (centered ? .019 : .23), -.67);
      props.teapot.position.lerp(ctrl.restPos, Math.min(1, dt * 10));
}
