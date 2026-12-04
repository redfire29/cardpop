import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CardProject } from '../types/card';

export interface BinderEntry {
  id: string;
  project: CardProject;
  thumbnail: string;
  updatedAt: number;
}

interface CardPopDB extends DBSchema {
  projects: {
    key: string;
    value: BinderEntry;
    indexes: { 'by-updated': number };
  };
  meta: {
    key: string;
    value: {
      key: string;
      project: CardProject;
      updatedAt: number;
    };
  };
}

const DB_NAME = 'cardpop-db';
const DB_VERSION = 1;
const ACTIVE_KEY = 'active-draft';

let dbPromise: Promise<IDBPDatabase<CardPopDB>> | null = null;

function getDb(): Promise<IDBPDatabase<CardPopDB>> {
  if (!dbPromise) {
    dbPromise = openDB<CardPopDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          const store = db.createObjectStore('projects', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

function clonePlainProject(project: CardProject): CardProject {
  return JSON.parse(JSON.stringify(project)) as CardProject;
}

export async function saveActiveDraft(project: CardProject): Promise<void> {
  const db = await getDb();
  const plain = clonePlainProject(project);
  plain.updatedAt = Date.now();
  await db.put('meta', {
    key: ACTIVE_KEY,
    project: plain,
    updatedAt: plain.updatedAt,
  });
}

export async function loadActiveDraft(): Promise<CardProject | null> {
  try {
    const db = await getDb();
    const record = await db.get('meta', ACTIVE_KEY);
    return record?.project ?? null;
  } catch {
    return null;
  }
}

export async function listBinderCards(): Promise<BinderEntry[]> {
  try {
    const db = await getDb();
    const list = await db.getAllFromIndex('projects', 'by-updated');
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export async function saveToBinder(
  project: CardProject,
  thumbnail: string
): Promise<BinderEntry> {
  const db = await getDb();
  const plain = clonePlainProject(project);
  const now = Date.now();
  plain.updatedAt = now;

  const entry: BinderEntry = {
    id: plain.id,
    project: plain,
    thumbnail,
    updatedAt: now,
  };
  await db.put('projects', entry);
  return entry;
}

export async function deleteBinderCard(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('projects', id);
}

export function exportProjectJson(project: CardProject): void {
  const plain = clonePlainProject(project);
  const payload = {
    format: 'cardpop-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    project: plain,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const safeName = (plain.name.trim() || 'cardpop-project').replace(/[\\/:*?"<>|]+/g, '-');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.cardpop.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function importProjectJson(file: File): Promise<CardProject> {
  const raw = await file.text();
  const parsed = JSON.parse(raw) as { format?: string; project?: Partial<CardProject> };
  const candidate =
    parsed?.format === 'cardpop-project' && parsed.project
      ? parsed.project
      : (parsed as Partial<CardProject>);

  if (
    !candidate ||
    typeof candidate !== 'object' ||
    !('layoutMode' in candidate) ||
    !('foilType' in candidate)
  ) {
    throw new Error('Invalid CardPop JSON schema');
  }

  const newId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cp_${Date.now()}`;

  return {
    id: newId,
    updatedAt: Date.now(),
    layoutMode: candidate.layoutMode === 'full-art' ? 'full-art' : 'framed',
    foilType: candidate.foilType ?? 'diagonal',
    foilIntensity:
      typeof candidate.foilIntensity === 'number' ? candidate.foilIntensity : 0.85,
    borderStyle: candidate.borderStyle ?? 'silver',
    themeId: candidate.themeId ?? 'psychic',
    customThemeColor: candidate.customThemeColor ?? '#FF5D73',
    showTypeIcon: Boolean(candidate.showTypeIcon),
    mainImage: candidate.mainImage ?? null,
    mainTransform: candidate.mainTransform ?? { x: 0, y: 0, scale: 1 },
    fgImage: candidate.fgImage ?? null,
    fgTransform: candidate.fgTransform ?? { x: 0, y: 0, scale: 1 },
    parallaxDepth:
      typeof candidate.parallaxDepth === 'number' ? candidate.parallaxDepth : 0.65,
    popOut: candidate.popOut !== undefined ? Boolean(candidate.popOut) : true,
    holoOnForeground: Boolean(candidate.holoOnForeground),
    subTag: typeof candidate.subTag === 'string' ? candidate.subTag : '',
    name: typeof candidate.name === 'string' ? candidate.name : '',
    statLabel: typeof candidate.statLabel === 'string' ? candidate.statLabel : 'HP',
    statValue: typeof candidate.statValue === 'string' ? candidate.statValue : '',
    skills: Array.isArray(candidate.skills) ? candidate.skills.slice(0, 3) : [],
    flavorText: typeof candidate.flavorText === 'string' ? candidate.flavorText : '',
    illustrator: typeof candidate.illustrator === 'string' ? candidate.illustrator : '',
    textBackdrop: candidate.textBackdrop ?? 'outline',
    stageBg: candidate.stageBg ?? 'dark-glow',
    motionPreset: candidate.motionPreset ?? 'figure8',
  };
}
