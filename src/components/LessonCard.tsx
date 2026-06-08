import { PlayIcon } from './Icon';

type Lesson = { id: string; title: string; appPath: string; track: string };

export function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <div className="group flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-zlaya-border bg-zlaya-panel2/60 px-3 py-2 transition hover:border-zlaya-accent/40 hover:bg-zlaya-panel hover:shadow-soft">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zlaya-accent/15 text-zlaya-accent">
        <PlayIcon size={14} />
      </div>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="truncate text-sm font-semibold text-zlaya-text">{lesson.title}</div>
        <div className="truncate text-[11px] uppercase tracking-wider text-zlaya-mute">
          {lesson.track} · {lesson.appPath}
        </div>
      </div>
    </div>
  );
}
