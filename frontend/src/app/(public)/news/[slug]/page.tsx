import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

interface NewsArticle {
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image: string | null;
  createdAt: string;
}

interface NewsArticlePageProps {
  params: Promise<{ slug: string }>;
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

const getArticle = cache(async (slug: string): Promise<NewsArticle | null> => {
  const response = await fetch(`${API_BASE_URL}/news/slug/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Не вдалося завантажити статтю (HTTP ${response.status}).`);
  }

  return (await response.json()) as NewsArticle;
});

export async function generateMetadata({ params }: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) return { title: 'Статтю не знайдено' };

  return {
    title: article.title,
    description: article.excerpt || article.title,
    alternates: {
      canonical: `/news/${encodeURIComponent(article.slug)}`,
    },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt || article.title,
      images: article.image ? [{ url: article.image }] : undefined,
      publishedTime: article.createdAt,
    },
  };
}

export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="min-h-screen bg-gray-50 px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <Link href="/news" className="mb-8 inline-flex font-semibold text-blue-700 hover:text-blue-900">
          ← Повернутися до новин
        </Link>
        <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <time dateTime={article.createdAt} className="text-sm text-gray-500">
            {new Date(article.createdAt).toLocaleDateString('uk-UA')}
          </time>
          <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-5xl">{article.title}</h1>
          {article.excerpt && (
            <p className="mt-5 text-lg leading-relaxed text-gray-600">{article.excerpt}</p>
          )}
          {article.image && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100">
              <Image
                src={article.image}
                alt={article.title}
                fill
                unoptimized
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          )}
          <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-gray-800">
            {article.content}
          </div>
        </div>
      </div>
    </article>
  );
}
