import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TaskService } from '../services/task.service';
import { Task } from '../task';
import { dueLabel, urgencyBucket, urgencyScore } from '../services/urgency';
import { ToastService } from '../services/toast.service';
import { burst, reducedMotion, retrigger } from '../services/fx';

interface Group {
  key: string;
  label: string;
  tone: string;
  tasks: Task[];
}

@Component({
  selector: 'app-focus',
  templateUrl: './focus.component.html',
  styleUrls: ['./focus.component.css'],
})
export class FocusComponent implements OnInit {
  loading = true;
  /** The task list couldn't be fetched: say so instead of claiming there's nothing to do. */
  failed = false;
  hero: Task | null = null;
  groups: Group[] = [];
  completedToday = 0;
  /** Tasks just finished: they show their check and strike for a beat before regrouping. */
  doneIds = new Set<number>();
  private all: Task[] = [];

  constructor(private taskService: TaskService, private router: Router, private toast: ToastService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.failed = false;
    this.taskService.getTasks(0, 200).subscribe({
      next: (page) => {
        this.all = page.content;
        this.compute();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.failed = true;
      },
    });
  }

  score = urgencyScore;
  due = dueLabel;

  private compute(): void {
    const active = this.all.filter((t) => t.status !== 'DONE');
    const sorted = [...active].sort((a, b) => urgencyScore(b) - urgencyScore(a));
    this.hero = sorted[0] ?? null;

    const byBucket = (bucket: string) =>
      sorted.filter((t) => urgencyBucket(t) === bucket);

    this.groups = [
      { key: 'OVERDUE', label: 'Overdue', tone: 'high', tasks: byBucket('OVERDUE') },
      { key: 'TODAY', label: 'Due today', tone: 'medium', tasks: byBucket('TODAY') },
      { key: 'SOON', label: 'At risk in the next 3 days', tone: 'medium', tasks: byBucket('SOON') },
      { key: 'UPCOMING', label: 'Upcoming', tone: 'low', tasks: byBucket('UPCOMING') },
    ].filter((g) => g.tasks.length > 0);

    this.completedToday = this.all.filter((t) => t.status === 'DONE').length;
  }

  open(task: Task): void {
    this.router.navigate(['/app/tasks', task.id]);
  }

  complete(task: Task, event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    if (task.id === undefined || task.status === 'DONE' || this.doneIds.has(task.id)) {
      return;
    }
    const id = task.id;
    const origin = event?.currentTarget as Element | undefined;
    // Answer at once (well under 400ms), then confirm with the server.
    this.doneIds.add(id);
    if (origin) {
      burst(origin, task === this.hero ? 22 : 12);
      retrigger(origin, 'pulse-pop', 520);
    }
    this.taskService.updateTask(id, { ...task, status: 'DONE' }).subscribe({
      next: () => {
        this.toast.show(`Done: ${task.title}`);
        window.setTimeout(() => {
          this.all = this.all.map((t) => (t.id === id ? { ...t, status: 'DONE' } : t));
          this.doneIds.delete(id);
          this.compute();
        }, reducedMotion() ? 0 : 700);
      },
      error: () => {
        this.doneIds.delete(id);
        retrigger(origin, 'shake', 450);
        this.toast.show("Couldn't mark that done. Try again.", 'error');
      },
    });
  }

  get activeCount(): number {
    return this.all.filter((t) => t.status !== 'DONE').length;
  }
}
