import type { Metadata } from "next";
import Article from "@/components/Article";
import { allPrograms } from "@/lib/programs";

// No home page: the site opens on the first article.
export const metadata: Metadata = { title: allPrograms[0].title };

export default function Home() {
  return <Article p={allPrograms[0]} />;
}
