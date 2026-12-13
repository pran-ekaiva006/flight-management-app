import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | SkyBooker',
  description: 'SkyBooker Terms of Service',
};

export default function TermsPage() {
  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold text-text font-heading tracking-tight mb-8">
        Terms of Service
      </h1>
      <div className="prose prose-slate dark:prose-invert">
        <h2 className="text-lg font-bold">Using the demo</h2>
        <p className="mt-3 max-w-prose text-muted">
          Search for one-way flights, book one seat and try cancelling a trip.
          Schedules, prices and seat counts can be simulated. No payment is
          taken and no airline ticket is issued.
        </p>
      </div>
    </div>
  );
}
