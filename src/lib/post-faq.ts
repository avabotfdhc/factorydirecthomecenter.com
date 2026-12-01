// Reads the question-and-answer pairs out of a blog post's "FAQ" section so
// the post can publish them as a FAQPage node. Answer engines (Google's AI
// Overviews, ChatGPT, Perplexity) lean on exactly this shape: a question
// a buyer asks, and a short answer under it.
//
// The pairs come from the post's own visible HTML — an <h2> named FAQ (or
// "Frequently asked questions"), then <h3>question</h3> followed by the
// paragraphs up to the next heading — so the schema can never say anything
// the page does not show.

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  times: "×",
};

export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

export interface PostFaq {
  question: string;
  answer: string;
}

export function extractPostFaqs(html: string): PostFaq[] {
  const start = html.search(/<h2[^>]*>\s*(?:FAQs?|Frequently asked questions)\s*<\/h2>/i);
  if (start < 0) return [];
  // The FAQ section runs to the next <h2>, or the end of the post.
  const rest = html.slice(start).replace(/^<h2[^>]*>.*?<\/h2>/is, "");
  const next = rest.search(/<h2[\s>]/i);
  const section = next < 0 ? rest : rest.slice(0, next);

  const faqs: PostFaq[] = [];
  const parts = section.split(/<h3[^>]*>/i).slice(1);
  for (const part of parts) {
    const close = part.search(/<\/h3>/i);
    if (close < 0) continue;
    const question = htmlToText(part.slice(0, close));
    const answer = htmlToText(part.slice(close + 5));
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs;
}
