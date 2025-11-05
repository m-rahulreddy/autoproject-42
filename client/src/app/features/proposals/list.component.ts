import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface Client { _id: string; name: string; }
interface Template { _id: string; title: string; content: string; industry?: string; defaultLineItems?: LineItem[] }
interface LineItem { description: string; amount: number; }
interface Proposal {
  _id?: string;
  clientId: string;
  templateId?: string;
  title: string;
  content: string;
  lineItems: LineItem[];
  price: number;
  status?: 'draft'|'submitted'|'approved'|'rejected';
}

@Component({
  selector: 'app-proposals-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <div class="grid cols-3">
      <div class="card" style="padding:16px">
        <h3>Create / Edit Proposal</h3>
        <label>Client</label>
        <select [(ngModel)]="form.clientId" name="clientId">
          <option [ngValue]="''">Select client</option>
          <option *ngFor="let c of clients" [ngValue]="c._id">{{c.name}}</option>
        </select>

        <label style="margin-top:10px">Use Template (optional)</label>
        <select [(ngModel)]="form.templateId" name="templateId" (change)="applyTemplate()">
          <option [ngValue]="''">None</option>
          <option *ngFor="let t of filteredTemplates" [ngValue]="t._id">{{t.title}} {{t.industry?('· '+t.industry):''}}</option>
        </select>

        <label style="margin-top:10px">Title</label>
        <input [(ngModel)]="form.title" name="title" placeholder="Proposal title" />
        <label style="margin-top:10px">Content</label>
        <textarea [(ngModel)]="form.content" name="content" rows="6" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:10px"></textarea>

        <div style="margin-top:10px">
          <div style="font-weight:600;margin-bottom:6px">Line Items</div>
          <div *ngFor="let li of form.lineItems; let i=index" class="card" style="padding:8px;margin-bottom:8px">
            <label>Description</label>
            <input [(ngModel)]="li.description" name="desc{{i}}" />
            <label style="margin-top:6px">Amount</label>
            <input type="number" step="0.01" [(ngModel)]="li.amount" name="amt{{i}}" />
            <div style="margin-top:6px"><button class="btn secondary" (click)="removeLine(i)">Remove</button></div>
          </div>
          <button class="btn secondary" (click)="addLine()">Add Line</button>
        </div>

        <label style="margin-top:10px">Total Price</label>
        <input type="number" step="0.01" [(ngModel)]="form.price" name="price" />

        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" (click)="save()">{{form._id ? 'Update Draft' : 'Create Draft'}}</button>
          <button class="btn secondary" (click)="reset()" *ngIf="form._id">Cancel</button>
          <button class="btn" style="background:#2962ff;border-color:#2962ff" (click)="preview()" [disabled]="!canPreview()">Preview</button>
          <button class="btn" style="background:#2e7d32;border-color:#2e7d32" (click)="submit()" [disabled]="!form._id">Submit for Approval</button>
        </div>
      </div>

      <div class="card" style="grid-column: span 2; padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3>My Proposals</h3>
          <button class="btn secondary" (click)="load()">Refresh</button>
        </div>
        <div class="grid" style="margin-top:12px">
          <div *ngFor="let p of items" class="card" style="padding:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
              <div>
                <div style="font-weight:600">{{p.title}}</div>
                <div style="font-size:12px;color:var(--muted)">Status: {{p.status}} · Price: {{p.price | number:'1.2-2'}}</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn secondary" (click)="edit(p)" [disabled]="p.status!=='draft'">Edit</button>
                <button class="btn" style="background:#c62828;border-color:#c62828" (click)="remove(p)" [disabled]="p.status!=='draft'">Delete</button>
                <button class="btn" style="background:#2962ff;border-color:#2962ff" (click)="openPreview(p)">Preview</button>
                <button class="btn" style="background:#2e7d32;border-color:#2e7d32" (click)="submitExisting(p)" [disabled]="p.status!=='draft'">Submit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProposalsListComponent implements OnInit {
  clients: Client[] = [];
  templates: Template[] = [];
  get filteredTemplates(){
    if(!this.clients?.length || !this.form.clientId) return this.templates;
    const client = this.clients.find(c=>c._id===this.form.clientId) as any;
    if(!client?.industry) return this.templates;
    const match = this.templates.filter(t=>t.industry && t.industry.toLowerCase()===client.industry.toLowerCase());
    const rest = this.templates.filter(t=>!match.includes(t));
    return [...match, ...rest];
  }
  items: Proposal[] = [];
  form: Proposal = { clientId: '', templateId: '', title: '', content: '', lineItems: [], price: 0 };
  constructor(private http: HttpClient){}
  ngOnInit(){ this.loadLookups(); this.load(); }
  load(){ this.http.get<Proposal[]>(`/api/proposals`).subscribe(res => this.items = res); }
  loadLookups(){
    this.http.get<Client[]>(`/api/clients`).subscribe(res => this.clients = res);
    this.http.get<Template[]>(`/api/templates`).subscribe(res => this.templates = res);
  }
  addLine(){ this.form.lineItems.push({ description: '', amount: 0 }); this.updatePrice(); }
  removeLine(i: number){ this.form.lineItems.splice(i,1); this.updatePrice(); }
  applyTemplate(){
    const t = this.templates.find(x => x._id === this.form.templateId);
    if(!t) return;
    const client = this.clients.find(c=>c._id===this.form.clientId) as any;
    const today = new Date();
    const map: Record<string,string> = {
      '{{client.name}}': client?.name || '',
      '{{client.company}}': client?.company || '',
      '{{client.industry}}': client?.industry || '',
      '{{today}}': today.toLocaleDateString(),
    };
    const replacer = (s:string) => Object.keys(map).reduce((acc,k)=>acc.split(k).join(map[k]), s);
    this.form.title = replacer(t.title || '');
    this.form.content = replacer(t.content || '');
    if(t.defaultLineItems?.length){
      this.form.lineItems = t.defaultLineItems.map(li=>({ description: replacer(li.description), amount: Number(li.amount)||0 }));
      this.updatePrice();
    }
  }
  updatePrice(){
    const sum = this.form.lineItems.reduce((acc, li) => acc + (Number(li.amount)||0), 0);
    this.form.price = Number(sum.toFixed(2));
  }
  canPreview(){ return !!this.form.title && !!this.form.content; }
  preview(){
    const w = window.open('', '_blank');
    if(!w) return;
    const html = `<!DOCTYPE html><html><head><title>Preview</title></head><body>
      <h2>${this.form.title}</h2>
      <div>${this.form.content.replace(/\n/g,'<br/>')}</div>
      <h4>Total: ${this.form.price.toFixed(2)}</h4>
      <script>window.print()</script>
    </body></html>`;
    w.document.write(html); w.document.close();
  }
  openPreview(p: Proposal){
    const w = window.open('', '_blank'); if(!w) return;
    const html = `<!DOCTYPE html><html><head><title>Proposal</title></head><body>
      <h2>${p.title}</h2>
      <div>${(p as any).content?.toString().replace(/\n/g,'<br/>') || ''}</div>
      <h4>Total: ${p.price?.toFixed ? p.price.toFixed(2) : p.price}</h4>
      <script>window.print()</script>
    </body></html>`; w.document.write(html); w.document.close();
  }
  save(){
    if(!this.form.clientId || !this.form.title || !this.form.content) return alert('Fill client, title, content');
    const payload = { ...this.form } as any;
    if(this.form._id){
      this.http.put<Proposal>(`/api/proposals/${this.form._id}`, payload).subscribe(()=>{ this.reset(); this.load(); });
    } else {
      this.http.post<Proposal>(`/api/proposals`, payload).subscribe(p=>{ this.form = { ...this.form, _id: (p as any)._id }; this.load(); });
    }
  }
  submit(){ if(!this.form._id) return; this.http.post(`/api/proposals/${this.form._id}/submit`, {}).subscribe(()=>{ this.reset(); this.load(); }); }
  submitExisting(p: Proposal){ this.http.post(`/api/proposals/${p._id}/submit`, {}).subscribe(()=> this.load()); }
  edit(p: Proposal){ this.form = { ...p, templateId: p.templateId || '', lineItems: p.lineItems ? [...p.lineItems] : [] }; }
  reset(){ this.form = { clientId:'', templateId:'', title:'', content:'', lineItems:[], price:0 }; }
  remove(p: Proposal){ if(confirm('Delete this draft?')) this.http.delete(`/api/proposals/${p._id}`).subscribe(()=> this.load()); }
}
