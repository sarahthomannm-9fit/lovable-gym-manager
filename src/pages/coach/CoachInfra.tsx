import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Exercicio = {
  id: string;
  nome: string;
  grupo_muscular: string | null;
  categoria: string | null;
  instrucoes: string | null;
  video_url: string | null;
  dificuldade: string | null;
};

type Estacao = {
  estacao_id: string;
  codigo: string;
  nome: string;
  subtitulo: string | null;
  tipo_equipamento: string | null;
  exercicios: Exercicio[];
};

const CATEGORIA_LABEL: Record<string, string> = {
  "musculação": "Musculação",
  calistenia: "Calistenia",
  funcional: "Funcional",
  alongamento: "Alongamento",
  corrida: "Corrida",
  bike: "Bike",
};

export function CoachInfra({
  organizationId,
  students,
}: {
  organizationId: string;
  students: any[];
}) {
  const navigate = useNavigate();
  const [estacoes, setEstacoes] = useState<Estacao[] | null>();
  const [error, setError] = useState("");
  const [studentId, setStudentId] = useState("");
  const [openStation, setOpenStation] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setEstacoes(undefined);
    setError("");
    void (supabase as any)
      .rpc("academia_infra_exercicios", { p_organization: organizationId })
      .then(({ data, error }: { data: Estacao[] | null; error: unknown }) => {
        if (live) setEstacoes(error ? null : (data ?? []));
      }, () => {
        if (live) {
          setEstacoes(null);
          setError("Não foi possível carregar a infraestrutura deste condomínio.");
        }
      });
    return () => {
      live = false;
    };
  }, [organizationId]);

  const student = students.find((s) => s.id === studentId);

  if (estacoes === undefined) return <p role="status">Carregando infraestrutura do condomínio…</p>;
  if (!estacoes) return <p role="alert">{error || "Infraestrutura indisponível."}</p>;
  if (!estacoes.length)
    return (
      <div className="rounded-xl border border-dashed p-8">
        <p>Nenhuma estação de academia cadastrada para este condomínio ainda.</p>
      </div>
    );

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium" htmlFor="infra-aluno">
          Montar treino para
        </label>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <select
            id="infra-aluno"
            className="block w-full max-w-sm rounded-md border bg-background p-2"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          >
            <option value="">Selecione o morador</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            disabled={!studentId}
            onClick={() =>
              navigate(
                `/coach/prescricao?student=${encodeURIComponent(studentId)}&manual=1&return=${encodeURIComponent("/coach?view=infra")}`,
              )
            }
          >
            Montar treino
          </Button>
        </div>
        {student && (
          <p className="mt-1 text-sm text-muted-foreground">
            Exercícios contraindicados para {student.nome} devem ser
            conferidos na avaliação dele antes de prescrever. Os exercícios
            desta tela já aparecem na lista de prescrição ao abrir "Montar
            treino".
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {estacoes.map((e) => (
          <article key={e.estacao_id} className="space-y-3 rounded-xl border bg-card p-5">
            <header>
              <p className="text-xs font-mono text-muted-foreground">{e.codigo}</p>
              <h3 className="text-lg font-semibold">{e.nome}</h3>
              {e.subtitulo && (
                <p className="text-sm text-muted-foreground">{e.subtitulo}</p>
              )}
            </header>

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setOpenStation(openStation === e.estacao_id ? null : e.estacao_id)
              }
            >
              {openStation === e.estacao_id
                ? "Ocultar exercícios"
                : `Ver exercícios (${e.exercicios.length})`}
            </Button>

            {openStation === e.estacao_id && (
              <ul className="space-y-2">
                {e.exercicios.map((ex) => (
                  <li key={ex.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{ex.nome}</strong>
                      <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                        {CATEGORIA_LABEL[ex.categoria ?? ""] ?? ex.categoria}
                      </span>
                    </div>
                    {ex.grupo_muscular && (
                      <p className="text-xs text-muted-foreground">
                        {ex.grupo_muscular}
                      </p>
                    )}
                    {ex.instrucoes && <p className="mt-1">{ex.instrucoes}</p>}
                    {!ex.video_url && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Sem vídeo cadastrado ainda — siga a descrição de execução.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
