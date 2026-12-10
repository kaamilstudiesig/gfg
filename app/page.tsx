import type { Metadata } from "next";
import Article from "@/components/Article";
import { topics } from "@/lib/topics";

// No home page: the site opens on the first lab experiment.
export const metadata: Metadata = { title: topics[0].title };

export default function Home() {
  return <Article t={topics[0]} />;
}
