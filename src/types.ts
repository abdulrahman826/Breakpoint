import type { Scenario } from "./engine";
export type Part = {
  name: string;
  key: string;
  info: string;
  meshes: number[];
  hidden?: boolean;
  spin?: [number, number, number];
};
export type Machine = {
  id: string;
  name: string;
  domain: string;
  description: string;
  parts: Part[];
  cases: Scenario[];
  view: [number, number, number];
  omit: number[];
  skin?: Record<string, string>;
  detailCount?: number;
  animation?: string;
  credit?: { title: string; author: string; source: string; license: string };
};
export type Skill = {
  id: string;
  name: string;
  means: string;
  on: Record<
    string,
    { tests: string[]; dead_ends?: string[]; before?: string[] }
  >;
};
declare global {
  interface Window {
    catalog: Machine[];
    skills: Skill[];
    payload?: string;
  }
}
