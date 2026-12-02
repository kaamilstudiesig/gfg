import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Article from "@/components/Article";
import { allPrograms } from "@/lib/programs";

export const dynamicParams = false;

export function generateStaticParams() {
  return allPrograms.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = allPrograms.find((x) => x.slug === slug);
  return p ? { title: p.title } : {};
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = allPrograms.find((x) => x.slug === slug);
  if (!p) notFound();
  return <Article p={p} />;
}
