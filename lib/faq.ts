/**
 * "How it works" answers. Rendered on the home page, in FAQPage JSON-LD and in llms.txt.
 * Every claim must match the code: see `lib/credibility.ts`, `lib/difficulty.ts`
 * and `lib/store/useLearningStore.ts`.
 */
export const FAQ: readonly { question: string; answer: string }[] = [
  {
    question: "What is StoryQuest Arena?",
    answer:
      "StoryQuest Arena is a web app for learning about any topic. You search, then get an AI overview with source links and a list of learning materials labelled by credibility and difficulty. Search and content come from Exa AI.",
  },
  {
    question: "How is source credibility rated?",
    answer:
      "Each source starts from a neutral score. Academic, government and reference domains, a named author, a recent date and strong relevance raise it. User-generated publishers and old material lower it. It is a heuristic, not a fact check.",
  },
  {
    question: "How is the difficulty level decided?",
    answer:
      "Difficulty is estimated from the source's domain, the wording of its title and the length of its sentences. Each material is labelled beginner, intermediate or advanced, and you can filter search results by level.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. There is no sign-up. Your saved materials and reading history are stored in your own browser, so they stay on that device and are lost if you clear the browser's site data.",
  },
  {
    question: "Can I rely on the AI overview?",
    answer:
      "Treat the AI overview as a starting point. It can be wrong or incomplete, so open the cited sources and check anything important before you rely on it.",
  },
];
