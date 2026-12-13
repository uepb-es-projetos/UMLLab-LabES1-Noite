import { describe, expect, it, vi } from 'vitest';
import {
  createEmptyWorkspace,
  decodeWorkspaceShareHash,
  encodeWorkspaceShareHash,
  exportWorkspaceBackup,
  importWorkspaceBackup,
  mergeWorkspaces,
} from '../src/storage/labStorage';
import { buildSyncIssueUrl, fetchTeamSyncFromGitHub } from '../src/storage/githubSync';
import { buildUmlPdfFileName } from '../src/reports/umlPdfGenerator';
import { validateWorkspace } from '../src/validation/structuralValidator';

describe('UML Lab — Validações, Storage e PDF por Equipe', () => {
  it('detecta campos obrigatórios e diagramas vazios no workspace inicial', () => {
    const ws = createEmptyWorkspace();
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'id-required-fields')).toBe(true);
    expect(issues.some((i) => i.id === 'uc-no-actors')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-empty')).toBe(true);
    expect(issues.some((i) => i.id === 'seq-few-participants')).toBe(true);
  });

  it('detecta ator sem funcionalidade, classe duplicada e herança circular', () => {
    const ws = createEmptyWorkspace();
    ws.identification = {
      fullName: 'Equipe E1',
      registration: 'E1',
      classShift: 'NOITE',
      teamName: 'E1 · Sertão Ágil',
      projectName: 'Sertão Ágil',
      systemDescription: 'Sistema de gestão acadêmica.',
      problemStatement: 'Organizar entregas e frequência.',
    };
    ws.useCaseLab.actors = [{ id: 'a1', name: 'Professor' }];
    ws.classLab.classes = [
      { id: 'c1', name: 'Aluno', attributes: [], methods: [] },
      { id: 'c2', name: 'aluno', attributes: [], methods: [] },
    ];
    ws.classLab.relationships = [
      {
        id: 'r1',
        kind: 'generalization',
        sourceClassId: 'c1',
        targetClassId: 'c2',
        sourceMultiplicity: '',
        targetMultiplicity: '',
      },
      {
        id: 'r2',
        kind: 'generalization',
        sourceClassId: 'c2',
        targetClassId: 'c1',
        sourceMultiplicity: '',
        targetMultiplicity: '',
      },
    ];
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'uc-actor-orphan-a1')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-dup-aluno')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-circular-gen')).toBe(true);
  });

  it('exporta e restaura backup JSON preservando dados da equipe', () => {
    const ws = createEmptyWorkspace();
    ws.identification.teamName = 'E1 · Sertão Ágil';
    ws.identification.projectName = 'Sertão Ágil';
    const json = exportWorkspaceBackup(ws);
    const restored = importWorkspaceBackup(json);
    expect(restored.identification.teamName).toBe('E1 · Sertão Ágil');
    expect(restored.identification.projectName).toBe('Sertão Ágil');
  });

  it('gera o nome do arquivo PDF no padrão por equipe', () => {
    const ws = createEmptyWorkspace();
    ws.identification.teamName = 'E1 · Sertão Ágil';
    expect(buildUmlPdfFileName(ws)).toBe('UML_E1_SERTAO_AGIL.pdf');
  });

  it('mescla partes diferentes de integrantes da mesma equipe sem perder dados', () => {
    const memberA = createEmptyWorkspace('MANHA');
    memberA.useCaseLab.actors = [{ id: 'a1', name: 'Candidato' }];
    memberA.useCaseLab.useCases = [
      { id: 'uc1', name: 'Buscar Vagas', actorIds: ['a1'] },
    ];

    const memberB = createEmptyWorkspace('MANHA');
    memberB.classLab.classes = [
      { id: 'c1', name: 'Vaga', attributes: [], methods: [] },
    ];
    memberB.sequenceLab.participants = [
      { id: 'p1', name: 'Candidato', kind: 'actor' },
    ];

    const merged = mergeWorkspaces(memberA, memberB, {
      useCaseLab: false,
      classLab: true,
      sequenceLab: true,
    });

    expect(merged.useCaseLab.actors).toHaveLength(1);
    expect(merged.useCaseLab.useCases).toHaveLength(1);
    expect(merged.classLab.classes).toHaveLength(1);
    expect(merged.sequenceLab.participants).toHaveLength(1);
  });

  it('codifica e decodifica link compartilhável de equipe', async () => {
    const ws = createEmptyWorkspace('MANHA');
    ws.identification.teamName = 'E1 · ConectaPro';
    ws.useCaseLab.actors = [{ id: 'a1', name: 'Candidato' }];

    const hash = await encodeWorkspaceShareHash(ws);
    expect(hash.startsWith('dados=')).toBe(true);

    const decoded = await decodeWorkspaceShareHash(`https://uepb-es-projetos.github.io/UMLLab-LabES1-Manha/?equipe=E1#${hash}`);
    expect(decoded).not.toBeNull();
    expect(decoded?.identification.teamName).toBe('E1 · ConectaPro');
    expect(decoded?.useCaseLab.actors[0]?.name).toBe('Candidato');
  });

  it('gera link de issue do GitHub e mescla envios de múltiplos integrantes', async () => {
    const ws1 = createEmptyWorkspace('MANHA');
    ws1.useCaseLab.actors = [{ id: 'a1', name: 'Candidato' }];
    const { url, bodyText } = await buildSyncIssueUrl('MANHA', 'E1', 'ConectaPro', ws1);
    expect(url).toContain('github.com/uepb-es-projetos/UMLLab-LabES1-Manha/issues/new');

    const ws2 = createEmptyWorkspace('MANHA');
    ws2.classLab.classes = [{ id: 'c1', name: 'Vaga', attributes: [], methods: [] }];
    const { bodyText: bodyText2 } = await buildSyncIssueUrl('MANHA', 'E1', 'ConectaPro', ws2);

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          number: 1,
          title: '[UML E1] Atualização — ConectaPro',
          body: bodyText,
          created_at: '2026-12-13T10:00:00Z',
          updated_at: '2026-12-13T10:00:00Z',
          user: { login: 'erika' },
          labels: [{ name: 'uml-sync' }, { name: 'E1' }],
        },
        {
          number: 2,
          title: '[UML E1] Atualização — ConectaPro',
          body: bodyText2,
          created_at: '2026-12-13T10:05:00Z',
          updated_at: '2026-12-13T10:05:00Z',
          user: { login: 'alexander' },
          labels: [{ name: 'uml-sync' }, { name: 'E1' }],
        },
      ],
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchTeamSyncFromGitHub('MANHA', 'E1');
    expect(result.contributionsCount).toBe(2);
    expect(result.contributors).toEqual(['erika', 'alexander']);
    expect(result.syncedWorkspace?.useCaseLab.actors).toHaveLength(1);
    expect(result.syncedWorkspace?.classLab.classes).toHaveLength(1);

    vi.unstubAllGlobals();
  });
});
