import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Prescricao = {
  ex: string;
  sets: number;
  reps: number;
  load: string;
  cad: [number, number, number];
  rest: string;
  obs: string;
};

type Regulagem = [string, string, number, number, number, number, string];

type EstacaoInfo = {
  codigo: string;
  nome: string;
  subtitulo: string | null;
  equipamento: string;
  exercicios_possiveis: string;
  fase_sensor: string | null;
  foto_path: string | null;
  prescricoes: Record<string, Prescricao>;
  regulagens: Regulagem[];
  organization_nome: string;
};

const PROFILES: Record<string, string> = {
  forca: "Força",
  longevidade: "Longevidade 50+",
  retorno: "Retorno / LIMA",
};

export default function EquipamentoEntry() {
  const [params] = useSearchParams();
  const organizationId = params.get("organization") ?? "";
  const codigo = params.get("codigo") ?? "";
  return (
    <EquipamentoView
      key={organizationId + codigo}
      organizationId={organizationId}
      codigo={codigo}
    />
  );
}

function EquipamentoView({
  organizationId,
  codigo,
}: {
  organizationId: string;
  codigo: string;
}) {
  const [estacao, setEstacao] = useState<EstacaoInfo | null>();
  const [profile, setProfile] = useState("forca");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setEstacao(undefined);
    setError("");
    if (
      !organizationId ||
      !codigo ||
      !/^[0-9a-f-]{36}$/i.test(organizationId)
    ) {
      setEstacao(null);
      return;
    }
    void (supabase as any)
      .rpc("academia_estacao_public", {
        p_organization: organizationId,
        p_codigo: codigo,
      })
      .then(
        ({ data, error }: { data: EstacaoInfo[] | null; error: unknown }) => {
          if (live) setEstacao(error ? null : (data?.[0] ?? null));
        },
        () => {
          if (live) {
            setEstacao(null);
            setError(
              "Não foi possível consultar a estação. Recarregue para tentar novamente.",
            );
          }
        },
      );
    return () => {
      live = false;
    };
  }, [organizationId, codigo]);

  const rx = estacao?.prescricoes?.[profile];

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <p className="text-sm font-medium text-primary">
            Nine Living · {estacao?.organization_nome ?? "Academia"}
          </p>
          <CardTitle>
            {estacao ? `${estacao.codigo} · ${estacao.nome}` : "Estação"}
          </CardTitle>
          {estacao?.subtitulo && (
            <p className="text-sm text-muted-foreground">
              {estacao.subtitulo}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {estacao === undefined ? (
            <p role="status">Carregando estação…</p>
          ) : !estacao ? (
            <div>
              <p role={error ? "alert" : undefined}>
                {error || "Estação não encontrada."}
              </p>
              {error && (
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                >
                  Tentar novamente
                </Button>
              )}
            </div>
          ) : (
            <>
              <div>
                <p className="text-sm font-medium">{estacao.equipamento}</p>
                <p className="text-sm text-muted-foreground">
                  {estacao.exercicios_possiveis}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {Object.keys(estacao.prescricoes).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setProfile(key)}
                    aria-pressed={profile === key}
                    className={
                      "rounded-full border px-3 py-1.5 text-sm " +
                      (profile === key
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/30")
                    }
                  >
                    {PROFILES[key] ?? key}
                  </button>
                ))}
              </div>

              {rx && (
                <div className="space-y-2 rounded-lg border p-4">
                  <p className="text-lg font-semibold">{rx.ex}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">
                        Séries
                      </p>
                      <p className="font-medium">{rx.sets}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">
                        Repetições
                      </p>
                      <p className="font-medium">{rx.reps}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">
                        Carga
                      </p>
                      <p className="font-medium">{rx.load}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">
                        Cadência
                      </p>
                      <p className="font-medium">{rx.cad.join("-")} s</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Descanso: {rx.rest}
                  </p>
                  <p className="text-sm">
                    <strong>Observação do professor:</strong> {rx.obs}
                  </p>
                </div>
              )}

              {estacao.regulagens?.length > 0 && (
                <div>
                  <p className="mb-1 text-sm font-medium">Regulagem</p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {estacao.regulagens.map((reg, i) => (
                      <li key={i}>
                        <strong className="text-foreground">{reg[0]}</strong>
                        {" — "}
                        {reg[1]}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {estacao.fase_sensor && (
                <p className="text-xs text-muted-foreground">
                  {estacao.fase_sensor}
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                Este exercício faz parte do treino prescrito para o seu
                perfil. Em caso de dúvida ou desconforto, fale com a equipe
                antes de continuar.
              </p>

              <Button asChild className="w-full">
                <Link to="/morador">Ver meu treino completo</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
