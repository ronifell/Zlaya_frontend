type Lesson = { id: string; title: string; appPath: string; track: string };

export function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <div className="group flex items-center gap-3 rounded-lg border border-zlaya-border bg-zlaya-panel2/50 px-3 py-2 transition hover:border-zlaya-accent/40 hover:bg-zlaya-panel2">
      <div className="grid h-9 w-9 place-items-center rounded-md bg-zlaya-accent/15 text-zlaya-accent">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="6 4 20 12 6 20 6 4" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-zlaya-text">{lesson.title}</div>
        <div className="truncate text-[11px] uppercase tracking-wider text-zlaya-mute">
          {lesson.track} · {lesson.appPath}
        </div>
      </div>
    </div>
  );
}
