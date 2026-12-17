import { PAR_Q_QUESTIONS } from "@/lib/parq";
import { residentDate } from "@/lib/resident";
import { AlertTriangle } from "lucide-react";

const text = (value: unknown): string =>
  value === null || value === undefined || value === ""
    ? "Não informado"
    : Array.isArray(value)
      ? value.length
        ? value.map(text).join(", ")
        : "Nenhum informado"
      : typeof value === "boolean"
        ? value
          ? "Sim"
          : "Não"
        : String(value);

const RISCO_LABEL: Record<string, string> = {
  pendente: "Avaliação pendente",
  baixo: "Risco baixo",
  moderado: "Risco moderado",
  alto: "Risco alto",
  bloqueado: "Bloqueado",
};

const RISCO_CLASS: Record<string, string> = {
  pendente: "bg-muted text-muted-foreground",
  baixo: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  moderado: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  alto: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  bloqueado: "bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-200",
};

// Campos de atenção aparecem em destaque quando preenchidos; o resto fica
// no bloco neutro de dados de rotina.
function splitFields(health: any, source: any) {
  const attention: [string, unknown][] = [
    ["Restrições", health.restricoes],
    ["Lesões atuais", health.lesoes_atuais ?? health.lesoes],
    ["Dor atual", health.dor_atual],
    ["Sinais de alerta", health.sinais_alerta],
    ["Medicamentos", health.medicamentos ?? source?.medicamentos],
  ].filter(([, value]) => text(value) !== "Não informado" && text(value) !== "Nenhum informado");

  const routine: [string, unknown][] = [
    ["Objetivo", health.objetivo ?? health.objetivos],
    ["Experiência", health.nivel ?? source?.nivel],
    ["Histórico", health.historico_lesoes ?? health.historico],
    ["Cirurgias", health.cirurgias],
    ["Observações", health.observacoes],
    ["Consentimento", health.consentimento],
  ];

  return { attention, routine };
}

export function HealthCapture({
  capture,
  safety,
}: {
  capture: any;
  safety: any;
}) {
  const source = capture?.respostas;
  const health = source?.captura ?? source ?? safety;
  if (!health)
    return <p>Nenhuma captura de saúde disponível para este atendimento.</p>;

  const { attention, routine } = splitFields(health, source);
  const parQAnswers = PAR_Q_QUESTIONS.map((question, i) => ({
    question,
    answer: (source?.par_q ?? health.par_q)?.[i]?.resposta,
  }));
  const parQFlagged = parQAnswers.filter((q) => q.answer === "sim");
  const parQClear = parQAnswers.filter((q) => q.answer !== "sim");

  const risco = safety?.risco as string | undefined;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {capture
            ? "Captura enviada em " + residentDate(capture.preenchido_em, true)
            : "Registro legado de segurança; captura original indisponível"}
        </p>
        {risco && (
          <span
            className={
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium " +
              (RISCO_CLASS[risco] ?? "bg-muted text-muted-foreground")
            }
          >
            {(risco === "alto" || risco === "bloqueado") && (
              <AlertTriangle className="h-4 w-4" />
            )}
            {RISCO_LABEL[risco] ?? risco}
          </span>
        )}
      </div>

      {parQFlagged.length > 0 && (
        <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <p className="font-medium text-red-800 dark:text-red-300">
              {parQFlagged.length === 1
                ? "1 resposta do PAR-Q pede atenção"
                : parQFlagged.length + " respostas do PAR-Q pedem atenção"}
            </p>
            <ul className="mt-1 space-y-0.5 text-sm text-red-700 dark:text-red-400">
              {parQFlagged.map((q) => (
                <li key={q.question}>{q.question}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {attention.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {attention.map(([label, value], i) => (
            <div
              key={i}
              className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950"
            >
              <dt className="text-sm text-amber-800 dark:text-amber-300">
                {String(label)}
              </dt>
              <dd className="mt-1 whitespace-pre-wrap break-words font-medium text-amber-900 dark:text-amber-200">
                {text(value)}
              </dd>
            </div>
          ))}
        </div>
      )}

      <dl className="grid gap-3 sm:grid-cols-2">
        {routine.map(([label, value], i) => (
          <div key={i} className="rounded-lg border p-3">
            <dt className="text-sm text-muted-foreground">{String(label)}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words">
              {text(value)}
            </dd>
          </div>
        ))}
      </dl>

      <details className="rounded-lg border p-3">
        <summary className="min-h-11 cursor-pointer py-1 text-sm text-muted-foreground">
          Ver todas as {PAR_Q_QUESTIONS.length} perguntas do PAR-Q
          {parQFlagged.length > 0 &&
            " (" + parQClear.length + " sem alerta)"}
        </summary>
        <ol className="mt-3 space-y-2">
          {parQAnswers.map(({ question, answer }) => (
            <li key={question} className="rounded border p-3 text-sm">
              {question}
              <strong className="mt-1 block">
                {answer === "sim"
                  ? "Sim"
                  : answer === "nao"
                    ? "Não"
                    : "Não informado"}
              </strong>
            </li>
          ))}
        </ol>
      </details>

      {safety && (
        <div className="rounded-lg bg-muted p-3 text-sm">
          <p>Justificativa profissional: {text(safety.review_notes)}</p>
          {safety.validado_em && (
            <p>Registrada em {residentDate(safety.validado_em, true)}</p>
          )}
        </div>
      )}
    </section>
  );
}
