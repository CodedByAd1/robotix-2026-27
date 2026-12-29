export default function GalleryPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-2xl rounded-3xl border border-zinc-200 bg-zinc-50 px-8 py-12 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:px-12">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Gallery
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
          Features Coming Soon
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-zinc-600 dark:text-zinc-400">
          We&apos;re putting the finishing touches on this experience. Check back soon!
        </p>
      </section>
    </main>
  );
}