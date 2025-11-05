import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="grid cols-3">
      <div class="card" style="padding:16px">
        <h3>Profile</h3>
        <div><strong>Username:</strong> {{user?.username}}</div>
        <div><strong>Email:</strong> {{user?.email}}</div>
        <div><strong>Role:</strong> {{user?.role}}</div>
      </div>
      <div class="card" style="padding:16px">
        <h3>Preferences</h3>
        <div>Dark mode (coming soon)</div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  user: any;
  constructor(private http: HttpClient) {}
  ngOnInit(): void {
    this.http.get<{user:any}>(`/api/auth/me`).subscribe(res => this.user = res.user);
  }
}
