import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Article from "@/components/Article";
import { topics } from "@/lib/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = topics.find((x) => x.slug === slug);
  return t ? { title: t.title } : {};
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = topics.find((x) => x.slug === slug);
  if (!t) notFound();
  return <Article t={t} />;
}
