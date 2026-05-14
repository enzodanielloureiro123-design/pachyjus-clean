import { createFileRoute } from "@tanstack/react-router";
import { BottomNav } from "@/components/BottomNav";
import { Construction } from "lucide-react";

export const Route = createFileRoute("/desafios")({ component: Page });

function Page() {
  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto max-w-md px-5 pt-10 text-center">
        <Construction className="mx-auto h-10 w-10 text-water" />
        <h1 className="mt-4 text-xl font-bold">Desafios</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Em breve: simulados cronometrados, pegadinhas do examinador e ranking de hidratação.
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
