import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-ash-light flex flex-col items-center justify-center px-6 py-24 text-center">
      <img
        src="/images/gdi-logo.png"
        alt="GDI — International Academy of Gem and Jewellery"
        className="h-24 w-auto object-contain mb-6"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sapphire mb-2">
        404 · Page Not Found
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy mb-4">
        Resource Not Found
      </h1>
      <p className="max-w-md text-sm sm:text-base text-slate-600 mb-8">
        The requested page could not be located. Return to the GDI homepage to explore our Academy, Service Hub, and Ceylon Gem Showcase.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg bg-sapphire px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-sapphire-deep"
      >
        Return to Homepage
      </Link>
    </main>
  )
}
