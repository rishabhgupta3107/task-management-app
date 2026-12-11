import { ChangeDetectorRef, Component, ElementRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ClientService } from '../services/client.service';
import { ConfirmService } from '../services/confirm.service';
import { Client } from '../models/agency';
import { ToastService } from '../services/toast.service';
import { retrigger, viewTransition } from '../services/fx';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css'],
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  loading = true;
  adding = false;
  failed = false;

  form = { name: '', industry: '', brandColor: '#6e8bff' };
  /** A few brand colours to pick from in one click; the colour input covers the rest. */
  readonly swatches = ['#6e8bff', '#1f6feb', '#0f766e', '#65a30d', '#d97706', '#dc2626', '#db2777', '#7c3aed'];

  constructor(
    private clientService: ClientService,
    private confirmService: ConfirmService,
    private router: Router,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
    private host: ElementRef<HTMLElement>
  ) {}

  /** The New client button grows into the form (and the form shrinks back into it). */
  setAdding(on: boolean): void {
    viewTransition(() => {
      this.adding = on;
      this.cdr.detectChanges();
    });
    if (on) setTimeout(() => this.host.nativeElement.querySelector<HTMLInputElement>('#client-name')?.focus(), 420);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.failed = false;
    this.clientService.listClients().subscribe({
      next: (c) => {
        this.clients = c;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.failed = true;
      },
    });
  }

  open(client: Client): void {
    this.router.navigate(['/app/clients', client.id]);
  }

  createClient(): void {
    if (!this.form.name.trim()) {
      retrigger(this.host.nativeElement.querySelector('.add'), 'shake', 450);
      return;
    }
    this.clientService
      .createClient({
        name: this.form.name.trim(),
        industry: this.form.industry.trim() || undefined,
        brandColor: this.form.brandColor,
      })
      .subscribe((created) => {
        this.adding = false;
        this.toast.show(`${created.name} added`);
        this.form = { name: '', industry: '', brandColor: '#6e8bff' };
        this.router.navigate(['/app/clients', created.id]);
      });
  }

  deleteClient(client: Client, event: MouseEvent): void {
    event.stopPropagation();
    this.confirmService
      .confirm(`Delete "${client.name}" and all its dashboards?`, 'Delete client')
      .subscribe((ok) => {
        if (ok) {
          this.clientService.deleteClient(client.id).subscribe(() => {
            this.toast.show(`${client.name} deleted`, 'info');
            this.load();
          });
        }
      });
  }

  initials(name: string): string {
    return name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }
}
