import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface DefaultLineItem { description: string; amount: number }
interface Template { _id?: string; title: string; content: string; category?: string; tags?: string[]; industry?: string; defaultLineItems?: DefaultLineItem[] }

@Component({
  selector: 'app-templates-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <div class="grid cols-3">
      <div class="card" style="padding:16px">
        <h3>Create / Edit Template</h3>
        <label>Title</label>
        <input [(ngModel)]="form.title" name="title" placeholder="e.g. Website Proposal" />
        <label style="margin-top:10px">Content</label>
        <textarea [(ngModel)]="form.content" name="content" rows="6" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:10px"></textarea>

        <div class="grid" style="margin-top:10px">
          <div>
            <label>Category</label>
            <input [(ngModel)]="form.category" name="category" placeholder="e.g. Enterprise" />
          </div>
          <div>
            <label>Industry</label>
            <input [(ngModel)]="form.industry" name="industry" placeholder="e.g. SaaS, Healthcare" />
          </div>
        </div>
        <label style="margin-top:10px">Tags (comma separated)</label>
        <input [(ngModel)]="tagsInput" name="tags" placeholder="e.g. web, retainer, enterprise" />

        <div style="margin-top:10px">
          <div style="font-weight:600;margin-bottom:6px">Default Line Items</div>
          <div *ngFor="let li of form.defaultLineItems; let i=index" class="card" style="padding:8px;margin-bottom:8px">
            <label>Description</label>
            <input [(ngModel)]="li.description" name="dli_desc{{i}}" />
            <label style="margin-top:6px">Amount</label>
            <input type="number" step="0.01" [(ngModel)]="li.amount" name="dli_amt{{i}}" />
            <div style="margin-top:6px"><button class="btn secondary" (click)="removeDli(i)">Remove</button></div>
          </div>
          <button class="btn secondary" (click)="addDli()">Add Line</button>
        </div>
        <div style="margin-top:12px;display:flex;gap:8px">
          <button class="btn" (click)="save()">{{form._id ? 'Update' : 'Create'}}</button>
          <button class="btn secondary" (click)="reset()" *ngIf="form._id">Cancel</button>
        </div>
      </div>
      <div class="card" style="grid-column: span 2; padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3>Templates</h3>
          <button class="btn secondary" (click)="load()">Refresh</button>
        </div>
        <div class="grid" style="margin-top:12px">
          <div *ngFor="let t of items" class="card" style="padding:12px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-weight:600">{{t.title}}</div>
                <div style="font-size:12px;color:var(--muted);white-space:pre-wrap">{{t.content}}</div>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn secondary" (click)="edit(t)">Edit</button>
                <button class="btn" style="background:#c62828;border-color:#c62828" (click)="remove(t)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TemplatesListComponent implements OnInit {
  items: Template[] = [];
  form: Template = { title: '', content: '', category:'', industry:'', tags:[], defaultLineItems:[] };
  tagsInput = '';
  constructor(private http: HttpClient){}
  ngOnInit(){ this.load(); }
  load(){ this.http.get<Template[]>(`/api/templates`).subscribe(res => this.items = res); }
  save(){
    if(!this.form.title || !this.form.content) return alert('Fill all fields');
    this.form.tags = this.tagsInput.split(',').map(s=>s.trim()).filter(Boolean);
    if(this.form._id){
      this.http.put<Template>(`/api/templates/${this.form._id}`, this.form).subscribe(()=>{ this.reset(); this.load(); });
    } else {
      this.http.post<Template>(`/api/templates`, this.form).subscribe(()=>{ this.reset(); this.load(); });
    }
  }
  edit(t: Template){ this.form = { ...t, defaultLineItems: t.defaultLineItems ? t.defaultLineItems.map(x=>({...x})) : [] }; this.tagsInput = (t.tags||[]).join(', '); }
  reset(){ this.form = { title:'', content:'', category:'', industry:'', tags:[], defaultLineItems:[] }; this.tagsInput=''; }
  remove(t: Template){ if(confirm('Delete this template?')) this.http.delete(`/api/templates/${t._id}`).subscribe(()=> this.load()); }
  addDli(){ (this.form.defaultLineItems ||= []).push({ description:'', amount:0 }); }
  removeDli(i:number){ this.form.defaultLineItems?.splice(i,1); }
}
