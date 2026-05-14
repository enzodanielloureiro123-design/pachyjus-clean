import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Send, Droplet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useStreak } from "@/hooks/use-streak";
import pachyjus from "@/assets/pachyjus.png";

export const Route = createFileRoute("/chat")({
  component: ChatPage,
  head: () => ({
    meta: [
      { title: "PachyJus — Hidrate a Lei Seca" },
      { name: "description", content: "Converse com PachyJus, seu mentor implacável de lei seca." },
    ],
  }),
});

type Msg = { role: "user" | "assistant"; content: string };

function ChatPage() {
  const { streak, daysSinceLastStudy, recordStudy } = useStreak();
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "🐘 **Bom dia, Futuro Excelentíssimo!** Pronto para hidratar uns artigos? Diga um tema (ex.: *Art. 5º CF*, *prazos do CPP*, *contratos no CC*) ou peça uma **pegadinha** que o examinador adora.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setLoading(true);
    recordStudy(10);

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/pachyjus-chat`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next, streak, daysSinceLastStudy }),
      });

      if (!res.ok || !res.body) {
        const err = await res.text();
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: "assistant",
            content: `*PachyJus respira fundo:* algo deu errado (${res.status}). ${err}`,
          };
          return copy;
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMessages((m) => {
                const copy = [...m];
                copy[copy.length - 1] = { role: "assistant", content: acc };
                return copy;
              });
            }
          } catch {
            /* ignore */
          }
        }
      }
    } catch (e) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: `*Falha de conexão:* ${(e as Error).message}`,
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  // touch supabase to avoid tree-shake warning (and ensure module loads cleanly)
  void supabase;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[oklch(0.96_0.04_230)] to-background">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur-md">
        <Link
          to="/"
          className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <img src={pachyjus} alt="" width={40} height={40} className="h-10 w-10" />
        <div className="flex-1">
          <h1 className="text-sm font-bold text-foreground">PachyJus</h1>
          <p className="text-xs text-muted-foreground">
            Mentor de lei seca · Ofensiva {streak}d
          </p>
        </div>
        <Droplet className="h-5 w-5 text-water" />
      </header>

      <main className="mx-auto w-full max-w-md flex-1 space-y-3 px-4 py-4">
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} content={m.content} />
        ))}
        {loading && messages[messages.length - 1]?.content === "" && (
          <Bubble role="assistant" content="_hidratando..._" />
        )}
        <div ref={endRef} />
      </main>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="sticky bottom-0 mx-auto flex w-full max-w-md gap-2 border-t border-border bg-card/95 p-3 backdrop-blur-md"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte um artigo, peça pegadinha..."
          className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none ring-primary/30 placeholder:text-muted-foreground focus:ring-2"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-water text-primary-foreground shadow-[var(--shadow-bubble)] transition hover:brightness-110 disabled:opacity-50"
          aria-label="Enviar"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

function Bubble({ role, content }: Msg) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-[var(--shadow-bubble)] ${
          isUser
            ? "rounded-br-sm bg-gradient-to-br from-primary to-water-deep text-primary-foreground"
            : "rounded-bl-sm bg-card text-foreground ring-1 ring-border"
        }`}
      >
        <div className="space-y-1 [&_code]:rounded [&_code]:bg-black/10 [&_code]:px-1 [&_p]:leading-relaxed [&_strong]:font-semibold">
          <ReactMarkdown>{content || "…"}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
