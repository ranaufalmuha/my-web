import type { Metadata } from "next";
import { BlogListSection } from "@/feat/blog/components/BlogListSection";

export const metadata: Metadata = {
  title: "Blog — Ranaufal Muha",
  description:
    "All writing by Ranaufal Muha on blockchain, gaming, and artificial intelligence.",
};

export default function BlogPage() {
  return <BlogListSection />;
}
