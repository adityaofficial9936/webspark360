export default function SalesLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-36 rounded-card bg-border/60" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 rounded-card bg-border/50" />
        <div className="h-24 rounded-card bg-border/50" />
        <div className="h-24 rounded-card bg-border/50" />
        <div className="h-24 rounded-card bg-border/50" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-56 rounded-card bg-border/50" />
        <div className="h-56 rounded-card bg-border/50" />
        <div className="h-56 rounded-card bg-border/50" />
      </div>
    </div>
  );
}
