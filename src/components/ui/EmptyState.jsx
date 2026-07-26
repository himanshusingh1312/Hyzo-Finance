export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-black/10 bg-black/[.015] px-6 py-12 text-center dark:border-white/10 dark:bg-white/[.02]">
      {Icon && (
        <span className="mb-1 grid h-11 w-11 place-items-center rounded-full bg-black/5 text-zinc-400 dark:bg-white/5 dark:text-zinc-500">
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{title}</p>
      {description && <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
