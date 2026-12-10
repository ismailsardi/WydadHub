import type { Metadata } from "next";
import { AskBox } from "@/components/ask-box";
import { PageHeader } from "@/components/ui";
import { aiEnabled } from "@/lib/ask/server";

// Reads GEMINI_API_KEY at request time, so adding the key on Vercel takes effect without a code change.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ask WydadHub",
  description: "Ask a question about Wydad AC in plain language. Answers come only from WydadHub's own data, with links to the pages behind them.",
};

const EXAMPLES = [
  "How many league titles has Wydad won?",
  "Who was the coach in 2017?",
  "When did Wydad last win the Throne Cup?",
  "Who started the 2017 Champions League final?",
  "Combien de Ligues des champions la Wydad a-t-elle gagnées ?",
  "كم مرة فاز الوداد بالبطولة؟",
];

export default function AskPage() {
  return (
    <>
      <PageHeader eyebrow="Beta" title="Ask WydadHub">
        Ask anything about the club in English, French or Arabic. Answers come only from the data on this site, and every answer links to the page it
        came from. If we don&apos;t have it, we&apos;ll say so.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <AskBox aiEnabled={aiEnabled()} examples={EXAMPLES} />
      </div>
    </>
  );
}
