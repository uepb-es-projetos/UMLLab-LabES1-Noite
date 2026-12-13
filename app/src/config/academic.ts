import type { ClassShift, LabStepId } from '../types/uml';

export const ACADEMIC_CONFIG = {
  institution: 'Universidade Estadual da Paraíba (UEPB)',
  institutionUpper: 'UNIVERSIDADE ESTADUAL DA PARAÍBA',
  campus: 'Campus VII · Patos-PB',
  discipline: 'Laboratório de Engenharia de Software I',
  disciplineUpper: 'LABORATÓRIO DE ENGENHARIA DE SOFTWARE I',
  activityTitle: 'MODELAGEM UML E DEFINIÇÃO DO MVP',
  platformName: 'UML Lab — Laboratório Interativo de Modelagem UML',
  platformShort: 'UML Lab — Modelagem de Software',
  professor: 'Rebeca Barbosa Lourenço',
  semester: '2026.2',
  defaultClassroomUrl: 'https://classroom.google.com/',
  estimatedDuration: '90 a 100 minutos',
};

export const CLASS_SHIFTS: Array<{ id: ClassShift; label: string; shortLabel: string }> = [
  { id: 'MANHA', label: 'Turma da Manhã', shortLabel: 'Manhã' },
  { id: 'NOITE', label: 'Turma da Noite', shortLabel: 'Noite' },
];

export const LAB_STEPS: Array<{
  id: LabStepId;
  code: string;
  title: string;
  shortTitle: string;
}> = [
  { id: 'identification', code: '00', title: 'Identificação do Projeto', shortTitle: 'Identificação' },
  { id: 'lab-01', code: 'LAB 01', title: 'Diagrama de Casos de Uso', shortTitle: 'Casos de Uso' },
  { id: 'prioritization', code: 'MVP', title: 'Priorização de Funcionalidades', shortTitle: 'Priorização MVP' },
  { id: 'lab-03', code: 'LAB 02', title: 'Diagrama de Classes', shortTitle: 'Classes' },
  { id: 'lab-04', code: 'LAB 03', title: 'Diagrama de Sequência', shortTitle: 'Sequência' },
  { id: 'delivery', code: 'FINAL', title: 'Relatório PDF e Entrega', shortTitle: 'Entrega PDF' },
];

export function getShiftLabel(shift: ClassShift): string {
  return shift === 'MANHA' ? 'Manhã' : 'Noite';
}

export function getRepoForShift(shift: ClassShift): { owner: string; repo: string } {
  return {
    owner: 'uepb-es-projetos',
    repo: shift === 'MANHA' ? 'UMLLab-LabES1-Manha' : 'UMLLab-LabES1-Noite',
  };
}
