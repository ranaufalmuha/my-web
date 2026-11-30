export interface ProjectItem {
  slug: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  subtitle: string;
  href: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "arctis",
    src: "/projects/arctis.png",
    alt: "Arctis project",
    title: "Arctis",
    description: "An open skill registry that gives AI coding agents design taste, rules, and full-page layouts.",
    subtitle: "arctis.ranaufalmuha.com",
    href: "https://arctis.ranaufalmuha.com",
  },
  {
    slug: "peridotvault",
    src: "/projects/peridotvault.png",
    alt: "PeridotVault project",
    title: "PeridotVault",
    description: "Intelligent decentralized gaming, where players actually own the games they love.",
    subtitle: "peridotvault.com",
    href: "https://peridotvault.com",
  },
  {
    slug: "procura",
    src: "/projects/procura.png",
    alt: "Procura Project",
    title: "Procura",
    description: "Transparent government procurement and bidding, built on the Internet Computer.",
    subtitle: "Procurement on ICP",
    href: "https://eregx-kyaaa-aaaap-an3aa-cai.icp0.io",
  },
  {
    slug: "warungagent",
    src: "/projects/warungagent.png",
    alt: "Warung Agent project",
    title: "Warung Agent",
    description: "Conversational commerce: shop by message and pay without ever leaving the chat.",
    subtitle: "warungagent.fun",
    href: "https://warungagent.fun",
  },
  {
    slug: "wiatour",
    src: "/projects/wiatour.png",
    alt: "Wiatour project",
    title: "Wiatour",
    description: "Tour and travel packages from Indonesia, planned from first look to final booking.",
    subtitle: "wiatour.com",
    href: "https://wiatour.com",
  },
];
