import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell flex flex-wrap items-center gap-x-6">
        <span className="mr-auto font-heading font-bold text-text">
          SkyBooker
        </span>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </div>
    </footer>
  );
}
