export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
      <div className="text-4xl">🚧</div>
      <h2 className="text-xl font-display font-bold text-foreground">
        {title}
      </h2>
      <p className="text-muted-foreground text-sm">
        This section is coming soon.
      </p>
    </div>
  );
}
