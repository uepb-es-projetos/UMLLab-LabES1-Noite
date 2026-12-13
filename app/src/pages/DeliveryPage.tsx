import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { UseCaseSvg } from '../diagrams/UseCaseSvg';
import { ClassSvg } from '../diagrams/ClassSvg';
import { SequenceSvg } from '../diagrams/SequenceSvg';
import {
  buildUmlPdfFileName,
  generateUmlPdfReport,
  type GeneratedUmlPdf,
} from '../reports/umlPdfGenerator';
import type { FinalReflection, UmlLabWorkspace, ValidationIssue } from '../types/uml';

interface DeliveryPageProps {
  workspace: UmlLabWorkspace;
  issues: ValidationIssue[];
  onUpdateReflection?: (patch: Partial<FinalReflection>) => void;
  onUpdateClassroomUrl?: (url: string) => void;
  onReviewActivity: () => void;
  onPublishToGitHub?: () => void;
  onSyncFromGitHub?: () => void;
  syncing?: boolean;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({
  workspace,
  issues,
  onReviewActivity,
  onPublishToGitHub,
  onSyncFromGitHub,
  syncing = false,
}) => {
  const ucSvgRef = useRef<SVGSVGElement>(null);
  const clsSvgRef = useRef<SVGSVGElement>(null);
  const seqSvgRef = useRef<SVGSVGElement>(null);

  const [pdfResult, setPdfResult] = useState<GeneratedUmlPdf | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleGeneratePdf = async () => {
    setGenerating(true);
    setError('');
    try {
      const result = await generateUmlPdfReport(workspace, issues, [
        {
          title: 'Diagrama de Casos de Uso',
          subtitle: 'Atores, funcionalidades e relacionamentos',
          svgElement: ucSvgRef.current,
        },
        {
          title: 'Diagrama de Classes',
          subtitle: 'Classes de domínio, atributos, operações e multiplicidades',
          svgElement: clsSvgRef.current,
        },
        {
          title: 'Diagrama de Sequência',
          subtitle: `Funcionalidade: ${workspace.sequenceLab.featureName || workspace.useCaseLab.useCases[0]?.name || 'Não informada'}`,
          svgElement: seqSvgRef.current,
        },
      ]);
      setPdfResult((prev) => {
        if (prev?.blobUrl) URL.revokeObjectURL(prev.blobUrl);
        return result;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório PDF.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void handleGeneratePdf();
    }, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace.updatedAt]);

  const fileName = buildUmlPdfFileName(workspace);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* SVGs ocultos para rasterização fiel no PDF */}
      <div className="fixed -left-[9999px] -top-[9999px] pointer-events-none opacity-0" aria-hidden="true">
        <UseCaseSvg
          svgRef={ucSvgRef}
          projectName={workspace.identification.projectName}
          data={workspace.useCaseLab}
        />
        <ClassSvg svgRef={clsSvgRef} data={workspace.classLab} />
        <SequenceSvg
          svgRef={seqSvgRef}
          data={{
            ...workspace.sequenceLab,
            featureName:
              workspace.sequenceLab.featureName || workspace.useCaseLab.useCases[0]?.name || '',
          }}
        />
      </div>

      {/* Tela Final de Entrega */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Relatório PDF Pronto</h2>
              <p className="mt-1 text-xs text-slate-700 max-w-2xl">
                Revise o documento abaixo e clique em <strong>Baixar relatório PDF</strong> ({fileName}).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleGeneratePdf()}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Gerando...' : 'Atualizar PDF'}
          </button>
        </div>

        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        )}

        {/* Ações Principais */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => pdfResult?.doc.save(pdfResult.fileName)}
            disabled={!pdfResult}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#7E1218] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Baixar relatório PDF
          </button>

          <button
            type="button"
            onClick={onReviewActivity}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Revisar atividade
          </button>

          {onPublishToGitHub && (
            <button
              type="button"
              onClick={onPublishToGitHub}
              className="inline-flex items-center gap-1.5 rounded border border-[#9E1B22] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#9E1B22] hover:bg-[#9E1B22] hover:text-white transition"
            >
              <UploadCloud className="h-4 w-4" />
              Publicar para a Equipe (GitHub)
            </button>
          )}

          {onSyncFromGitHub && (
            <button
              type="button"
              onClick={onSyncFromGitHub}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Sincronizando...' : 'Atualizar da Equipe'}
            </button>
          )}
        </div>

        {/* Pré-visualização do PDF */}
        <div className="rounded border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-[#9E1B22]" />
              Pré-visualização do Relatório PDF ({fileName})
            </span>
            <span className="text-[11px] text-slate-500">
              {issues.length} verificação(ões) estrutural(is) registrada(s)
            </span>
          </div>

          {pdfResult ? (
            <iframe
              src={`${pdfResult.blobUrl}#toolbar=0&navpanes=0`}
              title="Pré-visualização do Relatório PDF"
              className="w-full h-[560px] bg-white"
            />
          ) : (
            <div className="p-10 text-center text-xs text-slate-500">
              Gerando pré-visualização do documento PDF...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
