import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-xl font-semibold">Open circuit</h1>
      <p className="mt-1 text-muted">There&apos;s nothing at this address.</p>
      <Link href="/" className="mt-6 inline-block text-sm text-accent underline-offset-4 hover:underline">
        Back to the calculators
      </Link>
    </div>
  );
}
