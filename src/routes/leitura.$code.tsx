import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ARTICLES, CODE_META, type Article } from "@/data/articles";
import { ReadingSession } from "@/components/ReadingSession";

export const Route = createFileRoute("/leitura/$code")({
  component: TrilhaPage,
});

function TrilhaPage() {
  const { code } = Route.useParams();
  const upper = code.toUpperCase() as Article["code"];
  const meta = CODE_META[upper];
  const queue = useMemo<Article[]>(() => {
    const filtered = ARTICLES.filter((a) => a.code === upper);
    if (!filtered.length) return [];
    const list: Article[] = [];
    for (let i = 0; i < 15; i++) list.push(filtered[i % filtered.length]);
    return list;
  }, [upper]);

  if (!meta) {
    return (
      <div className="min-h-screen bg-background p-6 text-center">
        <p className="text-sm text-muted-foreground">Código não encontrado.</p>
        <Link to="/" className="mt-4 inline-block text-water-deep underline">Voltar</Link>
      </div>
    );
  }

  return <ReadingSession queue={queue} backTo="/" title={`${upper} — ${meta.label}`} />;
}
