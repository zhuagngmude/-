export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="p-6 border border-dashed border-brand-line rounded-lg bg-brand-panel2 text-center text-brand-muted">
      <p className="font-bold text-brand-text">{title}</p>
      {description ? <p className="mt-1.5 text-sm">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
