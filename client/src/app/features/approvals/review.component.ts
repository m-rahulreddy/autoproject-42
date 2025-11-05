import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface Proposal {
  _id: string;
  title: string;
  content: string;
  price: number;
  status: 'submitted'|'approved'|'rejected'|'draft';
  submittedAt?: string;
  creatorId?: { username: string; email?: string };
  clientId?: { name: string; email?: string };
}

@Component({
  selector: 'app-approver-review',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  template: `
    <div class="card" style="padding:16px">
      <button class="btn secondary" (click)="back()">← Back</button>
      <h2 style="margin-top:8px">Review Proposal</h2>
      <div style="color:var(--muted)">
        From: {{data?.creatorId?.username}} · Sent: {{data?.submittedAt | date:'short'}} · Client: {{data?.clientId?.name}}
      </div>

      <div class="card" style="padding:12px;margin-top:12px">
        <h3>{{data?.title}}</h3>
        <div [innerHTML]="contentHtml"></div>
        <h4>Total: {{data?.price | number:'1.2-2'}} </h4>
      </div>

      <div class="grid cols-3" style="margin-top:12px">
        <div class="card" style="padding:12px">
          <h3>E-Signature</h3>
          <div style="display:flex;align-items:center;justify-content:center;padding:16px;border:1px dashed var(--border);height:200px;border-radius:10px;background:#fff">Signature pad unavailable in this build</div>
        </div>
        <div class="card" style="padding:12px; grid-column: span 2;">
          <h3>Feedback (optional)</h3>
          <textarea [(ngModel)]="feedback" rows="6" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:10px" placeholder="Explain approval notes or rejection reasons..."></textarea>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            <button class="btn" style="background:#2e7d32;border-color:#2e7d32" (click)="approve()" [disabled]="!canApprove()">Approve</button>
            <button class="btn" style="background:#c62828;border-color:#c62828" (click)="reject()">Reject</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    signature-pad { display:block; width:100%; height:200px; border:1px dashed var(--border); border-radius:10px; background:#fff }
  `]
})
export class ApproverReviewComponent implements OnInit {
  data: Proposal | null = null;
  contentHtml = '';
  feedback = '';
  sigOptions = { minWidth: 1, maxWidth: 2, penColor: '#2e7d32', backgroundColor: '#fff' } as any;
  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router){}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if(id){
      this.http.get<Proposal>(`/api/proposals/approver/${id}`).subscribe(res => {
        this.data = res;
        this.contentHtml = (res.content || '').toString().replace(/\n/g,'<br/>');
      });
    }
  }

  back(){ this.router.navigate(['/approvals']); }

  onDrawEnd(_e:any){ /* noop */ }
  clearSig(){ /* signature pad unavailable in this build */ }
  canApprove(){ return !!this.data && this.data.status==='submitted'; }

  approve(){
    if(!this.data) return;
    // Signature pad is not available in this build; confirm before proceeding without signature
    const proceed = confirm('Signature pad not available in this build. Proceed to approve without a signature?');
    if(!proceed) return;
    this.http.post(`/api/proposals/${this.data._id}/approve`, { feedback: this.feedback }).subscribe(() => {
      alert('Approved');
      this.router.navigate(['/approvals']);
    });
  }

  reject(){
    if(!this.data) return;
    if(!this.feedback?.trim()){
      const ok = confirm('No feedback provided. Proceed?');
      if(!ok) return;
    }
    this.http.post(`/api/proposals/${this.data._id}/reject`, { feedback: this.feedback }).subscribe(() => {
      alert('Rejected');
      this.router.navigate(['/approvals']);
    });
  }
}
