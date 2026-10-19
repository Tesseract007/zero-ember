import type * as THREE from "three";

export type Point = [number, number, number];
export type StudyView = {
  id: string;
  label: string;
  position: Point;
  target: Point;
  note: string;
};
export type Study = {
  root: THREE.Group;
  views: StudyView[];
  background: string;
  ground: string;
  key: string;
  fill: string;
  exposure: number;
  update: (time: number, approval: number) => void;
};
