/** Static neutral placeholders keep loading surfaces from flashing or pulsing. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block max-w-full rounded-full bg-[#f3f3f3] ${className}`} />;
}

export function SkeletonField({ label }: { label: string }) {
  return <div className="min-w-0">
    <span className="field-label">{label}</span>
    <Skeleton className="h-9 w-full" />
  </div>;
}
