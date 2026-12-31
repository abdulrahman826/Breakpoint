import type * as T from "three";
import type { Part } from "./src/types";
export type Detail = Part & { group: string; category: string };
export function assembly(id: string): {
  root: T.Group;
  entries: {
    info: Detail;
    cover: boolean;
    surfaces: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[];
  }[];
  pose: (f: number, angle: number, slip?: number) => void;
};
