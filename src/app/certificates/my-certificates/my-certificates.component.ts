import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CertificateService, CertificateResponse } from '../../core/services/certificate.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-my-certificates',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="certificates-page">
      <div class="page-header">
        <h1>Mes certificats</h1>
        <p class="subtitle">Téléchargez vos certificats de participation</p>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement de vos certificats...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <div class="certificates-grid">
          @for (cert of certificates; track cert.id) {
            <div class="certificate-card">
              <div class="cert-header">
                <div class="cert-icon">
                  <i class="fas fa-certificate"></i>
                </div>
                <div class="cert-info">
                  <h3>{{ cert.eventTitle }}</h3>
                  <span class="cert-type">{{ getTypeLabel(cert.type) }}</span>
                </div>
              </div>

              <div class="cert-details">
                <div class="detail-item">
                  <i class="fas fa-calendar"></i>
                  <span>{{ formatDate(cert.eventDate) }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-user"></i>
                  <span>{{ cert.studentName }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-key"></i>
                  <span class="verification-code">Code: {{ cert.verificationCode }}</span>
                </div>
              </div>

              <div class="cert-actions">
                <button class="btn-download" (click)="downloadPdf(cert.id)" [disabled]="downloading === cert.id">
                  @if (downloading === cert.id) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Téléchargement...</span>
                  } @else {
                    <i class="fas fa-download"></i>
                    <span>Télécharger PDF</span>
                  }
                </button>
              </div>
            </div>
          }

          @if (certificates.length === 0) {
            <div class="empty-state">
              <i class="fas fa-certificate"></i>
              <p>Vous n'avez aucun certificat</p>
              <p class="empty-subtitle">Les certificats sont générés automatiquement après votre participation aux événements</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .certificates-page {
      max-width: 1200px;
    }

    .page-header {
      margin-bottom: 2.5rem;
      
      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.5rem;
      }
      
      .subtitle {
        color: var(--text-light);
        font-size: 1.1rem;
      }
    }

    .loading,
    .empty-state,
    .error-message {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);
      
      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--accent);
      }
    }
    
    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border-radius: var(--border-radius-lg);
      color: var(--danger);
      
      i {
        color: var(--danger);
      }
    }

    .certificates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
    }

    .certificate-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      transition: var(--transition);
      border-top: 4px solid var(--accent);
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px var(--shadow-hover);
      }
    }

    .cert-header {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
      align-items: flex-start;
    }

    .cert-icon {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      i {
        font-size: 2rem;
        color: var(--white);
      }
    }

    .cert-info {
      flex: 1;
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.5rem;
      }
    }

    .cert-type {
      padding: 0.25rem 0.75rem;
      background: rgba(135, 206, 235, 0.1);
      color: var(--accent);
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
    }

    .cert-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-light);
      font-size: 0.9rem;
      
      i {
        color: var(--accent);
        width: 20px;
      }

      .verification-code {
        font-family: 'Courier New', monospace;
        font-weight: 600;
        color: var(--text);
      }
    }

    .cert-actions {
      display: flex;
      gap: 0.75rem;
    }

    .btn-download {
      flex: 1;
      padding: 0.875rem 1rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border: none;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: var(--transition);
      cursor: pointer;
      font-family: inherit;
      
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }
      
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .empty-state {
      grid-column: 1 / -1;
      
      .empty-subtitle {
        color: var(--text-light);
        font-size: 0.9rem;
        margin-top: 0.5rem;
      }
    }

    @media (max-width: 768px) {
      .certificates-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MyCertificatesComponent implements OnInit {
  private readonly certificateService = inject(CertificateService);
  readonly auth = inject(AuthService);

  certificates: CertificateResponse[] = [];
  loading = true;
  error = '';
  downloading: number | null = null;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour voir vos certificats';
      this.loading = false;
      return;
    }
    this.loadCertificates();
  }

  loadCertificates(): void {
    this.loading = true;
    this.error = '';
    
    this.certificateService.getMy().subscribe({
      next: (data) => {
        this.certificates = data || [];
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading certificates:', e);
        this.certificates = [];
        this.loading = false;
        if (e.status === 0) {
          this.error = 'Impossible de charger les certificats. Vérifiez que le backend est démarré.';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour voir vos certificats';
        } else if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint /api/certificates/my n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = `Erreur lors du chargement (code: ${e.status || 'UNKNOWN'})`;
        }
      }
    });
  }

  downloadPdf(certificateId: number): void {
    this.downloading = certificateId;
    this.certificateService.downloadPdf(certificateId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `certificate-${certificateId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.downloading = null;
      },
      error: (e) => {
        console.error('Error downloading certificate PDF:', e);
        alert('Erreur lors du téléchargement du PDF');
        this.downloading = null;
      }
    });
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'PARTICIPATION': 'Participation',
      'ACHIEVEMENT': 'Réalisation',
      'VOLUNTEER': 'Bénévolat'
    };
    return labels[type] || type;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
}
