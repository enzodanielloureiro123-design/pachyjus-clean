import { createFileRoute } from "@tanstack/react-router";
import { BottomNav } from "@/components/BottomNav";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/forum")({ component: Page });

function Page() {
  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto max-w-md px-5 pt-10 text-center">
        <MessageCircle className="mx-auto h-10 w-10 text-water" />
        <h1 className="mt-4 text-xl font-bold">Fórum</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Em breve: discussões por artigo, mnemônicos da galera e correções de gabarito.
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
