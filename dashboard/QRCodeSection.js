/**
 * QRCodeSection Component
 * Handles QR code generation and display
 */
class QRCodeSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.qrCode = null;
    this.expiresAt = null;
    this.countdownInterval = null;
  }

  render() {
    const html = `
      <div class="qr-section">
        <div class="qr-header">
          <h3>QR Code Attendance</h3>
          <button class="action-btn" id="generateQRBtn">Generate QR Code</button>
        </div>
        <div class="qr-content" id="qrContent">
          <p>Click "Generate QR Code" to create a new QR code for attendance marking</p>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  attachEventListeners() {
    const generateBtn = document.getElementById('generateQRBtn');
    if (generateBtn) {
      generateBtn.addEventListener('click', () => this.handleGenerateQR());
    }
  }

  async handleGenerateQR() {
    const btn = document.getElementById('generateQRBtn');
    btn.disabled = true;
    btn.textContent = 'Generating...';

    try {
      const result = await this.dashboard.generateQRCode(1, new Date().toISOString().split('T')[0]);

      if (result.success) {
        this.qrCode = result.data;
        this.expiresAt = new Date(Date.now() + (result.data.validityMinutes || 60) * 60000);
        this.renderQRCode();
        this.startCountdown();
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Generate QR Code';
    }
  }

  renderQRCode() {
    const content = document.getElementById('qrContent');
    const timeLeft = this.getTimeLeft();

    content.innerHTML = `
      <div class="qr-display">
        <div class="qr-image">
          <img src="data:image/svg+xml;base64,${this.qrCode.imageData}" alt="QR Code">
        </div>
        <div class="qr-info">
          <p class="qr-validity">Valid for: <span id="countdown">${timeLeft}</span></p>
          <p class="qr-subject">Subject: ${this.qrCode.subject || 'N/A'}</p>
          <p class="qr-date">Date: ${this.qrCode.date || 'N/A'}</p>
          <button class="action-btn secondary" id="regenerateBtn">Regenerate</button>
        </div>
      </div>
    `;

    const regenerateBtn = document.getElementById('regenerateBtn');
    if (regenerateBtn) {
      regenerateBtn.addEventListener('click', () => this.handleGenerateQR());
    }
  }

  startCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }

    this.countdownInterval = setInterval(() => {
      const timeLeft = this.getTimeLeft();
      const countdown = document.getElementById('countdown');

      if (countdown) {
        countdown.textContent = timeLeft;
      }

      if (this.isExpired()) {
        clearInterval(this.countdownInterval);
        this.showExpired();
      }
    }, 1000);
  }

  getTimeLeft() {
    if (!this.expiresAt) return '0:00';

    const now = new Date();
    const diff = this.expiresAt - now;

    if (diff <= 0) return '0:00';

    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  isExpired() {
    return !this.expiresAt || new Date() >= this.expiresAt;
  }

  showExpired() {
    const content = document.getElementById('qrContent');
    content.innerHTML = `
      <div class="qr-expired">
        <p class="expired-icon">⏰</p>
        <p class="expired-text">QR Code has expired</p>
        <button class="action-btn" id="regenerateExpiredBtn">Generate New QR Code</button>
      </div>
    `;

    const regenerateBtn = document.getElementById('regenerateExpiredBtn');
    if (regenerateBtn) {
      regenerateBtn.addEventListener('click', () => this.handleGenerateQR());
    }
  }

  destroy() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = QRCodeSection;
}
