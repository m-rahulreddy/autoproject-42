import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';

interface QueueItem { _id:string; title:string; status:string; submittedAt?:string; creatorId?: { username:string }; price:number; }

@Component({
  selector: 'app-approver-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, HttpClientModule],
  template: `
  <div class="grid cols-3">
    <div class="card" style="grid-column: span 3; padding:16px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <h2>Approval Queue</h2>
          <div style="color:var(--muted)">Welcome, {{auth.user?.username}}</div>
        </div>
        <button class="btn secondary" (click)="load()">Refresh</button>
      </div>

      <div class="grid" style="margin-top:12px">
        <div *ngFor="let p of items" class="card" style="padding:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
            <div>
              <div style="font-weight:600">{{p.title}}</div>
              <div style="font-size:12px;color:var(--muted)">
                From: {{p.creatorId?.username || 'Unknown'}} · Sent: {{p.submittedAt | date:'short'}} · Price: {{p.price | number:'1.2-2'}}
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn secondary" (click)="preview(p)">Preview</button>
              <a class="btn" [routerLink]="['/approvals', p._id]">Review</a>
            </div>
          </div>
        </div>
        <div *ngIf="!items.length" class="card" style="padding:16px">No submissions.</div>
      </div>
    </div>
  </div>
  `
})
export class ApproverDashboardComponent implements OnInit{
  items: QueueItem[] = [];
  constructor(public auth: AuthService, private http: HttpClient){}
  ngOnInit(){ this.load(); }
  load(){ this.http.get<QueueItem[]>(`/api/proposals/approver/queue`).subscribe(res => this.items = res); }
  preview(p: QueueItem){
    const w = window.open('', '_blank'); if(!w) return;
    // Minimal preview; in a full view we'd fetch details
    const html = `<!DOCTYPE html><html><head><title>Proposal</title></head><body>
      <h2>${p.title}</h2>
      <p>From: ${(p as any).creatorId?.username || 'Unknown'}</p>
      <p>Sent: ${p.submittedAt ? new Date(p.submittedAt).toLocaleString() : ''}</p>
      <h4>Total: ${(p as any).price}</h4>
      <script>window.print && window.print()</script>
    </body></html>`; w.document.write(html); w.document.close();
  }
}
