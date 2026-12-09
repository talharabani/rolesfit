import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { FileText, GripVertical } from 'lucide-react';
import type { JobStatus, Match } from '../types';
import { formatRelativeDate } from '../utils/date';
import { triggerAppliedConfetti } from '../utils/confetti';

const COLUMNS: Array<{ id: JobStatus; title: string; accent: string }> = [
  { id: 'saved', title: 'Saved', accent: 'border-t-amber-500' },
  { id: 'applied', title: 'Applied', accent: 'border-t-emerald-600' },
  { id: 'interview', title: 'Interview', accent: 'border-t-sky-600' },
  { id: 'rejected', title: 'Rejected', accent: 'border-t-red-600' },
];

interface TrackerProps {
  matches: Match[];
  onMoveStatus: (jobId: string, status: JobStatus) => Promise<void>;
  onOpenKit: (match: Match) => void;
}

function TrackerCard({
  match,
  onOpenKit,
  onMoveStatus,
  isOverlay = false,
}: {
  match: Match;
  onOpenKit: (match: Match) => void;
  onMoveStatus: (jobId: string, status: JobStatus) => Promise<void>;
  isOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: match.job_id,
    data: { match },
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const { relative, full } = formatRelativeDate(match.posted_at);

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={`rounded-lg border border-neutral-200 bg-white p-3.5 shadow-xs transition dark:border-neutral-700 dark:bg-neutral-900 ${
        isDragging ? 'opacity-40' : ''
      } ${isOverlay ? 'shadow-xl ring-2 ring-neutral-900/20 dark:ring-white/25' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-bold text-neutral-900 dark:text-white">
            {match.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {match.company || 'Company not disclosed'}
          </p>
        </div>

        <button
          type="button"
          {...(isOverlay ? {} : attributes)}
          {...(isOverlay ? {} : listeners)}
          aria-label={`Drag ${match.title}`}
          className="cursor-grab rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 active:cursor-grabbing dark:hover:bg-neutral-800"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs">
        <span
          className={`rounded-md px-2 py-0.5 font-bold tabular-nums ${
            match.match_percent >= 80
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : match.match_percent >= 60
                ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
          }`}
        >
          {match.match_percent}% match
        </span>
        <time dateTime={match.posted_at || undefined} title={full} className="text-neutral-400">
          {relative}
        </time>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onOpenKit(match)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 hover:text-red-600 dark:text-neutral-200 dark:hover:text-red-400"
        >
          <FileText className="h-3 w-3" />
          Apply Kit
        </button>

        <select
          aria-label={`Move ${match.title} status`}
          value={match.status}
          onChange={(e) => {
            const next = e.target.value as JobStatus;
            if (next === 'applied') triggerAppliedConfetti();
            void onMoveStatus(match.job_id, next);
          }}
          className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
        >
          {COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function TrackerColumn({
  id,
  title,
  accent,
  items,
  onOpenKit,
  onMoveStatus,
}: {
  id: JobStatus;
  title: string;
  accent: string;
  items: Match[];
  onOpenKit: (match: Match) => void;
  onMoveStatus: (jobId: string, status: JobStatus) => Promise<void>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[340px] flex-col rounded-xl border border-neutral-200 border-t-4 bg-white p-3.5 transition dark:border-neutral-800 dark:bg-neutral-900 ${accent} ${
        isOver ? 'ring-2 ring-neutral-900/30 bg-neutral-50 dark:ring-white/30 dark:bg-neutral-800/60' : ''
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{title}</h3>
        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-bold tabular-nums text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
          {items.length}
        </span>
      </div>

      <div className="flex-1 space-y-2.5">
        {items.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 p-4 text-center dark:border-neutral-700">
            <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500">
              Drop jobs here
            </p>
          </div>
        ) : (
          items.map((m) => (
            <TrackerCard
              key={m.job_id}
              match={m}
              onOpenKit={onOpenKit}
              onMoveStatus={onMoveStatus}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function Tracker({ matches, onMoveStatus, onOpenKit }: TrackerProps) {
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const found = matches.find((m) => m.job_id === event.active.id);
    setActiveMatch(found ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveMatch(null);
    const { active, over } = event;
    if (!over) return;

    const jobId = String(active.id);
    const targetStatus = String(over.id) as JobStatus;
    const current = matches.find((m) => m.job_id === jobId);
    if (!current || current.status === targetStatus) return;

    if (targetStatus === 'applied') {
      triggerAppliedConfetti();
    }
    void onMoveStatus(jobId, targetStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => (
          <TrackerColumn
            key={col.id}
            id={col.id}
            title={col.title}
            accent={col.accent}
            items={matches.filter((m) => m.status === col.id)}
            onOpenKit={onOpenKit}
            onMoveStatus={onMoveStatus}
          />
        ))}
      </div>

      <DragOverlay>
        {activeMatch ? (
          <TrackerCard
            match={activeMatch}
            onOpenKit={onOpenKit}
            onMoveStatus={onMoveStatus}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
