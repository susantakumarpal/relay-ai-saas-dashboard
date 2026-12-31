"use client";
export default function Failed({ reset }: { reset: () => void }) {
  return (
    <main className="desk">
      <p role="alert">Analytics unavailable. Check storage and retry.</p>
      <button onClick={reset}>Retry</button>
    </main>
  );
}
