import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | SkyBooker',
  description: 'SkyBooker Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold text-text font-heading tracking-tight mb-8">
        Privacy Policy
      </h1>
      <div className="prose prose-slate dark:prose-invert">
        <h2 className="text-lg font-bold">Your demo data</h2>
        <p className="mt-3 max-w-prose text-muted">
          Use fictional details for every passenger. The demo stores booking
          references and passenger details, including date of birth and passport
          number. Cancelling a booking releases the seat and keeps the booking
          history.
        </p>
      </div>
    </div>
  );
}
