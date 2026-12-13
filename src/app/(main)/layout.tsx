import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { createClient } from '@/lib/supabase/server';
import './travel.css';

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const name: unknown = user?.user_metadata?.full_name;
  const account = user
    ? (typeof name === 'string' && name.trim()) || user.email || 'Traveler'
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar account={account} />
      <main id="main" className="shell flex-1 py-6 md:pb-12">
        {children}
      </main>
      <Footer />
    </div>
  );
}
