import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-obsidian text-alabaster">
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p aria-hidden="true" className="text-7xl font-extrabold italic text-gold">
          8
        </p>
        <h1 className="mt-6 text-3xl font-extrabold uppercase tracking-[0.1em]">Page not found</h1>
        <p className="mt-3 text-sm text-mist">That page doesn&apos;t exist or has moved.</p>
        <Link
          href="/"
          className="focus-ring mt-8 inline-block rounded-sm bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian hover:bg-gold-600"
        >
          Back to the shop
        </Link>
      </div>
    </section>
  );
}
