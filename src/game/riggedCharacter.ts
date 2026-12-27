import * as THREE from 'three';
import type { CharacterGender } from './profileRules';
import { exportObjectToGlb } from './glbExport';

export type RiggedAnimName =
  | 'Idle'
  | 'Walk'
  | 'Run'
  | 'Jump'
  | 'ApproachCar'
  | 'ReachDoorHandle'
  | 'OpenDriverDoor'
  | 'EnterCar'
  | 'SitDriver'
  | 'CloseDriverDoor'
  | 'StartEngine'
  | 'Drive'
  | 'SteerLeft'
  | 'SteerRight'
  | 'Brake'
  | 'ExitCar'
  | 'CloseDoor'
  | 'SitChair'
  | 'SitSofa'
  | 'LieBed'
  | 'Sleep'
  | 'Eat'
  | 'UsePhone'
  | 'StandUp'
  | 'FarmPlow'
  | 'FarmPlant'
  | 'FarmWater'
  | 'FarmHarvest';

export interface RiggedCharacterHandle {
  gender: CharacterGender;
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  clips: THREE.AnimationClip[];
  activeClip: RiggedAnimName;
  play: (name: RiggedAnimName, fadeSeconds?: number) => void;
  update: (dt: number) => void;
  exportGlb: (fileName?: string) => Promise<boolean>;
  dispose: () => void;
}

function rotTrack(
  nodeName: string,
  times: number[],
  eulers: Array<[number, number, number]>,
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulers) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function posTrack(
  nodeName: string,
  times: number[],
  pts: Array<[number, number, number]>,
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const [x, y, z] of pts) values.push(x, y, z);
  return new THREE.VectorKeyframeTrack(`${nodeName}.position`, times, values);
}

function buildClips(): THREE.AnimationClip[] {
  const make = (name: RiggedAnimName, duration: number, tracks: THREE.KeyframeTrack[]) =>
    new THREE.AnimationClip(name, duration, tracks);

  const neutralHipsY = 0.94;

  return [
    make('Idle', 2.4, [
      posTrack('Hips', [0, 1.2, 2.4], [[0, neutralHipsY, 0], [0, neutralHipsY + 0.018, 0], [0, neutralHipsY, 0]]),
      rotTrack('Chest', [0, 1.2, 2.4], [[0, 0, 0], [0.03, 0, 0], [0, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 1.2, 2.4], [[0.06, 0, 0.14], [0.08, 0, 0.16], [0.06, 0, 0.14]]),
      rotTrack('RightUpperArm', [0, 1.2, 2.4], [[0.06, 0, -0.14], [0.08, 0, -0.16], [0.06, 0, -0.14]]),
      rotTrack('Head', [0, 1.2, 2.4], [[0, -0.05, 0], [0.03, 0.06, 0], [0, -0.05, 0]]),
    ]),
    make('Walk', 0.9, [
      posTrack('Hips', [0, 0.225, 0.45, 0.675, 0.9], [
        [0, neutralHipsY, 0], [0, neutralHipsY + 0.04, 0], [0, neutralHipsY, 0], [0, neutralHipsY + 0.04, 0], [0, neutralHipsY, 0],
      ]),
      rotTrack('LeftUpperLeg', [0, 0.45, 0.9], [[0.5, 0, 0], [-0.48, 0, 0], [0.5, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.45, 0.9], [[-0.48, 0, 0], [0.5, 0, 0], [-0.48, 0, 0]]),
      rotTrack('LeftLowerLeg', [0, 0.45, 0.9], [[0.08, 0, 0], [0.55, 0, 0], [0.08, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 0.45, 0.9], [[0.55, 0, 0], [0.08, 0, 0], [0.55, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 0.45, 0.9], [[-0.42, 0, 0.14], [0.38, 0, 0.14], [-0.42, 0, 0.14]]),
      rotTrack('RightUpperArm', [0, 0.45, 0.9], [[0.38, 0, -0.14], [-0.42, 0, -0.14], [0.38, 0, -0.14]]),
      rotTrack('Spine', [0, 0.45, 0.9], [[0.04, -0.08, 0], [0.04, 0.08, 0], [0.04, -0.08, 0]]),
    ]),
    make('Run', 0.6, [
      posTrack('Hips', [0, 0.15, 0.3, 0.45, 0.6], [
        [0, neutralHipsY - 0.02, 0], [0, neutralHipsY + 0.09, 0], [0, neutralHipsY - 0.02, 0], [0, neutralHipsY + 0.09, 0], [0, neutralHipsY - 0.02, 0],
      ]),
      rotTrack('Spine', [0, 0.6], [[0.2, 0, 0], [0.2, 0, 0]]),
      rotTrack('LeftUpperLeg', [0, 0.3, 0.6], [[0.85, 0, 0], [-0.72, 0, 0], [0.85, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.3, 0.6], [[-0.72, 0, 0], [0.85, 0, 0], [-0.72, 0, 0]]),
      rotTrack('LeftLowerLeg', [0, 0.3, 0.6], [[0.25, 0, 0], [1.1, 0, 0], [0.25, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 0.3, 0.6], [[1.1, 0, 0], [0.25, 0, 0], [1.1, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 0.3, 0.6], [[-0.85, 0, 0.16], [0.82, 0, 0.16], [-0.85, 0, 0.16]]),
      rotTrack('RightUpperArm', [0, 0.3, 0.6], [[0.82, 0, -0.16], [-0.85, 0, -0.16], [0.82, 0, -0.16]]),
    ]),
    make('Jump', 0.75, [
      posTrack('Hips', [0, 0.16, 0.42, 0.75], [
        [0, neutralHipsY - 0.18, 0], [0, neutralHipsY + 0.34, 0], [0, neutralHipsY + 0.24, 0], [0, neutralHipsY, 0],
      ]),
      rotTrack('LeftUpperLeg', [0, 0.25, 0.75], [[0.55, 0, 0], [-0.45, 0, 0], [0, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.25, 0.75], [[0.55, 0, 0], [-0.28, 0, 0], [0, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 0.3, 0.75], [[-0.4, 0, 0.2], [-2.1, 0, 0.35], [0, 0, 0.14]]),
      rotTrack('RightUpperArm', [0, 0.3, 0.75], [[-0.4, 0, -0.2], [-2.1, 0, -0.35], [0, 0, -0.14]]),
    ]),
    make('ApproachCar', 0.6, [
      posTrack('Hips', [0, 0.3, 0.6], [[0, neutralHipsY, 0], [0, neutralHipsY + 0.03, 0], [0, neutralHipsY, 0]]),
      rotTrack('LeftUpperLeg', [0, 0.3, 0.6], [[0.35, 0, 0], [-0.35, 0, 0], [0.1, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.3, 0.6], [[-0.35, 0, 0], [0.35, 0, 0], [-0.1, 0, 0]]),
      rotTrack('RightUpperArm', [0, 0.6], [[0, 0, -0.14], [-0.65, 0, -0.12]]),
    ]),
    make('ReachDoorHandle', 0.45, [
      rotTrack('RightUpperArm', [0, 0.45], [[-0.1, 0, -0.12], [-1.25, -0.18, -0.05]]),
      rotTrack('RightForeArm', [0, 0.45], [[0, 0, 0], [-0.35, 0, 0]]),
      rotTrack('Spine', [0, 0.45], [[0, 0, 0], [0.12, -0.15, 0]]),
    ]),
    make('OpenDriverDoor', 0.55, [
      rotTrack('RightUpperArm', [0, 0.55], [[-1.25, -0.18, -0.05], [-0.85, -0.65, -0.25]]),
      rotTrack('Spine', [0, 0.55], [[0.12, -0.15, 0], [0.06, 0.25, 0]]),
    ]),
    make('EnterCar', 1.0, [
      posTrack('Hips', [0, 0.45, 1.0], [[0, neutralHipsY, 0], [0.18, 0.72, 0.08], [0.38, 0.58, 0]]),
      rotTrack('LeftUpperLeg', [0, 0.45, 1.0], [[0, 0, 0], [-1.25, 0.2, 0], [-1.42, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.5, 1.0], [[0, 0, 0], [-0.6, 0, 0], [-1.42, 0, 0]]),
      rotTrack('LeftLowerLeg', [0, 1.0], [[0, 0, 0], [1.35, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 1.0], [[0, 0, 0], [1.35, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 1.0], [[0, 0, 0.14], [-1.05, 0, 0.12]]),
      rotTrack('RightUpperArm', [0, 1.0], [[0, 0, -0.14], [-1.05, 0, -0.12]]),
    ]),
    make('SitDriver', 1.2, [
      posTrack('Hips', [0, 1.2], [[0, 0.56, 0], [0, 0.56, 0]]),
      rotTrack('LeftUpperLeg', [0, 1.2], [[-1.42, 0, 0.08], [-1.42, 0, 0.08]]),
      rotTrack('RightUpperLeg', [0, 1.2], [[-1.42, 0, -0.08], [-1.42, 0, -0.08]]),
      rotTrack('LeftLowerLeg', [0, 1.2], [[1.35, 0, 0], [1.35, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 1.2], [[1.35, 0, 0], [1.35, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 1.2], [[-1.08, 0.12, 0.18], [-1.08, 0.12, 0.18]]),
      rotTrack('RightUpperArm', [0, 1.2], [[-1.08, -0.12, -0.18], [-1.08, -0.12, -0.18]]),
    ]),
    make('CloseDriverDoor', 0.45, [
      posTrack('Hips', [0, 0.45], [[0, 0.56, 0], [0, 0.56, 0]]),
      rotTrack('LeftUpperArm', [0, 0.25, 0.45], [[-1.1, 0.65, 0.35], [-1.05, 0.2, 0.2], [-1.08, 0.12, 0.18]]),
      rotTrack('LeftUpperLeg', [0, 0.45], [[-1.42, 0, 0], [-1.42, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.45], [[-1.42, 0, 0], [-1.42, 0, 0]]),
    ]),
    make('StartEngine', 0.55, [
      posTrack('Hips', [0, 0.55], [[0, 0.56, 0], [0, 0.56, 0]]),
      rotTrack('RightUpperArm', [0, 0.28, 0.55], [[-1.08, -0.12, -0.18], [-1.18, -0.35, 0.05], [-1.08, -0.12, -0.18]]),
      rotTrack('LeftUpperLeg', [0, 0.55], [[-1.42, 0, 0], [-1.42, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.55], [[-1.42, 0, 0], [-1.42, 0, 0]]),
    ]),
    make('Drive', 1.6, [
      posTrack('Hips', [0, 0.8, 1.6], [[0, 0.56, 0], [0, 0.575, 0], [0, 0.56, 0]]),
      rotTrack('LeftUpperLeg', [0, 1.6], [[-1.42, 0, 0.08], [-1.42, 0, 0.08]]),
      rotTrack('RightUpperLeg', [0, 1.6], [[-1.42, 0, -0.08], [-1.42, 0, -0.08]]),
      rotTrack('LeftLowerLeg', [0, 1.6], [[1.35, 0, 0], [1.35, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 1.6], [[1.35, 0, 0], [1.35, 0, 0]]),
      rotTrack('LeftUpperArm', [0, 0.8, 1.6], [[-1.08, 0.14, 0.18], [-1.04, 0.18, 0.16], [-1.08, 0.14, 0.18]]),
      rotTrack('RightUpperArm', [0, 0.8, 1.6], [[-1.08, -0.14, -0.18], [-1.12, -0.18, -0.16], [-1.08, -0.14, -0.18]]),
    ]),
    make('SteerLeft', 0.5, [
      rotTrack('Spine', [0, 0.5], [[0, 0, 0.08], [0, 0, 0.08]]),
      rotTrack('LeftUpperArm', [0, 0.5], [[-0.95, 0.25, 0.22], [-0.95, 0.25, 0.22]]),
      rotTrack('RightUpperArm', [0, 0.5], [[-1.22, -0.25, -0.12], [-1.22, -0.25, -0.12]]),
    ]),
    make('SteerRight', 0.5, [
      rotTrack('Spine', [0, 0.5], [[0, 0, -0.08], [0, 0, -0.08]]),
      rotTrack('LeftUpperArm', [0, 0.5], [[-1.22, 0.25, 0.12], [-1.22, 0.25, 0.12]]),
      rotTrack('RightUpperArm', [0, 0.5], [[-0.95, -0.25, -0.22], [-0.95, -0.25, -0.22]]),
    ]),
    make('Brake', 0.4, [
      rotTrack('Spine', [0, 0.4], [[0.14, 0, 0], [0.14, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 0.4], [[1.15, 0, 0], [1.15, 0, 0]]),
    ]),
    make('ExitCar', 0.9, [
      posTrack('Hips', [0, 0.45, 0.9], [[0.3, 0.56, 0], [0.1, 0.72, 0.08], [0, neutralHipsY, 0]]),
      rotTrack('LeftUpperLeg', [0, 0.9], [[-1.42, 0, 0], [0, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.9], [[-1.42, 0, 0], [0, 0, 0]]),
      rotTrack('LeftLowerLeg', [0, 0.9], [[1.35, 0, 0], [0, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 0.9], [[1.35, 0, 0], [0, 0, 0]]),
    ]),
    make('CloseDoor', 0.42, [
      rotTrack('RightUpperArm', [0, 0.2, 0.42], [[-0.95, -0.35, -0.15], [-0.35, -0.1, -0.15], [0.06, 0, -0.14]]),
    ]),
    make('SitChair', 1.2, [
      posTrack('Hips', [0, 1.2], [[0, 0.54, 0], [0, 0.54, 0]]),
      rotTrack('LeftUpperLeg', [0, 1.2], [[-1.48, 0, 0.05], [-1.48, 0, 0.05]]),
      rotTrack('RightUpperLeg', [0, 1.2], [[-1.48, 0, -0.05], [-1.48, 0, -0.05]]),
      rotTrack('LeftLowerLeg', [0, 1.2], [[1.45, 0, 0], [1.45, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 1.2], [[1.45, 0, 0], [1.45, 0, 0]]),
    ]),
    make('SitSofa', 1.8, [
      posTrack('Hips', [0, 1.8], [[0, 0.5, 0], [0, 0.5, 0]]),
      rotTrack('Spine', [0, 1.8], [[-0.18, 0, 0], [-0.18, 0, 0]]),
      rotTrack('LeftUpperLeg', [0, 1.8], [[-1.35, 0, 0.08], [-1.35, 0, 0.08]]),
      rotTrack('RightUpperLeg', [0, 1.8], [[-1.35, 0, -0.08], [-1.35, 0, -0.08]]),
      rotTrack('LeftLowerLeg', [0, 1.8], [[1.25, 0, 0], [1.25, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 1.8], [[1.25, 0, 0], [1.25, 0, 0]]),
    ]),
    make('LieBed', 2.0, [
      posTrack('Hips', [0, 2.0], [[0, 0.62, 0], [0, 0.62, 0]]),
      rotTrack('Hips', [0, 2.0], [[-Math.PI / 2, 0, 0], [-Math.PI / 2, 0, 0]]),
    ]),
    make('Sleep', 2.4, [
      posTrack('Hips', [0, 1.2, 2.4], [[0, 0.62, 0], [0, 0.64, 0], [0, 0.62, 0]]),
      rotTrack('Hips', [0, 2.4], [[-Math.PI / 2, 0, 0], [-Math.PI / 2, 0, 0]]),
      rotTrack('Head', [0, 2.4], [[0, 0.28, 0], [0, 0.28, 0]]),
    ]),
    make('Eat', 1.2, [
      posTrack('Hips', [0, 1.2], [[0, 0.54, 0], [0, 0.54, 0]]),
      rotTrack('LeftUpperLeg', [0, 1.2], [[-1.48, 0, 0], [-1.48, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 1.2], [[-1.48, 0, 0], [-1.48, 0, 0]]),
      rotTrack('RightUpperArm', [0, 0.6, 1.2], [[-0.65, 0, -0.1], [-1.45, -0.25, 0.1], [-0.65, 0, -0.1]]),
      rotTrack('Head', [0, 0.6, 1.2], [[0.15, 0, 0], [0.28, 0, 0], [0.15, 0, 0]]),
    ]),
    make('UsePhone', 1.8, [
      rotTrack('RightUpperArm', [0, 0.9, 1.8], [[-0.9, -0.15, -0.1], [-0.96, -0.2, -0.08], [-0.9, -0.15, -0.1]]),
      rotTrack('RightForeArm', [0, 1.8], [[-0.65, 0, 0], [-0.65, 0, 0]]),
      rotTrack('Head', [0, 1.8], [[0.24, 0, 0], [0.24, 0, 0]]),
    ]),
    make('StandUp', 0.6, [
      posTrack('Hips', [0, 0.6], [[0, 0.54, 0], [0, neutralHipsY, 0]]),
      rotTrack('LeftUpperLeg', [0, 0.6], [[-1.4, 0, 0], [0, 0, 0]]),
      rotTrack('RightUpperLeg', [0, 0.6], [[-1.4, 0, 0], [0, 0, 0]]),
    ]),
    // Repeated two-handed digging / hoe swing motion
    make('FarmPlow', 1.2, [
      posTrack('Hips', [0, 0.3, 0.6, 0.9, 1.2], [
        [0, neutralHipsY - 0.04, 0],
        [0, neutralHipsY - 0.14, 0.04],
        [0, neutralHipsY - 0.03, -0.02],
        [0, neutralHipsY - 0.14, 0.04],
        [0, neutralHipsY - 0.04, 0],
      ]),
      rotTrack('Spine', [0, 0.3, 0.6, 0.9, 1.2], [
        [0.24, -0.1, 0],
        [0.52, 0.12, 0],
        [0.22, -0.08, 0],
        [0.52, 0.12, 0],
        [0.24, -0.1, 0],
      ]),
      rotTrack('Head', [0, 0.3, 0.6, 0.9, 1.2], [
        [0.22, 0, 0],
        [0.36, 0, 0],
        [0.2, 0, 0],
        [0.36, 0, 0],
        [0.22, 0, 0],
      ]),
      rotTrack('LeftUpperLeg', [0, 1.2], [[-0.28, 0, 0.08], [-0.28, 0, 0.08]]),
      rotTrack('RightUpperLeg', [0, 1.2], [[0.24, 0, -0.08], [0.24, 0, -0.08]]),
      rotTrack('LeftUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
        [-1.35, -0.18, 0.14],
        [-0.42, -0.12, 0.08],
        [-1.35, -0.18, 0.14],
        [-0.42, -0.12, 0.08],
        [-1.35, -0.18, 0.14],
      ]),
      rotTrack('RightUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
        [-1.45, 0.22, -0.14],
        [-0.48, 0.16, -0.08],
        [-1.45, 0.22, -0.14],
        [-0.48, 0.16, -0.08],
        [-1.45, 0.22, -0.14],
      ]),
      rotTrack('RightForeArm', [0, 0.3, 0.6, 0.9, 1.2], [
        [-0.65, 0, 0],
        [-0.18, 0, 0],
        [-0.65, 0, 0],
        [-0.18, 0, 0],
        [-0.65, 0, 0],
      ]),
    ]),
    // Crouch down & carefully place seeds into soil hole
    make('FarmPlant', 1.2, [
      posTrack('Hips', [0, 0.4, 0.8, 1.2], [
        [0, neutralHipsY - 0.18, 0],
        [0, neutralHipsY - 0.32, 0.05],
        [0, neutralHipsY - 0.28, 0.04],
        [0, neutralHipsY - 0.18, 0],
      ]),
      rotTrack('Spine', [0, 0.4, 0.8, 1.2], [
        [0.45, 0, 0],
        [0.72, 0.08, 0],
        [0.64, -0.08, 0],
        [0.45, 0, 0],
      ]),
      rotTrack('LeftUpperLeg', [0, 0.4, 1.2], [[-0.75, 0, 0.14], [-1.08, 0, 0.18], [-0.75, 0, 0.14]]),
      rotTrack('RightUpperLeg', [0, 0.4, 1.2], [[-0.72, 0, -0.14], [-1.02, 0, -0.18], [-0.72, 0, -0.14]]),
      rotTrack('LeftLowerLeg', [0, 0.4, 1.2], [[0.82, 0, 0], [1.18, 0, 0], [0.82, 0, 0]]),
      rotTrack('RightLowerLeg', [0, 0.4, 1.2], [[0.78, 0, 0], [1.12, 0, 0], [0.78, 0, 0]]),
      rotTrack('RightUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
        [-0.75, 0.05, -0.1],
        [-1.32, 0.18, -0.05],
        [-0.85, -0.08, -0.12],
        [-1.35, 0.12, -0.06],
        [-0.75, 0.05, -0.1],
      ]),
      rotTrack('LeftUpperArm', [0, 0.4, 1.2], [
        [-0.45, 0, 0.18],
        [-0.68, -0.12, 0.22],
        [-0.45, 0, 0.18],
      ]),
      rotTrack('Head', [0, 0.6, 1.2], [[0.38, 0, 0], [0.48, 0, 0], [0.38, 0, 0]]),
    ]),
    // Standing tilted pour sweeping watering arc left-to-right
    make('FarmWater', 1.2, [
      posTrack('Hips', [0, 0.6, 1.2], [
        [0, neutralHipsY - 0.02, 0],
        [0, neutralHipsY - 0.06, 0.02],
        [0, neutralHipsY - 0.02, 0],
      ]),
      rotTrack('Spine', [0, 0.3, 0.6, 0.9, 1.2], [
        [0.18, -0.22, 0],
        [0.24, 0, 0],
        [0.26, 0.22, 0],
        [0.24, 0, 0],
        [0.18, -0.22, 0],
      ]),
      rotTrack('RightUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
        [-0.95, -0.25, -0.12],
        [-1.12, 0, -0.16],
        [-0.95, 0.25, -0.12],
        [-1.12, 0, -0.16],
        [-0.95, -0.25, -0.12],
      ]),
      rotTrack('RightForeArm', [0, 0.6, 1.2], [[-0.45, 0, -0.18], [-0.58, 0, -0.32], [-0.45, 0, -0.18]]),
      rotTrack('LeftUpperArm', [0, 0.6, 1.2], [[-0.25, 0, 0.24], [-0.36, 0, 0.28], [-0.25, 0, 0.24]]),
      rotTrack('Head', [0, 0.3, 0.9, 1.2], [[0.22, -0.18, 0], [0.28, 0.16, 0], [0.25, -0.12, 0], [0.22, -0.18, 0]]),
    ]),
    // Bend down grab ripe crop, pull up strongly, raise arms celebrating
    make('FarmHarvest', 1.2, [
      posTrack('Hips', [0, 0.35, 0.72, 1.0, 1.2], [
        [0, neutralHipsY, 0],
        [0, neutralHipsY - 0.26, 0.04],
        [0, neutralHipsY + 0.04, 0],
        [0, neutralHipsY + 0.06, 0],
        [0, neutralHipsY, 0],
      ]),
      rotTrack('Spine', [0, 0.35, 0.72, 1.2], [
        [0.08, 0, 0],
        [0.68, 0, 0],
        [-0.08, 0, 0],
        [0.08, 0, 0],
      ]),
      rotTrack('LeftUpperLeg', [0, 0.35, 0.72, 1.2], [
        [0, 0, 0.06],
        [-0.78, 0, 0.12],
        [0, 0, 0.06],
        [0, 0, 0.06],
      ]),
      rotTrack('RightUpperLeg', [0, 0.35, 0.72, 1.2], [
        [0, 0, -0.06],
        [-0.78, 0, -0.12],
        [0, 0, -0.06],
        [0, 0, -0.06],
      ]),
      rotTrack('LeftUpperArm', [0, 0.35, 0.72, 0.96, 1.2], [
        [-0.2, 0, 0.15],
        [-1.35, -0.18, 0.1],
        [-0.7, 0, 0.2],
        [-2.35, 0, 0.28],
        [-0.2, 0, 0.15],
      ]),
      rotTrack('RightUpperArm', [0, 0.35, 0.72, 0.96, 1.2], [
        [-0.2, 0, -0.15],
        [-1.35, 0.18, -0.1],
        [-0.7, 0, -0.2],
        [-2.35, 0, -0.28],
        [-0.2, 0, -0.15],
      ]),
      rotTrack('Head', [0, 0.35, 0.96, 1.2], [
        [0, 0, 0],
        [0.32, 0, 0],
        [-0.18, 0, 0],
        [0, 0, 0],
      ]),
    ]),
  ];
}

export function buildRiggedCharacter(gender: CharacterGender): RiggedCharacterHandle {
  const isFemale = gender === 'female';
  const root = new THREE.Group();
  root.name = isFemale ? 'RiggedFemaleCharacter' : 'RiggedMaleCharacter';

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Materials matching the attached male & female black streetwear references!
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: isFemale ? 0xf5d6c6 : 0xe9bfa4, roughness: 0.62 }),
  );
  const hoodieMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15181f, roughness: 0.78 }));
  const innerTeeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
  const cargoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 }));
  const shoeWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 }));
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({ color: isFemale ? 0x1c1410 : 0x181512, roughness: 0.7 }),
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.1, metalness: 0.85 }),
  );
  const accentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }));

  // Skeleton hierarchy
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.94, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(isFemale ? 0.34 : 0.36, 0.18, 0.22)),
    cargoMat,
  );
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.12, 0);
  hips.add(spine);

  const chest = new THREE.Group();
  chest.name = 'Chest';
  chest.position.set(0, 0.22, 0);
  spine.add(chest);

  // Inner white tee / crop top
  const teeMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(isFemale ? 0.3 : 0.38, isFemale ? 0.36 : 0.44, 0.21)),
    innerTeeMat,
  );
  teeMesh.position.y = 0.04;
  teeMesh.castShadow = true;
  chest.add(teeMesh);

  // Open black zip hoodie panels (cropped slightly for female!)
  const jacketH = isFemale ? 0.26 : 0.46;
  const jacketY = isFemale ? 0.11 : 0.04;
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isFemale ? 0.12 : 0.14, jacketH, 0.24)),
      hoodieMat,
    );
    panel.position.set(side * (isFemale ? 0.12 : 0.145), jacketY, 0.005);
    panel.castShadow = true;
    chest.add(panel);
  }
  const backPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(isFemale ? 0.32 : 0.41, jacketH, 0.1)),
    hoodieMat,
  );
  backPanel.position.set(0, jacketY, -0.075);
  chest.add(backPanel);

  // Minimalist white chest tick accent
  const tick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.018, 0.01)), accentMat);
  tick.position.set(isFemale ? 0.12 : 0.14, 0.17, 0.13);
  tick.rotation.z = 0.28;
  chest.add(tick);

  // Hoodie collar hood bunched neatly behind neck
  const hoodBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), hoodieMat);
  hoodBack.scale.set(1.2, 0.72, 0.85);
  hoodBack.position.set(0, 0.27, -0.11);
  chest.add(hoodBack);

  // Neck & Head
  const neck = new THREE.Group();
  neck.name = 'Neck';
  neck.position.set(0, 0.28, 0);
  chest.add(neck);
  const neckMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.11, 8)), skinMat);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.18, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 16, 14)), skinMat);
  headMesh.scale.set(0.92, 1.05, 0.96);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Stylized eyes & lips
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.016, 6, 6));
  const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.045, 0.018, 0.116);
    head.add(eye);
  }
  const lips = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.048, 0.012, 0.015)),
    trackMat(new THREE.MeshStandardMaterial({ color: isFemale ? 0xbe123c : 0xb45309, roughness: 0.5 })),
  );
  lips.position.set(0, -0.048, 0.118);
  head.add(lips);

  if (isFemale) {
    // Long flowing dark hair matching female reference
    const hairTop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.148, 14, 12)), hairMat);
    hairTop.position.set(0, 0.032, -0.015);
    const hairBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.44, 0.11)), hairMat);
    hairBack.position.set(0, -0.15, -0.095);
    const hairL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.34, 0.14)), hairMat);
    hairL.position.set(-0.115, -0.09, -0.01);
    const hairR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.34, 0.14)), hairMat);
    hairR.position.set(0.115, -0.09, -0.01);
    head.add(hairTop, hairBack, hairL, hairR);
  } else {
    // Textured short dark hair + signature black sunglasses matching male reference
    const hairCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 14, 12)), hairMat);
    hairCap.scale.set(1.02, 0.72, 1.05);
    hairCap.position.set(0, 0.068, -0.012);
    const shades = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.17, 0.045, 0.03)), glassMat);
    shades.position.set(0, 0.018, 0.12);
    head.add(hairCap, shades);
  }

  // Arms
  const makeArm = (side: -1 | 1) => {
    const label = side === -1 ? 'Left' : 'Right';
    const shoulderX = side * (isFemale ? 0.21 : 0.26);
    const upperArm = new THREE.Group();
    upperArm.name = `${label}UpperArm`;
    upperArm.position.set(shoulderX, 0.2, 0);
    chest.add(upperArm);

    const uaMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.056, 0.05, 0.3, 8)),
      hoodieMat,
    );
    uaMesh.position.y = -0.14;
    uaMesh.castShadow = true;
    upperArm.add(uaMesh);

    const foreArm = new THREE.Group();
    foreArm.name = `${label}ForeArm`;
    foreArm.position.set(0, -0.28, 0);
    upperArm.add(foreArm);

    const faMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.26, 8)),
      hoodieMat,
    );
    faMesh.position.y = -0.13;
    faMesh.castShadow = true;
    foreArm.add(faMesh);

    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 8, 8)), skinMat);
    hand.name = `${label}Hand`;
    hand.position.y = -0.27;
    foreArm.add(hand);

    // Subtle white smartphone prop in female's right hand (per reference image!)
    if (isFemale && side === 1) {
      const phone = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.065, 0.13, 0.012)),
        shoeWhiteMat,
      );
      phone.position.set(0.015, -0.29, 0.04);
      foreArm.add(phone);
    }
  };
  makeArm(-1);
  makeArm(1);

  // Legs (baggy cargo pants with side pockets + chunky white/black sneakers)
  const makeLeg = (side: -1 | 1) => {
    const label = side === -1 ? 'Left' : 'Right';
    const hipX = side * (isFemale ? 0.1 : 0.115);
    const upperLeg = new THREE.Group();
    upperLeg.name = `${label}UpperLeg`;
    upperLeg.position.set(hipX, -0.05, 0);
    hips.add(upperLeg);

    const ulMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.082, 0.44, 8)),
      cargoMat,
    );
    ulMesh.position.y = -0.22;
    ulMesh.castShadow = true;
    upperLeg.add(ulMesh);

    // Signature cargo side pocket
    const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.16, 0.13)), cargoMat);
    pocket.position.set(side * 0.09, -0.28, 0);
    upperLeg.add(pocket);

    const lowerLeg = new THREE.Group();
    lowerLeg.name = `${label}LowerLeg`;
    lowerLeg.position.set(0, -0.44, 0);
    upperLeg.add(lowerLeg);

    const llMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.082, 0.068, 0.42, 8)),
      cargoMat,
    );
    llMesh.position.y = -0.21;
    llMesh.castShadow = true;
    lowerLeg.add(llMesh);

    const foot = new THREE.Group();
    foot.name = `${label}Foot`;
    foot.position.set(0, -0.42, 0.04);
    lowerLeg.add(foot);

    const shoeBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.115, 0.078, 0.25)), shoeWhiteMat);
    shoeBase.castShadow = true;
    const shoeStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.024, 0.11)), hoodieMat);
    shoeStripe.position.set(0, 0.015, -0.02);
    foot.add(shoeBase, shoeStripe);
  };
  makeLeg(-1);
  makeLeg(1);

  const clips = buildClips();
  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map<RiggedAnimName, THREE.AnimationAction>();
  for (const clip of clips) {
    actions.set(clip.name as RiggedAnimName, mixer.clipAction(clip));
  }

  let activeClip: RiggedAnimName = 'Idle';
  const idleAction = actions.get('Idle');
  if (idleAction) idleAction.play();

  const handle: RiggedCharacterHandle = {
    gender,
    root,
    mixer,
    clips,
    activeClip,
    play(name: RiggedAnimName, fadeSeconds = 0.2) {
      if (handle.activeClip === name) return;
      const next = actions.get(name);
      const prev = actions.get(handle.activeClip);
      if (!next) return;
      next.reset();
      if (
        name === 'ApproachCar' ||
        name === 'ReachDoorHandle' ||
        name === 'OpenDriverDoor' ||
        name === 'EnterCar' ||
        name === 'CloseDriverDoor' ||
        name === 'StartEngine' ||
        name === 'ExitCar' ||
        name === 'CloseDoor' ||
        name === 'Jump' ||
        name === 'StandUp'
      ) {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else {
        next.setLoop(THREE.LoopRepeat, Infinity);
      }
      if (prev && fadeSeconds > 0) {
        next.play();
        prev.crossFadeTo(next, fadeSeconds, false);
      } else {
        prev?.stop();
        next.play();
      }
      handle.activeClip = name;
    },
    update(dt: number) {
      mixer.update(dt);
    },
    exportGlb(fileName) {
      return exportObjectToGlb(root, fileName ?? `toshkent_${gender}_character.glb`);
    },
    dispose() {
      mixer.stopAllAction();
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };

  return handle;
}
