import { ACADEMIC_CONFIG } from '../config/academic';
import type { ClassTeamInfo } from '../config/teams';
import type { ClassShift, UmlLabWorkspace } from '../types/uml';

function getStorageKey(scopeKey: string): string {
  return `uepb_uml_lab_${scopeKey}_v1`;
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

export function createEmptyWorkspace(
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    currentStep: 'identification',
    classroomUrl: ACADEMIC_CONFIG.defaultClassroomUrl,
    identification: {
      fullName: team ? team.integrantes : '',
      registration: team ? team.id : '',
      classShift: shift,
      teamName: team ? `${team.id} · ${team.name}` : '',
      projectName: team ? team.name : '',
      systemDescription: team ? team.description : '',
      problemStatement: team ? team.problemStatement : '',
    },
    requirements: team?.preloadedRequirements ? [...team.preloadedRequirements] : [],
    useCaseLab: {
      actors: [],
      useCases: [],
      relationships: [],
    },
    mvpScope: {
      expectedOutcome: '',
      simplifiedCriteriaNote: '',
      skills: [],
    },
    activityLab: {
      selectedUseCaseId: '',
      featureName: '',
      startTrigger: 'Usuário acessa a funcionalidade no sistema',
      steps: [],
      endOutcome: 'Operação concluída e resultado exibido ao usuário',
    },
    classLab: {
      classes: [],
      relationships: [],
    },
    sequenceLab: {
      featureName: '',
      c4ReferenceNote: '',
      participants: [],
      messages: [],
    },
    reflection: {
      detailedFeature: '',
      implementationHelp: '',
      clarifiedRule: '',
    },
  };
}

export function loadWorkspace(
  scopeKey = 'default',
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  try {
    const raw = window.localStorage.getItem(getStorageKey(scopeKey));
    const base = createEmptyWorkspace(shift, team);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<UmlLabWorkspace>;
    const mergedId = { ...base.identification, ...(parsed.identification ?? {}) };
    if (team && !mergedId.problemStatement.trim()) {
      mergedId.problemStatement = team.problemStatement;
    }
    return {
      ...base,
      ...parsed,
      identification: mergedId,
      requirements:
        Array.isArray(parsed.requirements) && parsed.requirements.length > 0
          ? parsed.requirements
          : base.requirements,
      useCaseLab: { ...base.useCaseLab, ...(parsed.useCaseLab ?? {}) },
      mvpScope: { ...base.mvpScope, ...(parsed.mvpScope ?? {}) },
      activityLab: { ...base.activityLab, ...(parsed.activityLab ?? {}) },
      classLab: { ...base.classLab, ...(parsed.classLab ?? {}) },
      sequenceLab: { ...base.sequenceLab, ...(parsed.sequenceLab ?? {}) },
      reflection: { ...base.reflection, ...(parsed.reflection ?? {}) },
    };
  } catch {
    return createEmptyWorkspace(shift, team);
  }
}

export function saveWorkspace(workspace: UmlLabWorkspace, scopeKey = 'default'): void {
  try {
    const payload: UmlLabWorkspace = {
      ...workspace,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(getStorageKey(scopeKey), JSON.stringify(payload));
  } catch {
    // Ignora falhas de cota em navegação privada
  }
}

export function clearWorkspace(
  scopeKey = 'default',
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  try {
    window.localStorage.removeItem(getStorageKey(scopeKey));
  } catch {
    // Ignora
  }
  return createEmptyWorkspace(shift, team);
}

export function exportWorkspaceBackup(workspace: UmlLabWorkspace): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      platform: 'UML Lab — UEPB',
      workspace,
    },
    null,
    2,
  );
}

export function importWorkspaceBackup(rawJson: string): UmlLabWorkspace {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('O arquivo selecionado não contém um JSON válido.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Estrutura de backup inválida.');
  }
  const candidate =
    'workspace' in parsed && parsed.workspace && typeof parsed.workspace === 'object'
      ? (parsed.workspace as Partial<UmlLabWorkspace>)
      : (parsed as Partial<UmlLabWorkspace>);

  if (!candidate.identification || !candidate.useCaseLab || !candidate.classLab) {
    throw new Error('O arquivo JSON não corresponde a um backup válido do UML Lab.');
  }

  const base = createEmptyWorkspace();
  return {
    ...base,
    ...candidate,
    identification: { ...base.identification, ...candidate.identification },
    requirements: Array.isArray(candidate.requirements) ? candidate.requirements : [],
    useCaseLab: { ...base.useCaseLab, ...candidate.useCaseLab },
    activityLab: { ...base.activityLab, ...(candidate.activityLab ?? {}) },
    classLab: { ...base.classLab, ...candidate.classLab },
    sequenceLab: { ...base.sequenceLab, ...(candidate.sequenceLab ?? {}) },
    reflection: { ...base.reflection, ...(candidate.reflection ?? {}) },
  };
}

export interface MergeSections {
  identification?: boolean;
  requirements?: boolean;
  useCaseLab?: boolean;
  mvpScope?: boolean;
  classLab?: boolean;
  sequenceLab?: boolean;
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of current) {
    map.set(item.id, item);
  }
  for (const item of incoming) {
    map.set(item.id, item);
  }
  return Array.from(map.values());
}

function mergeClasses(
  current: UmlLabWorkspace['classLab']['classes'],
  incoming: UmlLabWorkspace['classLab']['classes'],
): UmlLabWorkspace['classLab']['classes'] {
  const map = new Map<string, UmlLabWorkspace['classLab']['classes'][number]>();
  for (const cls of current) {
    map.set(cls.id, cls);
  }
  for (const cls of incoming) {
    const existing = map.get(cls.id);
    if (!existing) {
      map.set(cls.id, cls);
    } else {
      map.set(cls.id, {
        ...existing,
        ...cls,
        attributes: mergeById(existing.attributes, cls.attributes),
        methods: mergeById(existing.methods, cls.methods),
      });
    }
  }
  return Array.from(map.values());
}

/**
 * Mescla o workspace recebido de outro integrante com o workspace atual,
 * preservando itens locais e adicionando/atualizando os dados das seções escolhidas.
 */
export function mergeWorkspaces(
  current: UmlLabWorkspace,
  incoming: UmlLabWorkspace,
  sections: MergeSections = {
    identification: true,
    requirements: true,
    useCaseLab: true,
    mvpScope: true,
    classLab: true,
    sequenceLab: true,
  },
): UmlLabWorkspace {
  const next: UmlLabWorkspace = {
    ...current,
    updatedAt: new Date().toISOString(),
  };

  if (sections.identification) {
    next.identification = {
      ...current.identification,
      fullName: incoming.identification.fullName.trim() || current.identification.fullName,
      systemDescription:
        incoming.identification.systemDescription.trim() || current.identification.systemDescription,
      problemStatement:
        incoming.identification.problemStatement.trim() || current.identification.problemStatement,
    };
  }

  if (sections.requirements) {
    next.requirements = mergeById(current.requirements, incoming.requirements);
  }

  if (sections.useCaseLab) {
    next.useCaseLab = {
      actors: mergeById(current.useCaseLab.actors, incoming.useCaseLab.actors),
      useCases: mergeById(current.useCaseLab.useCases, incoming.useCaseLab.useCases),
      relationships: mergeById(
        current.useCaseLab.relationships,
        incoming.useCaseLab.relationships,
      ),
    };
  }

  if (sections.mvpScope) {
    next.mvpScope = {
      expectedOutcome:
        incoming.mvpScope.expectedOutcome.trim() || current.mvpScope.expectedOutcome,
      simplifiedCriteriaNote:
        incoming.mvpScope.simplifiedCriteriaNote.trim() || current.mvpScope.simplifiedCriteriaNote,
      skills: mergeById(current.mvpScope.skills, incoming.mvpScope.skills),
    };
  }

  if (sections.classLab) {
    next.classLab = {
      classes: mergeClasses(current.classLab.classes, incoming.classLab.classes),
      relationships: mergeById(current.classLab.relationships, incoming.classLab.relationships),
    };
  }

  if (sections.sequenceLab) {
    next.sequenceLab = {
      featureName: incoming.sequenceLab.featureName.trim() || current.sequenceLab.featureName,
      requirementId: incoming.sequenceLab.requirementId || current.sequenceLab.requirementId,
      c4ReferenceNote:
        incoming.sequenceLab.c4ReferenceNote.trim() || current.sequenceLab.c4ReferenceNote,
      participants: mergeById(
        current.sequenceLab.participants,
        incoming.sequenceLab.participants,
      ),
      messages: mergeById(current.sequenceLab.messages, incoming.sequenceLab.messages),
    };
  }

  return next;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(b64url.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream('deflate-raw');
  const writer = cs.writable.getWriter();
  await writer.write(bytes as unknown as BufferSource);
  await writer.close();
  const buf = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  await writer.write(bytes as unknown as BufferSource);
  await writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Codifica o workspace para compartilhamento via URL (#dados=...).
 */
export async function encodeWorkspaceShareHash(workspace: UmlLabWorkspace): Promise<string> {
  const json = JSON.stringify({ v: 1, workspace });
  const rawBytes = new TextEncoder().encode(json);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const compressed = await compressDeflateRaw(rawBytes);
      return `dados=z:${bytesToBase64Url(compressed)}`;
    } catch {
      // Fallback para Base64 simples caso falhe a compressão
    }
  }
  return `dados=u:${bytesToBase64Url(rawBytes)}`;
}

/**
 * Decodifica um hash ou URL contendo #dados=... para um UmlLabWorkspace validado.
 */
export async function decodeWorkspaceShareHash(hashOrUrl: string): Promise<UmlLabWorkspace | null> {
  const match = hashOrUrl.match(/(?:^|[#&\s])dados=([zu]):([A-Za-z0-9\-_]+)/);
  if (!match) return null;

  const mode = match[1];
  const payload = match[2];
  const bytes = base64UrlToBytes(payload);

  let jsonStr: string;
  if (mode === 'z') {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Este navegador não suporta descompressão de links compartilhados.');
    }
    const decompressed = await decompressDeflateRaw(bytes);
    jsonStr = new TextDecoder().decode(decompressed);
  } else {
    jsonStr = new TextDecoder().decode(bytes);
  }

  return importWorkspaceBackup(jsonStr);
}
