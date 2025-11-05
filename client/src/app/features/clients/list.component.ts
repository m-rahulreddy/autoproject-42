import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface Client { _id?: string; name: string; email: string; company?: string; phone?: string; notes?: string; }

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <div class="grid cols-3">
      <div class="card" style="padding:16px">
        <h3>Create / Edit Client</h3>
        <label>Name</label>
        <input [(ngModel)]="form.name" name="name" placeholder="Client name" />
        <label style="margin-top:10px">Email</label>
        <input [(ngModel)]="form.email" name="email" type="email" placeholder="client@email.com" />
        <label style="margin-top:10px">Company</label>
        <input [(ngModel)]="form.company" name="company" />
        <label style="margin-top:10px">Phone</label>
        <input [(ngModel)]="form.phone" name="phone" />
        <label style="margin-top:10px">Notes</label>
        <textarea [(ngModel)]="form.notes" name="notes" rows="3" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:10px"></textarea>
        <div style="margin-top:12px;display:flex;gap:8px">
          <button class="btn" (click)="save()">{{form._id ? 'Update' : 'Create'}}</button>
          <button class="btn secondary" (click)="reset()" *ngIf="form._id">Cancel</button>
        </div>
      </div>
      <div class="card" style="grid-column: span 2; padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3>Clients</h3>
          <button class="btn secondary" (click)="load()">Refresh</button>
        </div>
        <div class="grid" style="margin-top:12px">
          <div *ngFor="let c of items" class="card" style="padding:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
              <div>
                <div style="font-weight:600">{{c.name}}</div>
                <div style="font-size:12px;color:var(--muted)">{{c.email}} · {{c.company}}</div>
                <div style="font-size:12px;color:var(--muted)">{{c.phone}}</div>
                <div style="font-size:12px;color:var(--muted);white-space:pre-wrap">{{c.notes}}</div>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn secondary" (click)="edit(c)">Edit</button>
                <button class="btn" style="background:#c62828;border-color:#c62828" (click)="remove(c)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClientsListComponent implements OnInit {
  items: Client[] = [];
  form: Client = { name: '', email: '' };
  constructor(private http: HttpClient){}
  ngOnInit(){ this.load(); }
  load(){ this.http.get<Client[]>(`/api/clients`).subscribe(res => this.items = res); }
  save(){
    if(!this.form.name || !this.form.email) return alert('Name and email are required');
    if(this.form._id){
      this.http.put<Client>(`/api/clients/${this.form._id}`, this.form).subscribe(()=>{ this.reset(); this.load(); });
    } else {
      this.http.post<Client>(`/api/clients`, this.form).subscribe(()=>{ this.reset(); this.load(); });
    }
  }
  edit(c: Client){ this.form = { ...c }; }
  reset(){ this.form = { name:'', email:'' }; }
  remove(c: Client){ if(confirm('Delete this client?')) this.http.delete(`/api/clients/${c._id}`).subscribe(()=> this.load()); }
}
