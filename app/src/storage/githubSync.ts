import { getRepoForShift } from '../config/academic';
import type { ClassShift, UmlLabWorkspace } from '../types/uml';
import {
  decodeWorkspaceShareHash,
  encodeWorkspaceShareHash,
  mergeWorkspaces,
} from './labStorage';

interface GitHubIssueItem {
  number: number;
  title: string;
  body: string | null;
  created_at: string;
  updated_at: string;
  pull_request?: unknown;
  user?: {
    login?: string;
  };
  labels?: Array<{ name?: string } | string>;
}

export interface TeamSyncResult {
  syncedWorkspace: UmlLabWorkspace | null;
  contributionsCount: number;
  contributors: string[];
}

function issueMatchesTeam(issue: GitHubIssueItem, teamId: string): boolean {
  if (issue.pull_request) return false;
  const upperId = teamId.toUpperCase();
  const titleUpper = (issue.title || '').toUpperCase();
  const body = issue.body || '';

  if (body.includes(`<!-- UML-LAB-SYNC:${upperId} -->`)) return true;
  if (titleUpper.startsWith(`[UML ${upperId}]`)) return true;

  if (Array.isArray(issue.labels)) {
    const names = issue.labels.map((l) =>
      typeof l === 'string' ? l.toUpperCase() : (l.name || '').toUpperCase(),
    );
    if (names.includes('UML-SYNC') && names.includes(upperId)) return true;
  }
  return false;
}

/**
 * Monta a URL de abertura de Issue no GitHub com os dados do workspace codificados
 * para que qualquer integrante da equipe possa publicar sua parte usando sua própria conta GitHub.
 */
export async function buildSyncIssueUrl(
  shift: ClassShift,
  teamId: string,
  teamName: string,
  workspace: UmlLabWorkspace,
): Promise<{ url: string; bodyText: string; truncated: boolean }> {
  const { owner, repo } = getRepoForShift(shift);
  const hashPayload = await encodeWorkspaceShareHash(workspace);

  const summaryLines = [
    `<!-- UML-LAB-SYNC:${teamId.toUpperCase()} -->`,
    `Sincronização de modelagem UML da equipe **${teamId} · ${teamName}**.`,
    '',
    `- **Casos de Uso:** ${workspace.useCaseLab.actors.length} ator(es), ${workspace.useCaseLab.useCases.length} caso(s)`,
    `- **Classes:** ${workspace.classLab.classes.length} classe(s), ${workspace.classLab.relationships.length} relação(ões)`,
    `- **Sequência:** ${workspace.sequenceLab.participants.length} participante(s), ${workspace.sequenceLab.messages.length} mensagem(ns)`,
    `- **Requisitos:** ${workspace.requirements.length}`,
    '',
    'Clique em **Create** (ou **Submit new issue**) para disponibilizar estas alterações para toda a equipe no painel.',
    '',
    '```uml-sync',
    hashPayload,
    '```',
  ];

  const bodyText = summaryLines.join('\n');
  const title = `[UML ${teamId.toUpperCase()}] Atualização — ${teamName}`;
  const baseUrl = `https://github.com/${owner}/${repo}/issues/new`;
  const params = new URLSearchParams({
    title,
    labels: `uml-sync,${teamId.toUpperCase()}`,
    body: bodyText,
  });

  const fullUrl = `${baseUrl}?${params.toString()}`;
  const truncated = fullUrl.length > 7500;

  if (truncated) {
    const fallbackParams = new URLSearchParams({
      title,
      labels: `uml-sync,${teamId.toUpperCase()}`,
      body: `<!-- UML-LAB-SYNC:${teamId.toUpperCase()} -->\nCole aqui o conteúdo copiado automaticamente da plataforma e clique em Create:\n`,
    });
    return { url: `${baseUrl}?${fallbackParams.toString()}`, bodyText, truncated: true };
  }

  return { url: fullUrl, bodyText, truncated: false };
}

/**
 * Busca todas as contribuições abertas no repositório GitHub da turma para a equipe
 * e mescla automaticamente em um único workspace compartilhado.
 */
export async function fetchTeamSyncFromGitHub(
  shift: ClassShift,
  teamId: string,
): Promise<TeamSyncResult> {
  const { owner, repo } = getRepoForShift(shift);
  const url = `https://api.github.com/repos/${owner}/${repo}/issues?state=open&per_page=100&_t=${Date.now()}`;
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Falha ao consultar GitHub (${response.status})`);
  }

  const rawIssues = (await response.json()) as GitHubIssueItem[];
  if (!Array.isArray(rawIssues)) {
    return { syncedWorkspace: null, contributionsCount: 0, contributors: [] };
  }

  const teamIssues = rawIssues
    .filter((issue) => issueMatchesTeam(issue, teamId))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  let merged: UmlLabWorkspace | null = null;
  let count = 0;
  const contributorsSet = new Set<string>();

  for (const issue of teamIssues) {
    if (!issue.body) continue;
    try {
      const decoded = await decodeWorkspaceShareHash(issue.body);
      if (!decoded) continue;
      count += 1;
      if (issue.user?.login) {
        contributorsSet.add(issue.user.login);
      }
      merged = merged ? mergeWorkspaces(merged, decoded) : decoded;
    } catch {
      // Ignora issues com payload inválido
    }
  }

  return {
    syncedWorkspace: merged,
    contributionsCount: count,
    contributors: Array.from(contributorsSet),
  };
}
