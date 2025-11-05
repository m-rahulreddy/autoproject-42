import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { AuthService, UserRole } from '../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
  <div class="auth">
    <h2>{{ mode==='login' ? 'Login' : 'Sign Up' }}</h2>

    <form (ngSubmit)="onSubmit()">
      <div *ngIf="mode==='signup'">
        <label>Username</label>
        <input [(ngModel)]="username" name="username" required />
      </div>
      <div>
        <label>Email</label>
        <input [(ngModel)]="email" name="email" type="email" required />
      </div>
      <div>
        <label>Password</label>
        <input [(ngModel)]="password" name="password" type="password" required />
      </div>
      <div *ngIf="mode==='signup'">
        <label>Role</label>
        <select [(ngModel)]="role" name="role" required>
          <option value="creator">Creator</option>
          <option value="approver">Approver</option>
        </select>
      </div>
      <button type="submit">{{ mode==='login' ? 'Login' : 'Create account' }}</button>
    </form>

    <p>
      <a href (click)="toggle($event)">
        {{ mode==='login' ? 'Need an account? Sign up' : 'Have an account? Login' }}
      </a>
    </p>
  </div>
  `,
  styles: [`
    .auth{ max-width:420px;margin:40px auto;padding:20px;border:1px solid #ddd;border-radius:8px }
    label{display:block;margin-top:10px}
    input,select,button{width:100%;padding:8px;margin-top:4px}
    button{margin-top:16px}
  `]
})
export class AuthComponent {
  mode: 'login'|'signup' = 'login';
  username = '';
  email = '';
  password = '';
  role: UserRole = 'creator';

  constructor(private auth: AuthService, private router: Router) {}

  toggle(e: Event){ e.preventDefault(); this.mode = this.mode==='login' ? 'signup' : 'login'; }

  onSubmit(){
    if(this.mode==='login'){
      this.auth.login({ email: this.email, password: this.password }).subscribe({
        next: res => { this.auth.saveSession(res); this.postLoginRedirect(); },
        error: err => alert(err.error?.message || 'Login failed')
      });
    } else {
      this.auth.signup({ username: this.username, email: this.email, password: this.password, role: this.role }).subscribe({
        next: res => { this.auth.saveSession(res); this.postLoginRedirect(); },
        error: err => alert(err.error?.message || 'Signup failed')
      });
    }
  }

  postLoginRedirect(){
    const role = this.auth.role;
    if(role==='creator') this.router.navigate(['/dashboard']);
    else if(role==='approver') this.router.navigate(['/approvals']);
    else this.router.navigate(['/']);
  }
}
