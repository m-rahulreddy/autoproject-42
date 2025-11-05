import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-creator-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
  <div class="wrap">
    <h2>Creator Dashboard</h2>
    <p>Welcome, {{auth.user?.username}}</p>
    <nav>
      <a routerLink="/proposals">Proposals</a> |
      <a routerLink="/templates">Templates</a> |
      <a routerLink="/clients">Clients</a> |
      <a routerLink="/analytics">Analytics</a> |
      <a routerLink="/settings">Settings</a> |
      <a href (click)="logout($event)">Logout</a>
    </nav>
  </div>
  `,
  styles:[`.wrap{padding:16px}`]
})
export class CreatorDashboardComponent{
  constructor(public auth: AuthService){}
  logout(e: Event){ e.preventDefault(); this.auth.logout(); }
}
