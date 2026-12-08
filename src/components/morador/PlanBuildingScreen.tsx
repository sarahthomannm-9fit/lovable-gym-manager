import { useEffect, useState } from "react";

const STAGES = [
  "Analisando seu perfil…",
  "Selecionando exercícios…",
  "Ajustando intensidade…",
  "Preparando sua triagem…",
];

/**
 * Brief, scripted "building your plan" moment shown right after the resident
 * submits their anamnese/triagem. Purely presentational — no request is made
 * here, and no automatic workout approval is implied; the copy below the
 * stages always points to the human review step.
 */
export function PlanBuildingScreen({ name }: { name?: string }) {
  const [stageIndex, setStageIndex] = useState(0);
  useEffect(() => {
    if (stageIndex >= STAGES.length - 1) return;
    const timer = window.setTimeout(
      () => setStageIndex((value) => value + 1),
      900,
    );
    return () => window.clearTimeout(timer);
  }, [stageIndex]);
  const firstName = name?.trim().split(" ")[0];
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center"
    >
      <div
        aria-hidden="true"
        className="h-14 w-14 animate-spin rounded-full border-4 border-primary/20 border-t-primary"
      />
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">
          {firstName ? `Prontinho, ${firstName}!` : "Prontinho!"}
        </h1>
        <p className="text-muted-foreground">{STAGES[stageIndex]}</p>
      </div>
      <p className="max-w-sm text-sm text-muted-foreground">
        Sua triagem foi enviada para a equipe do condomínio. A liberação do
        treino depende da avaliação profissional.
      </p>
    </div>
  );
}
