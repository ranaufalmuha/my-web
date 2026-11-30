export const INDUSTRIES = [
  "Artificial Intelligence",
  "Blockchain",
  "Gaming",
] as const;

export type Industry = (typeof INDUSTRIES)[number];

export interface Writing {
  title: string;
  link: string;
  source: string;
  img_url: string;
  industry?: Industry;
  external?: boolean;
}

export const WRITING: Writing[] = [
  {
    title: "Blockchain is Like a Magic Book from Harry Potter 🔮 ( But Real! )",
    link: "https://medium.com/@ranaufalmuha/blockchain-is-like-a-magic-book-from-harry-potter-but-real-632d386d9833",
    source: "Medium",
    img_url: "/images/writing/blockchain-magic-book.webp",
    industry: "Blockchain",
    external: true,
  },
  {
    title: "Heading to UZH Summer School at the University of Zurich 🇨🇭",
    link: "https://x.com/ranaufalmuha/status/1920770080545051069",
    source: "X",
    img_url:
      "https://pbs.twimg.com/media/GqbIgYJbMAQY2wz?format=jpg&name=small",
    industry: "Blockchain",
    external: true,
  },
];
