"use client";

export default function BrandSettingsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="ui-shell mx-auto max-w-xl px-6 py-20"><h1 className="font-display text-4xl">We couldn’t load your brand.</h1><p className="my-6 text-sm">Please try again. Your saved settings are safe.</p><button type="button" onClick={reset} className="button button-dark">Try again</button></main>;
}
