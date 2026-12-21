import { storyState } from "../domain/StoryState.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { DebugQuickJumpHelper } from "./DebugQuickJumpHelper.js";

export function jumpBanyan(context, day) {
  return DebugQuickJumpHelper.runDay23Jump(context, `Gốc đa · Ngày ${day}`, "Chạy thử cảnh gốc đa", async () => {
    const app = context.application, player = app.playerController;
    storyState.day = day; storyState.chapter = day === 26 ? 3 : 4;
    if (day === 29) for (const part of ["M1", "M2", "M3"]) storyState.whistleParts.add(part);
    const position = player.vrm.scene.position;
    if (day === 26) position.set(-13.3, 0, -54.15);
    else position.set(-8, 0, -54);
    player.cameraRig.setMode("third", player.vrm.scene);
    player.cameraRig.yaw = Math.atan2(position.x + 10.4, position.z + 58.55);
    player.cameraRig.pitch = -.14;
    tetClockService.startNewDay(day === 26 ? 16 * 60 : 17 * 60 + 30);
  });
}
