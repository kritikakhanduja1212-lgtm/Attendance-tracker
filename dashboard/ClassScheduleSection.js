/**
 * ClassScheduleSection Component
 * Displays class schedule with day/week view
 */
class ClassScheduleSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.schedule = null;
    this.viewMode = 'week';
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadClassSchedule();
      if (result.success) {
        this.schedule = this.dashboard.formatSchedule(result.data);
        this.renderSchedule();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderSchedule() {
    const html = `
      <div class="schedule-section">
        <div class="schedule-header">
          <h3>Class Schedule</h3>
          <div class="view-toggle">
            <button class="view-btn active" data-view="week">Week View</button>
            <button class="view-btn" data-view="day">Day View</button>
          </div>
        </div>
        <div class="schedule-content">
          ${this.renderWeekView()}
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderWeekView() {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days
      .map(day => {
        const classes = this.schedule[day] || [];
        return `
      <div class="day-column">
        <h4 class="day-name">${day}</h4>
        ${classes.length === 0 ? '<p class="no-classes">No classes</p>' : ''}
        ${classes.map(cls => this.renderClassCard(cls)).join('')}
      </div>
    `;
      })
      .join('');
  }

  renderClassCard(cls) {
    const badge = cls.isInProgress ? '<span class="in-progress-badge">In Progress</span>' : '';
    const todayClass = cls.isToday ? 'today' : '';
    return `
      <div class="class-card ${todayClass}">
        ${badge}
        <p class="class-subject">${cls.subject}</p>
        <p class="class-teacher">👨‍🏫 ${cls.teacher}</p>
        <p class="class-room">📍 ${cls.room}</p>
        <p class="class-time">⏰ ${cls.time}</p>
      </div>
    `;
  }

  attachEventListeners() {
    const viewBtns = this.container.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
      btn.addEventListener('click', e => {
        viewBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.viewMode = e.target.dataset.view;
        this.updateView();
      });
    });
  }

  updateView() {
    const content = this.container.querySelector('.schedule-content');
    if (this.viewMode === 'week') {
      content.innerHTML = this.renderWeekView();
    } else {
      content.innerHTML = this.renderDayView();
    }
  }

  renderDayView() {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const classes = this.schedule[today] || [];
    return `
      <div class="day-view">
        <h4>${today}</h4>
        ${classes.length === 0 ? '<p>No classes today</p>' : ''}
        ${classes.map(cls => this.renderClassCard(cls)).join('')}
      </div>
    `;
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ClassScheduleSection;
}
