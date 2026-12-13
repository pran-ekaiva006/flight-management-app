import { LoadingSpinner } from '@/components/shared/loading-spinner';

export default function MainLoading() {
  return (
    <div className="route-loading flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <LoadingSpinner size="lg" />
        <p role="status" className="text-sm text-muted">
          Loading…
        </p>
      </div>
    </div>
  );
}
