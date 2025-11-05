import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="wrap">
      <h3>Settings (Placeholder)</h3>
      <button (click)="toggleDark()">Toggle Dark Mode</button>
    </div>
  `,
  styles: [`.wrap{padding:16px}`]
})
export class SettingsComponent {
  constructor(private auth: AuthService){}
  toggleDark(){
    document.documentElement.classList.toggle('dark');
  }
}
