import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[52ch] py-24 text-center">
      <p className="num text-[11px] uppercase tracking-[0.18em] text-accent-deep">404 · not on the manifest</p>
      <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.03em]">That box is not in this book.</h1>
      <p className="mt-2 text-[14px] text-muted">The reference you followed does not match a record we hold.</p>
      <Link href="/" className="mt-6 inline-flex rounded-lg bg-accent px-4 py-2 text-[13px] font-semibold text-accent-ink">
        Back to the deck
      </Link>
    </div>
  );
}
