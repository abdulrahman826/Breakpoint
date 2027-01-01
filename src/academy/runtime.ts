type Scene = Pick<
  typeof import("../gearbox/scene"),
  | "scene"
  | "parts"
  | "keyParts"
  | "views"
  | "live"
  | "update"
  | "home"
  | "zoom"
  | "play"
  | "pause"
>;
export const runtime = {} as {
  scene: Scene;
  preview?: (angle: number) => void;
};
