import {
  BUS_STOPS,
  CHILD_NAMES,
  DIPLOMA_EXAM_QUESTIONS,
  INITIAL_FAMILY_RELATIONS,
  LIBRARY_BOOKS,
  type BusStopSpec,
} from './lifeSimCatalog.ts';
import type {
  BookId,
  BusStopId,
  ChildInfo,
  FamilyState,
  PartnerRelation,
  RelationshipStage,
  SaveState,
} from './types.ts';

export function createDefaultFamilyState(): FamilyState {
  return {
    activePartnerId: INITIAL_FAMILY_RELATIONS[0].npcId,
    relations: INITIAL_FAMILY_RELATIONS.map((r) => ({ ...r })),
    marriedToId: null,
    children: [],
  };
}

export function getFamilyState(save: SaveState): FamilyState {
  if (!save.family || !Array.isArray(save.family.relations) || save.family.relations.length === 0) {
    return createDefaultFamilyState();
  }
  return save.family;
}

export function getRelationshipStage(affinity: number, isMarried: boolean): RelationshipStage {
  if (isMarried) return 'married';
  if (affinity >= 80) return 'love';
  if (affinity >= 50) return 'close_friend';
  if (affinity >= 25) return 'friend';
  return 'stranger';
}

export const RELATIONSHIP_STAGE_LABELS: Record<RelationshipStage, string> = {
  stranger: 'Tanish',
  friend: 'Do‘stlik',
  close_friend: 'Yaqin do‘stlik',
  love: 'Sevgi',
  married: 'Turmush qurgan',
};

export type FamilyActionType = 'greet' | 'chat' | 'date_cafe' | 'walk' | 'hug' | 'hold_hands' | 'dance';

const ACTION_DELTAS: Record<FamilyActionType, { affinity: number; label: string; xp: number }> = {
  greet: { affinity: 10, label: 'Salomlashdi va hol-ahvol so‘radi', xp: 5 },
  chat: { affinity: 14, label: 'Samimiy suhbat qurdi', xp: 8 },
  date_cafe: { affinity: 18, label: 'Kafega birga uchrashuvga bordi', xp: 15 },
  walk: { affinity: 15, label: 'Xiyobonda birga sayr qildi', xp: 12 },
  hold_hands: { affinity: 12, label: 'Qo‘l ushlashib yurdi', xp: 10 },
  hug: { affinity: 14, label: 'Odobli quchoqlashdi', xp: 10 },
  dance: { affinity: 16, label: 'Birga raqsga tushdi', xp: 14 },
};

export function performFamilyAction(
  save: SaveState,
  npcId: string,
  action: FamilyActionType,
): {
  ok: boolean;
  save: SaveState;
  relation: PartnerRelation | null;
  stageUp: boolean;
  message: string;
} {
  const family = getFamilyState(save);
  const spec = ACTION_DELTAS[action];
  let updatedRelation: PartnerRelation | null = null;
  let stageUp = false;

  const nextRelations = family.relations.map((rel) => {
    if (rel.npcId !== npcId) return rel;
    const isMarried = family.marriedToId === npcId;
    const nextAffinity = Math.min(100, rel.affinity + spec.affinity);
    const nextStage = getRelationshipStage(nextAffinity, isMarried);
    if (nextStage !== rel.stage) stageUp = true;
    updatedRelation = {
      ...rel,
      affinity: nextAffinity,
      stage: nextStage,
      datesCount: action === 'date_cafe' || action === 'walk' ? rel.datesCount + 1 : rel.datesCount,
      lastAction: spec.label,
    };
    return updatedRelation;
  });

  const foundRelation = nextRelations.find((r) => r.npcId === npcId) ?? null;
  if (!foundRelation) {
    return { ok: false, save, relation: null, stageUp: false, message: 'Inson topilmadi.' };
  }

  return {
    ok: true,
    relation: foundRelation,
    stageUp,
    message: `${foundRelation.name}: ${spec.label} (+${spec.affinity} yurak)`,
    save: {
      ...save,
      xp: (save.xp ?? 0) + spec.xp,
      family: {
        ...family,
        activePartnerId: npcId,
        relations: nextRelations,
      },
    },
  };
}

export function proposeMarriage(
  save: SaveState,
  npcId: string,
): { ok: boolean; accepted: boolean; reason?: string; save: SaveState; partnerName: string } {
  const family = getFamilyState(save);
  const target = family.relations.find((r) => r.npcId === npcId);
  if (!target) {
    return { ok: false, accepted: false, reason: 'Inson topilmadi.', save, partnerName: '' };
  }
  if (family.marriedToId) {
    return {
      ok: false,
      accepted: false,
      reason: 'Siz allaqachon turmush qurgansiz!',
      save,
      partnerName: target.name,
    };
  }
  if (target.affinity < 80) {
    return {
      ok: false,
      accepted: false,
      reason: 'Avval «Sevgi» darajasiga (80%) yeting!',
      save,
      partnerName: target.name,
    };
  }

  const nextRelations = family.relations.map((r) =>
    r.npcId === npcId
      ? { ...r, stage: 'married' as const, affinity: 100, lastAction: 'Nikoh qurildi! Tabriklaymiz!' }
      : r,
  );

  return {
    ok: true,
    accepted: true,
    partnerName: target.name,
    save: {
      ...save,
      xp: (save.xp ?? 0) + 120,
      family: {
        ...family,
        activePartnerId: npcId,
        marriedToId: npcId,
        relations: nextRelations,
      },
    },
  };
}

export function welcomeChild(save: SaveState): {
  ok: boolean;
  reason?: string;
  child?: ChildInfo;
  save: SaveState;
} {
  const family = getFamilyState(save);
  if (!family.marriedToId) {
    return { ok: false, reason: 'Avval oila (nikoh) quring!', save };
  }
  if (family.children.length >= 3) {
    return { ok: false, reason: 'Oilada maksimal 3 nafar farzand.', save };
  }
  const idx = family.children.length;
  const child: ChildInfo = {
    id: `child_${idx + 1}`,
    name: CHILD_NAMES[idx % CHILD_NAMES.length],
    stage: 'baby',
    growth: 0,
  };
  return {
    ok: true,
    child,
    save: {
      ...save,
      xp: (save.xp ?? 0) + 80,
      family: {
        ...family,
        children: [...family.children, child],
      },
    },
  };
}

export function growChildren(save: SaveState, deltaGrowth = 34): {
  save: SaveState;
  grew: boolean;
} {
  const family = getFamilyState(save);
  if (family.children.length === 0) return { save, grew: false };
  let grew = false;
  const nextChildren: ChildInfo[] = family.children.map((ch) => {
    if (ch.growth >= 100) return ch;
    grew = true;
    const growth = Math.min(100, ch.growth + deltaGrowth);
    const stage: ChildInfo['stage'] = growth >= 80 ? 'teen' : growth >= 40 ? 'kid' : 'baby';
    return { ...ch, growth, stage };
  });
  return {
    grew,
    save: {
      ...save,
      family: {
        ...family,
        children: nextChildren,
      },
    },
  };
}

export function readLibraryBook(save: SaveState, bookId: BookId): {
  ok: boolean;
  alreadyRead: boolean;
  xpEarned: number;
  title: string;
  save: SaveState;
} {
  const book = LIBRARY_BOOKS.find((b) => b.id === bookId);
  if (!book) {
    return { ok: false, alreadyRead: false, xpEarned: 0, title: '', save };
  }
  const prevRead = new Set<BookId>(save.readBooks ?? []);
  const alreadyRead = prevRead.has(bookId);
  const xpEarned = alreadyRead ? Math.round(book.xpReward * 0.35) : book.xpReward;
  prevRead.add(bookId);
  return {
    ok: true,
    alreadyRead,
    xpEarned,
    title: book.title,
    save: {
      ...save,
      readBooks: Array.from(prevRead),
      knowledgeXp: (save.knowledgeXp ?? 0) + xpEarned,
      xp: (save.xp ?? 0) + xpEarned,
    },
  };
}

export function gradeDiplomaExam(
  save: SaveState,
  answers: number[],
): {
  passed: boolean;
  score: number;
  total: number;
  save: SaveState;
} {
  const total = DIPLOMA_EXAM_QUESTIONS.length;
  let score = 0;
  for (let i = 0; i < total; i += 1) {
    if (answers[i] === DIPLOMA_EXAM_QUESTIONS[i].correctIndex) score += 1;
  }
  const passed = score >= Math.ceil(total * 0.75);
  if (!passed) return { passed, score, total, save };
  return {
    passed,
    score,
    total,
    save: {
      ...save,
      hasDiploma: true,
      xp: (save.xp ?? 0) + 100,
      knowledgeXp: (save.knowledgeXp ?? 0) + 80,
    },
  };
}

export function buyBusTicket(save: SaveState, stopId: BusStopId): {
  ok: boolean;
  reason?: string;
  stop?: BusStopSpec;
  save: SaveState;
} {
  const stop = BUS_STOPS.find((b) => b.id === stopId);
  if (!stop) return { ok: false, reason: 'Bekat topilmadi.', save };
  if (save.money < stop.fare) {
    return { ok: false, reason: `Yo‘l haqi yetarli emas (${stop.fare} so‘m).`, save };
  }
  return {
    ok: true,
    stop,
    save: {
      ...save,
      money: save.money - stop.fare,
    },
  };
}

export function applySleepRecovery(save: SaveState): SaveState {
  return {
    ...save,
    energy: 100,
    health: Math.min(100, (save.health ?? 80) + 15),
    energyBoostTrips: Math.max(save.energyBoostTrips ?? 0, 3),
  };
}
