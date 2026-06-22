export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-5 mb-6 flex-wrap">
      <div>
        {eyebrow ? <p className="m-0 mb-1.5 text-[13px] text-brand-muted">{eyebrow}</p> : null}
        <h1 className="m-0 text-3xl font-bold">{title}</h1>
        {description ? <p className="mt-2 text-brand-muted">{description}</p> : null}
      </div>
      {action ? <div className="flex gap-2 flex-wrap">{action}</div> : null}
    </header>
  );
}
