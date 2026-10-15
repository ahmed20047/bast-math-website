export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 text-center">
      <div className="mx-auto grid h-16 w-16 animate-spin place-items-center rounded-full border-4 border-primary/20 border-t-primary text-2xl">
        √
      </div>
      <p className="mt-4 text-sm text-muted">لحظة واحدة...</p>
    </div>
  );
}
