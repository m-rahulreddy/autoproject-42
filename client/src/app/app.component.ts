import { Component } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/auth.service';
import { NotificationService, NotificationItem } from './core/notification.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToastService } from './core/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, FormsModule],
  template: `
  <div class="app-shell">
    <header class="app-header">
      <div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div class="brand">Automation Proposal System</div>
        <div style="display:flex;align-items:center;gap:12px;flex:1;justify-content:flex-end">
          <div *ngIf="auth.isAuthenticated" class="card" style="padding:6px 10px;position:relative;min-width:280px">
            <input type="text" placeholder="Search proposals, clients, users..." [(ngModel)]="search" (input)="onSearch()" style="border:none;outline:none;background:transparent;width:100%" />
            <div *ngIf="showSearch && (results.proposals.length || results.clients.length || results.users.length)" class="card" style="position:absolute;left:0;right:0;top:42px;z-index:1000;max-height:60vh;overflow:auto">
              <div style="padding:6px 10px;color:var(--muted)">Proposals</div>
              <div *ngFor="let p of results.proposals" (click)="goProposal(p)" style="padding:8px 10px;border-top:1px solid var(--border);cursor:pointer">{{p.title}} <span style="color:var(--muted)">· {{p.status}}</span></div>
              <div style="padding:6px 10px;color:var(--muted)">Clients</div>
              <div *ngFor="let c of results.clients" (click)="goClient(c)" style="padding:8px 10px;border-top:1px solid var(--border);cursor:pointer">{{c.name}} <span style="color:var(--muted)">· {{c.email}}</span></div>
              <div style="padding:6px 10px;color:var(--muted)">Users</div>
              <div *ngFor="let u of results.users" style="padding:8px 10px;border-top:1px solid var(--border)">{{u.username}} <span style="color:var(--muted)">· {{u.email}}</span></div>
            </div>
          </div>
        <nav class="nav">
          <a routerLink="/auth" routerLinkActive="active" *ngIf="!auth.isAuthenticated">Auth</a>
          <a routerLink="/dashboard" routerLinkActive="active" *ngIf="auth.isAuthenticated">Dashboard</a>
          <a routerLink="/analytics" routerLinkActive="active" *ngIf="auth.isAuthenticated">Analytics</a>
          <a routerLink="/settings" routerLinkActive="active" *ngIf="auth.isAuthenticated">Settings</a>
          <a routerLink="/profile" routerLinkActive="active" *ngIf="auth.isAuthenticated">Profile</a>
          <button class="btn secondary" style="position:relative" *ngIf="auth.isAuthenticated" (click)="toggleNotifications()">
            🔔
            <span *ngIf="unread>0" style="position:absolute;top:-6px;right:-6px;background:#c62828;color:#fff;border-radius:10px;padding:0 6px;font-size:12px">{{unread}}</span>
          </button>
          <a href (click)="logout($event)" *ngIf="auth.isAuthenticated">Logout</a>
        </nav></div>
      </div>
    </header>
    <main class="app-main">
      <div class="container">
        <div *ngIf="showNotifs" class="card" style="position:fixed;right:16px;top:64px;width:320px;max-height:60vh;overflow:auto;z-index:1000">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid var(--border)">
            <strong>Notifications</strong>
            <button class="btn secondary" (click)="markAllRead()">Mark read</button>
          </div>
          <div *ngIf="!notifications.length" style="padding:12px;color:var(--muted)">No notifications</div>
          <div *ngFor="let n of notifications" style="padding:12px;border-bottom:1px solid var(--border)">
            <div>{{n.message}}</div>
            <div style="font-size:12px;color:var(--muted)">{{n.createdAt | date:'short'}}</div>
          </div>
        </div>
        <router-outlet></router-outlet>
        <!-- Toasts -->
        <div style="position:fixed;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:2000">
          <div *ngFor="let t of toast.toasts" class="card" [ngStyle]="{borderLeft:'4px solid '+(t.type==='success'?'#2e7d32':t.type==='error'?'#c62828':'#2962ff')}" style="padding:10px 12px;min-width:260px;background:#fff">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div>{{t.message}}</div>
              <button class="btn secondary" (click)="toast.dismiss(t.id)">x</button>
            </div>
          </div>
        </div>
      </div>
    </main>
    <footer class="app-footer"><div class="container">© 2025</div></footer>
  </div>
  `,
  styles: [`
    :host, .app-shell{ display:block; min-height:100vh; }
    .app-header{ padding:12px 16px; border-bottom:1px solid #eee; font-weight:600 }
    .app-main{ padding:16px; }
    .app-footer{ padding:12px 16px; border-top:1px solid #eee; color:#666 }
  `]
})
export class AppComponent {
  unread = 0;
  notifications: NotificationItem[] = [];
  showNotifs = false;
  search = '';
  showSearch = false;
  results: any = { proposals: [], clients: [], users: [] };
  private searchTimer?: any;
  constructor(public auth: AuthService, private notif: NotificationService, private http: HttpClient, private router: Router, public toast: ToastService){}
  logout(e: Event){ e.preventDefault(); this.auth.logout(); }
  toggleNotifications(){
    this.showNotifs = !this.showNotifs;
    if(this.showNotifs){ this.refreshNotifications(); }
  }
  refreshNotifications(){
    this.notif.unreadCount().subscribe(r => this.unread = r.count);
    this.notif.list().subscribe(items => this.notifications = items);
  }
  markAllRead(){ this.notif.markRead().subscribe(()=>{ this.unread = 0; this.refreshNotifications(); }); }
  onSearch(){
    this.showSearch = !!this.search.trim();
    clearTimeout(this.searchTimer);
    if(!this.showSearch){ this.results = { proposals: [], clients: [], users: [] }; return; }
    this.searchTimer = setTimeout(()=>{
      this.http.get(`/api/search?q=${encodeURIComponent(this.search.trim())}`).subscribe((res:any)=> this.results = res);
    }, 250);
  }
  goProposal(p:any){
    this.showSearch = false;
    if(this.auth.role==='creator') this.router.navigate(['/proposals']);
    else this.router.navigate(['/approvals', p._id]);
  }
  goClient(c:any){ this.showSearch = false; this.router.navigate(['/clients']); }
}
