import { redirect } from 'next/navigation';
import { canonicalRoute } from '@/lib/practice/routes';
export default async function LegacyLibrary({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { section = [] } = await params;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams))
    if (typeof value === 'string') query.set(key, value);
  redirect(canonicalRoute(['/app/subjects/practice', ...section].join('/') + '?' + query));
}
