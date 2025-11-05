import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Chart, ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="wrap">
      <h2>Analytics</h2>
      <div class="cards">
        <div class="card"><div class="label">Total</div><div class="value">{{data?.total ?? 0}}</div></div>
  <div class="card"><div class="label">Draft</div><div class="value">{{data?.counts?.['draft'] ?? 0}}</div></div>
  <div class="card"><div class="label">Submitted</div><div class="value">{{data?.counts?.['submitted'] ?? 0}}</div></div>
  <div class="card"><div class="label">Approved</div><div class="value ok">{{data?.counts?.['approved'] ?? 0}}</div></div>
  <div class="card"><div class="label">Rejected</div><div class="value bad">{{data?.counts?.['rejected'] ?? 0}}</div></div>
      </div>

      <div class="charts">
        <div class="chart">
          <h4>Status Distribution</h4>
          <canvas #pieCanvas></canvas>
        </div>
        <div class="chart">
          <h4>Totals Bar</h4>
          <canvas #barCanvas></canvas>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .wrap{padding:16px}
    .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:12px 0}
    .card{border:1px solid #eee;border-radius:8px;padding:12px}
    .label{font-size:12px;color:#666}
    .value{font-size:24px;font-weight:600}
    .value.ok{color:#2e7d32}
    .value.bad{color:#c62828}
    .charts{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:16px}
    .chart{border:1px solid #eee;border-radius:8px;padding:12px}
  `]
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  data: { total: number; counts: Record<string, number> } | null = null;
  private pieChart?: Chart;
  private barChart?: Chart;

  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barCanvas') barCanvas!: ElementRef<HTMLCanvasElement>;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.pieChart?.destroy();
    this.barChart?.destroy();
  }

  private load(){
    this.http.get<{ total:number; counts: {draft:number;submitted:number;approved:number;rejected:number} }>(`/api/analytics/summary`)
      .subscribe({ next: res => { this.data = res; this.renderCharts(); } });
  }

  private renderCharts(){
    const c = this.data?.counts || { draft:0, submitted:0, approved:0, rejected:0 };
    const labels = ['Draft','Submitted','Approved','Rejected'];
  const values = [c['draft'], c['submitted'], c['approved'], c['rejected']];

    // Pie/Doughnut
    this.pieChart?.destroy();
    this.pieChart = new Chart(this.pieCanvas.nativeElement.getContext('2d')!, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: ['#90a4ae','#2962ff','#2e7d32','#c62828'] }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    } as ChartConfiguration);

    // Bar
    this.barChart?.destroy();
    this.barChart = new Chart(this.barCanvas.nativeElement.getContext('2d')!, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Count', data: values, backgroundColor: '#2962ff' }] },
      options: { responsive: true, maintainAspectRatio: false }
    } as ChartConfiguration);
  }
}
