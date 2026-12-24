export type CarInteractionState =
  | 'on_foot'
  | 'approaching_car'
  | 'reaching_handle'
  | 'opening_door'
  | 'entering_car'
  | 'closing_door_enter'
  | 'starting_engine'
  | 'driving'
  | 'stopping_for_exit'
  | 'opening_door_exit'
  | 'exiting_car'
  | 'closing_door_exit';

export interface CarInteractionSnapshot {
  state: CarInteractionState;
  progress: number; // 0..1 within current sub-phase
  doorTarget: number; // 0 closed .. 1 open
  engineOn: boolean;
  animationName:
    | 'Idle'
    | 'Walk'
    | 'ApproachCar'
    | 'ReachDoorHandle'
    | 'OpenDriverDoor'
    | 'EnterCar'
    | 'SitDriver'
    | 'CloseDriverDoor'
    | 'StartEngine'
    | 'Drive'
    | 'ExitCar'
    | 'CloseDoor';
  promptUz: string | null;
}

export const PHASE_DURATIONS: Partial<Record<CarInteractionState, number>> = {
  approaching_car: 0.45,
  reaching_handle: 0.4,
  opening_door: 0.55,
  entering_car: 1.05,
  closing_door_enter: 0.45,
  starting_engine: 0.55,
  stopping_for_exit: 0.28,
  opening_door_exit: 0.48,
  exiting_car: 0.9,
  closing_door_exit: 0.42,
};

export function createInitialCarInteraction(): CarInteractionSnapshot {
  return {
    state: 'driving',
    progress: 1,
    doorTarget: 0,
    engineOn: true,
    animationName: 'Drive',
    promptUz: null,
  };
}

export function isNearDriverDoor(
  playerX: number,
  playerZ: number,
  carX: number,
  carZ: number,
  carHeading: number,
  maxDist = 4.6,
): boolean {
  // Driver door sits on the left side (-X local) of the car
  const localDx = -1.15;
  const localDz = 0.1;
  const doorX = carX + Math.cos(carHeading) * localDx + Math.sin(carHeading) * localDz;
  const doorZ = carZ - Math.sin(carHeading) * localDx + Math.cos(carHeading) * localDz;
  const distToDoor = Math.hypot(playerX - doorX, playerZ - doorZ);
  const distToCar = Math.hypot(playerX - carX, playerZ - carZ);
  return distToDoor <= maxDist || distToCar <= maxDist * 0.72;
}

export function getDriverDoorWorldPos(
  carX: number,
  carZ: number,
  carHeading: number,
  sideOffset = -1.75,
): { x: number; z: number } {
  return {
    x: carX + Math.cos(carHeading) * sideOffset,
    z: carZ - Math.sin(carHeading) * sideOffset,
  };
}

export function beginEnterCar(current: CarInteractionSnapshot): CarInteractionSnapshot {
  if (current.state !== 'on_foot') return current;
  return {
    state: 'approaching_car',
    progress: 0,
    doorTarget: 0,
    engineOn: false,
    animationName: 'ApproachCar',
    promptUz: 'Haydovchi eshigiga yaqinlashmoqda...',
  };
}

export function beginExitCar(current: CarInteractionSnapshot): CarInteractionSnapshot {
  if (current.state !== 'driving') return current;
  return {
    state: 'stopping_for_exit',
    progress: 0,
    doorTarget: 0,
    engineOn: false,
    animationName: 'SitDriver',
    promptUz: 'Mashina to‘xtatilmoqda...',
  };
}

export function isSequenceBusy(state: CarInteractionState): boolean {
  return state !== 'on_foot' && state !== 'driving';
}

export function stepCarInteraction(
  current: CarInteractionSnapshot,
  dt: number,
): { next: CarInteractionSnapshot; events: Array<'door_open' | 'door_close' | 'engine_start' | 'entered' | 'exited'> } {
  const events: Array<'door_open' | 'door_close' | 'engine_start' | 'entered' | 'exited'> = [];
  const dur = PHASE_DURATIONS[current.state];
  if (!dur) return { next: current, events };

  const progress = Math.min(1, current.progress + Math.max(0, dt) / dur);
  if (progress < 1) {
    return { next: { ...current, progress }, events };
  }

  switch (current.state) {
    case 'approaching_car':
      return {
        next: {
          state: 'reaching_handle',
          progress: 0,
          doorTarget: 0,
          engineOn: false,
          animationName: 'ReachDoorHandle',
          promptUz: 'Eshik tutqichini ochmoqda...',
        },
        events,
      };
    case 'reaching_handle':
      events.push('door_open');
      return {
        next: {
          state: 'opening_door',
          progress: 0,
          doorTarget: 1,
          engineOn: false,
          animationName: 'OpenDriverDoor',
          promptUz: 'Haydovchi eshigi ochilmoqda...',
        },
        events,
      };
    case 'opening_door':
      return {
        next: {
          state: 'entering_car',
          progress: 0,
          doorTarget: 1,
          engineOn: false,
          animationName: 'EnterCar',
          promptUz: 'Mashinaga o‘tirmoqda...',
        },
        events,
      };
    case 'entering_car':
      events.push('door_close');
      return {
        next: {
          state: 'closing_door_enter',
          progress: 0,
          doorTarget: 0,
          engineOn: false,
          animationName: 'CloseDriverDoor',
          promptUz: 'Eshik yopilmoqda...',
        },
        events,
      };
    case 'closing_door_enter':
      events.push('engine_start');
      return {
        next: {
          state: 'starting_engine',
          progress: 0,
          doorTarget: 0,
          engineOn: true,
          animationName: 'StartEngine',
          promptUz: 'Dvigatel ishga tushmoqda...',
        },
        events,
      };
    case 'starting_engine':
      events.push('entered');
      return {
        next: {
          state: 'driving',
          progress: 1,
          doorTarget: 0,
          engineOn: true,
          animationName: 'Drive',
          promptUz: null,
        },
        events,
      };
    case 'stopping_for_exit':
      events.push('door_open');
      return {
        next: {
          state: 'opening_door_exit',
          progress: 0,
          doorTarget: 1,
          engineOn: false,
          animationName: 'OpenDriverDoor',
          promptUz: 'Eshik ochilmoqda...',
        },
        events,
      };
    case 'opening_door_exit':
      return {
        next: {
          state: 'exiting_car',
          progress: 0,
          doorTarget: 1,
          engineOn: false,
          animationName: 'ExitCar',
          promptUz: 'Mashinadan tushmoqda...',
        },
        events,
      };
    case 'exiting_car':
      events.push('door_close');
      return {
        next: {
          state: 'closing_door_exit',
          progress: 0,
          doorTarget: 0,
          engineOn: false,
          animationName: 'CloseDoor',
          promptUz: 'Eshik yopilmoqda...',
        },
        events,
      };
    case 'closing_door_exit':
      events.push('exited');
      return {
        next: {
          state: 'on_foot',
          progress: 1,
          doorTarget: 0,
          engineOn: false,
          animationName: 'Idle',
          promptUz: null,
        },
        events,
      };
    default:
      return { next: current, events };
  }
}
