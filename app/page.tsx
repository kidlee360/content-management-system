import { redirect } from 'next/navigation';

// Readers start at the blog. The editor now lives at /admin/editor.
// (An old "/?id=..." edit link is sent on to the editor.)
export default async function Home({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  if (id) redirect(`/admin/editor?id=${encodeURIComponent(id)}`);
  redirect('/blogDisplay');
}
