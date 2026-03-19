// ============================================
// DATA MODELS
// ============================================

// Student Model
class Student {
    constructor(name, studentId, email) {
        this.id = this.generateUniqueId();
        this.name = name;
        this.studentId = studentId;
        this.email = email || '';
        this.status = 'unmarked'; // 'unmarked' | 'present' | 'absent' | 'late'
        this.history = [];
    }

    generateUniqueId() {
        return `student_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    addHistoryEntry(status) {
        this.history.push({
            date: new Date().toISOString(),
            status: status
        });
    }

    getAttendancePercentage() {
        if (this.history.length === 0) return 0;
        const presentCount = this.history.filter(h => h.status === 'present').length;
        return Math.round((presentCount / this.history.length) * 100);
    }
}

// Session Model
class Session {
    constructor() {
        this.id = this.generateSessionId();
        this.date = new Date().toISOString();
        this.startTime = new Date().toISOString();
        this.endTime = null;
        this.students = [];
    }

    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    end() {
        this.endTime = new Date().toISOString();
    }
}

// ============================================
// APPLICATION STATE
// ============================================

const appState = {
    students: [],
    currentSession: null,
    sessionHistory: [],
    lectures: [],
    schedules: [],
    attendanceRecords: [],
    settings: {
        theme: 'default',
        autoSave: true
    }
};

console.log('Attendance Tracker Panel - Initialized');


// ============================================
// STATE MANAGEMENT FUNCTIONS
// ============================================

// State update notification system
const stateListeners = [];

function notifyStateChange() {
    markDashboardForUpdate();
    stateListeners.forEach(listener => listener());
    if (appState.settings.autoSave) {
        saveToStorage('appState', appState);
    }
}

function addStateListener(listener) {
    stateListeners.push(listener);
}

// Add student to roster
function addStudentToState(student) {
    appState.students.push(student);
    notifyStateChange();
}

// Remove student from roster
function removeStudentFromState(studentId) {
    appState.students = appState.students.filter(s => s.id !== studentId);
    notifyStateChange();
}

// Update student in roster
function updateStudentInState(studentId, updates) {
    const student = appState.students.find(s => s.id === studentId);
    if (student) {
        Object.assign(student, updates);
        notifyStateChange();
    }
}

// Start new session
function startNewSessionInState() {
    // Save current session to history if exists
    if (appState.currentSession) {
        appState.currentSession.end();
        appState.sessionHistory.push(appState.currentSession);
    }
    
    // Create new session
    appState.currentSession = new Session();
    
    // Reset all student statuses
    appState.students.forEach(student => {
        student.status = 'unmarked';
    });
    
    notifyStateChange();
}

// End current session
function endCurrentSession() {
    if (appState.currentSession) {
        appState.currentSession.end();
        appState.currentSession.students = JSON.parse(JSON.stringify(appState.students));
        appState.sessionHistory.push(appState.currentSession);
        notifyStateChange();
    }
}


// ============================================
// STUDENT MANAGEMENT FUNCTIONS
// ============================================

// Validate student name (non-empty, not just whitespace)
function validateStudentName(name) {
    if (!name || name.trim().length === 0) {
        return { valid: false, error: 'Name cannot be empty' };
    }
    return { valid: true };
}

// Validate student ID (unique)
function validateStudentId(studentId) {
    if (!studentId || studentId.trim().length === 0) {
        return { valid: false, error: 'Student ID cannot be empty' };
    }
    
    const exists = appState.students.some(s => s.studentId === studentId);
    if (exists) {
        return { valid: false, error: 'Student ID already exists' };
    }
    
    return { valid: true };
}

// Add student with validation
function addStudent(name, studentId, email) {
    // Validate name
    const nameValidation = validateStudentName(name);
    if (!nameValidation.valid) {
        return { success: false, error: nameValidation.error };
    }
    
    // Validate student ID
    const idValidation = validateStudentId(studentId);
    if (!idValidation.valid) {
        return { success: false, error: idValidation.error };
    }
    
    // Create and add student
    const student = new Student(name.trim(), studentId.trim(), email.trim());
    addStudentToState(student);
    
    return { success: true, student };
}

// Remove student
function removeStudent(studentId) {
    removeStudentFromState(studentId);
    return { success: true };
}


// ============================================
// ATTENDANCE MARKING FUNCTIONS
// ============================================

// Status cycle order
const STATUS_CYCLE = ['unmarked', 'present', 'absent', 'late'];

// Toggle student status
function toggleStatus(studentId) {
    const student = appState.students.find(s => s.id === studentId);
    if (!student) return { success: false, error: 'Student not found' };
    
    const currentIndex = STATUS_CYCLE.indexOf(student.status);
    const nextIndex = (currentIndex + 1) % STATUS_CYCLE.length;
    const newStatus = STATUS_CYCLE[nextIndex];
    
    student.status = newStatus;
    notifyStateChange();
    
    return { success: true, newStatus };
}

// Mark attendance for a student
function markAttendance(studentId, status) {
    const student = appState.students.find(s => s.id === studentId);
    if (!student) return { success: false, error: 'Student not found' };
    
    if (!STATUS_CYCLE.includes(status)) {
        return { success: false, error: 'Invalid status' };
    }
    
    student.status = status;
    student.addHistoryEntry(status);
    notifyStateChange();
    
    return { success: true };
}


// ============================================
// STATISTICS CALCULATION
// ============================================

function calculateStatistics() {
    const total = appState.students.length;
    const present = appState.students.filter(s => s.status === 'present').length;
    const absent = appState.students.filter(s => s.status === 'absent').length;
    const late = appState.students.filter(s => s.status === 'late').length;
    
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    
    return {
        total,
        present,
        absent,
        late,
        percentage
    };
}


// ============================================
// LOCALSTORAGE PERSISTENCE
// ============================================

let storageAvailable = true;

// Check if localStorage is available
function checkStorageAvailability() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

// Save data to localStorage
function saveToStorage(key, data) {
    if (!storageAvailable) return false;
    
    try {
        const serialized = JSON.stringify(data);
        localStorage.setItem(key, serialized);
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

// Load data from localStorage
function loadFromStorage(key) {
    if (!storageAvailable) return null;
    
    try {
        const serialized = localStorage.getItem(key);
        if (serialized === null) return null;
        return JSON.parse(serialized);
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

// Clear storage
function clearStorage() {
    if (!storageAvailable) return false;
    
    try {
        localStorage.removeItem('appState');
        return true;
    } catch (error) {
        console.error('Error clearing localStorage:', error);
        return false;
    }
}


// Restore data from localStorage
function restoreFromStorage() {
    const savedState = loadFromStorage('appState');
    if (savedState) {
        // Restore students
        if (savedState.students) {
            appState.students = savedState.students.map(s => {
                const student = new Student(s.name, s.studentId, s.email);
                student.id = s.id;
                student.status = s.status;
                student.history = s.history || [];
                return student;
            });
        }
        
        // Restore current session
        if (savedState.currentSession) {
            appState.currentSession = savedState.currentSession;
        }
        
        // Restore session history
        if (savedState.sessionHistory) {
            appState.sessionHistory = savedState.sessionHistory;
        }
        
        // Restore lectures
        if (savedState.lectures) {
            appState.lectures = savedState.lectures;
        }
        
        // Restore schedules
        if (savedState.schedules) {
            appState.schedules = savedState.schedules;
        }
        
        // Restore attendance records
        if (savedState.attendanceRecords) {
            appState.attendanceRecords = savedState.attendanceRecords;
        }
    }
}


// ============================================
// SESSION MANAGEMENT
// ============================================

// Start new session
function startNewSession() {
    startNewSessionInState();
    showNotification('✓', 'New session started!');
    return { success: true };
}

// Export session data
function exportSessionData() {
    const stats = calculateStatistics();
    const exportData = {
        exportDate: new Date().toISOString(),
        currentSession: appState.currentSession,
        students: appState.students,
        statistics: stats,
        sessionHistory: appState.sessionHistory
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('✓', 'Data exported successfully!');
    return { success: true };
}


// ============================================
// UI RENDERING FUNCTIONS
// ============================================

// Update date and time display
function updateDateTime() {
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        dateElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Render header
function renderHeader() {
    updateDateTime();
    const sessionStatus = document.getElementById('sessionStatus');
    if (sessionStatus) {
        sessionStatus.textContent = appState.currentSession ? 'Active Session' : 'No Active Session';
    }
}

// Render statistics
function renderStatistics() {
    const stats = calculateStatistics();
    
    // Animate number changes
    animateValue('totalStudents', stats.total);
    animateValue('presentCount', stats.present);
    animateValue('absentCount', stats.absent);
    animateValue('lateCount', stats.late);
    
    const percentageElement = document.getElementById('attendancePercentage');
    if (percentageElement) {
        percentageElement.textContent = `${stats.percentage}%`;
    }
}

// Animate number count-up
function animateValue(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const currentValue = parseInt(element.textContent) || 0;
    const duration = 500;
    const steps = 20;
    const stepValue = (targetValue - currentValue) / steps;
    const stepDuration = duration / steps;
    
    let currentStep = 0;
    const timer = setInterval(() => {
        currentStep++;
        const newValue = Math.round(currentValue + (stepValue * currentStep));
        element.textContent = newValue;
        
        if (currentStep >= steps) {
            element.textContent = targetValue;
            clearInterval(timer);
        }
    }, stepDuration);
}

// Get initials from name
function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

// Get status color
function getStatusColor(status) {
    const colors = {
        'unmarked': '#9ca3af',
        'present': '#10b981',
        'absent': '#ef4444',
        'late': '#f59e0b'
    };
    return colors[status] || colors.unmarked;
}

// Get status icon
function getStatusIcon(status) {
    const icons = {
        'unmarked': '○',
        'present': '✓',
        'absent': '✗',
        'late': '⏰'
    };
    return icons[status] || icons.unmarked;
}

// Render student list
function renderStudentList() {
    const studentList = document.getElementById('studentList');
    const emptyState = document.getElementById('emptyState');
    
    if (!studentList) return;
    
    if (appState.students.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        // Clear any existing student cards
        const existingCards = studentList.querySelectorAll('.student-card');
        existingCards.forEach(card => card.remove());
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    // Clear existing cards
    const existingCards = studentList.querySelectorAll('.student-card');
    existingCards.forEach(card => card.remove());
    
    // Render each student
    appState.students.forEach((student, index) => {
        const card = createStudentCard(student, index);
        studentList.appendChild(card);
    });
}

// Create student card element
function createStudentCard(student, index) {
    const card = document.createElement('div');
    card.className = 'student-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    const statusColor = getStatusColor(student.status);
    const statusIcon = getStatusIcon(student.status);
    const initials = getInitials(student.name);
    
    card.innerHTML = `
        <div class="student-avatar" style="background: linear-gradient(135deg, ${statusColor}aa, ${statusColor}dd);">
            ${initials}
        </div>
        <div class="student-info">
            <h3 class="student-name">${student.name}</h3>
            <p class="student-id">ID: ${student.studentId}</p>
        </div>
        <div class="status-indicator status-${student.status}">
            <span class="status-icon">${statusIcon}</span>
            <span class="status-text">${student.status}</span>
        </div>
        <button class="remove-btn" data-student-id="${student.id}" title="Remove student">
            ✕
        </button>
    `;
    
    // Add click handler for status toggle
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.remove-btn')) {
            toggleStatus(student.id);
            renderUI();
        }
    });
    
    // Add remove button handler
    const removeBtn = card.querySelector('.remove-btn');
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`Remove ${student.name} from the roster?`)) {
            removeStudent(student.id);
            renderUI();
            showNotification('✓', `${student.name} removed`);
        }
    });
    
    return card;
}

// Render controls
function renderControls() {
    // Controls are static HTML, just need to attach event listeners
    // This is done in initializeApp
}

// Render entire UI
function renderUI() {
    renderHeader();
    renderStatistics();
    renderStudentList();
    renderControls();
}

// Show notification toast
function showNotification(icon, message) {
    const toast = document.getElementById('notificationToast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastIcon && toastMessage) {
        toastIcon.textContent = icon;
        toastMessage.textContent = message;
        toast.classList.add('active');
        
        setTimeout(() => {
            toast.classList.remove('active');
        }, 3000);
    }
}


// ============================================
// MODAL MANAGEMENT
// ============================================

function openAddStudentModal() {
    const modal = document.getElementById('modalOverlay');
    const form = document.getElementById('studentForm');
    const nameInput = document.getElementById('studentName');
    const idInput = document.getElementById('studentId');
    const nameError = document.getElementById('nameError');
    const idError = document.getElementById('idError');
    
    if (modal) {
        modal.classList.add('active');
        if (nameInput) nameInput.focus();
        
        // Clear form
        if (form) form.reset();
        if (nameError) nameError.textContent = '';
        if (idError) idError.textContent = '';
    }
}

function closeAddStudentModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.classList.remove('active');
    }
}

function handleAddStudentSubmit(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('studentName');
    const idInput = document.getElementById('studentId');
    const emailInput = document.getElementById('studentEmail');
    const nameError = document.getElementById('nameError');
    const idError = document.getElementById('idError');
    const emailError = document.getElementById('emailError');
    
    const name = nameInput.value;
    const studentId = idInput.value;
    const email = emailInput.value;
    
    // Clear previous errors
    nameError.textContent = '';
    idError.textContent = '';
    emailError.textContent = '';
    
    // Add student
    const result = addStudent(name, studentId, email);
    
    if (result.success) {
        closeAddStudentModal();
        renderUI();
        showNotification('✓', `${name} added successfully!`);
    } else {
        // Show error
        if (result.error.includes('Name')) {
            nameError.textContent = result.error;
            nameInput.classList.add('error');
        } else if (result.error.includes('ID')) {
            idError.textContent = result.error;
            idInput.classList.add('error');
        }
    }
}

// Lecture Modal
function openAddLectureModal() {
    const modal = document.getElementById('lectureModalOverlay');
    const form = document.getElementById('lectureForm');
    
    if (modal) {
        modal.classList.add('active');
        if (form) form.reset();
    }
}

function closeAddLectureModal() {
    const modal = document.getElementById('lectureModalOverlay');
    if (modal) {
        modal.classList.remove('active');
    }
}

function handleAddLectureSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('lectureName').value;
    const code = document.getElementById('lectureCode').value;
    const instructor = document.getElementById('lectureInstructor').value;
    
    const result = addLecture(name, code, instructor);
    
    if (result.success) {
        closeAddLectureModal();
        renderLectures();
        showNotification('✓', `${name} added successfully!`);
    } else {
        showNotification('✗', result.error);
    }
}

// Schedule Modal
function openAddScheduleModal() {
    if (appState.lectures.length === 0) {
        showNotification('⚠️', 'Please add lectures first');
        return;
    }
    
    const modal = document.getElementById('scheduleModalOverlay');
    const form = document.getElementById('scheduleForm');
    
    // Set default date to today
    const dateInput = document.getElementById('scheduleDate');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
    
    // Update dropdown options
    updateScheduleLectureOptions();
    initializeScheduleLectureDropdown();
    
    if (modal) {
        modal.classList.add('active');
        if (form) form.reset();
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
        
        // Reset selected lecture
        selectedScheduleLectureId = null;
        const selectedText = document.getElementById('selectedScheduleLectureText');
        if (selectedText) {
            selectedText.textContent = 'Choose a lecture';
        }
    }
}

function closeAddScheduleModal() {
    const modal = document.getElementById('scheduleModalOverlay');
    if (modal) {
        modal.classList.remove('active');
    }
}

function handleAddScheduleSubmit(e) {
    e.preventDefault();
    
    const lectureId = selectedScheduleLectureId;
    const date = document.getElementById('scheduleDate').value;
    const time = document.getElementById('scheduleTime').value;
    const duration = document.getElementById('scheduleDuration').value;
    
    if (!lectureId) {
        showNotification('⚠️', 'Please select a lecture');
        return;
    }
    
    const result = addSchedule(lectureId, date, time, parseInt(duration));
    
    if (result.success) {
        closeAddScheduleModal();
        renderSchedule();
        showNotification('✓', 'Class scheduled successfully!');
    } else {
        showNotification('✗', result.error);
    }
}

// ============================================
// EVENT HANDLERS
// ============================================

function initializeEventHandlers() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // Add Student button
    const addStudentBtn = document.getElementById('addStudentBtn');
    if (addStudentBtn) {
        addStudentBtn.addEventListener('click', openAddStudentModal);
    }
    
    // Start Attendance button
    const startAttendanceBtn = document.getElementById('startAttendanceBtn');
    if (startAttendanceBtn) {
        startAttendanceBtn.addEventListener('click', () => {
            const subjectId = getSelectedSubjectId();
            if (!subjectId) {
                showNotification('⚠️', 'Please select a subject');
                return;
            }
            renderAttendanceGrid();
            showNotification('✓', 'Attendance session started');
        });
    }
    
    // Mark All Present
    const markAllPresentBtn = document.getElementById('markAllPresentBtn');
    if (markAllPresentBtn) {
        markAllPresentBtn.addEventListener('click', () => {
            appState.students.forEach(s => s.status = 'present');
            renderAttendanceGrid();
            showNotification('✓', 'All marked present');
        });
    }
    
    // Mark All Absent
    const markAllAbsentBtn = document.getElementById('markAllAbsentBtn');
    if (markAllAbsentBtn) {
        markAllAbsentBtn.addEventListener('click', () => {
            appState.students.forEach(s => s.status = 'absent');
            renderAttendanceGrid();
            showNotification('✓', 'All marked absent');
        });
    }
    
    // Save Attendance
    const saveAttendanceBtn = document.getElementById('saveAttendanceBtn');
    if (saveAttendanceBtn) {
        saveAttendanceBtn.addEventListener('click', () => {
            const subjectId = getSelectedSubjectId();
            if (!subjectId) {
                showNotification('⚠️', 'Please select a subject');
                return;
            }
            saveAttendanceRecord(subjectId);
            showNotification('✓', 'Attendance saved successfully!');
            switchTab('dashboard');
        });
    }
    
    // Add Lecture button
    const addLectureBtn = document.getElementById('addLectureBtn');
    if (addLectureBtn) {
        addLectureBtn.addEventListener('click', openAddLectureModal);
    }
    
    // Add Schedule button
    const addScheduleBtn = document.getElementById('addScheduleBtn');
    if (addScheduleBtn) {
        addScheduleBtn.addEventListener('click', openAddScheduleModal);
    }
    
    // Export Students CSV
    const exportStudentsBtn = document.getElementById('exportStudentsBtn');
    if (exportStudentsBtn) {
        exportStudentsBtn.addEventListener('click', exportStudentsCSV);
    }
    
    // Clear All Data
    const clearAllDataBtn = document.getElementById('clearAllDataBtn');
    if (clearAllDataBtn) {
        clearAllDataBtn.addEventListener('click', () => {
            if (confirm('Clear all data? This action cannot be undone.')) {
                appState.students = [];
                appState.currentSession = null;
                appState.sessionHistory = [];
                appState.lectures = [];
                appState.schedules = [];
                appState.attendanceRecords = [];
                clearStorage();
                renderUI();
                showNotification('✓', 'All data cleared');
            }
        });
    }
    
    // Modal cancel buttons
    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeAddStudentModal);
    }
    
    const cancelLectureBtn = document.getElementById('cancelLectureBtn');
    if (cancelLectureBtn) {
        cancelLectureBtn.addEventListener('click', closeAddLectureModal);
    }
    
    const cancelScheduleBtn = document.getElementById('cancelScheduleBtn');
    if (cancelScheduleBtn) {
        cancelScheduleBtn.addEventListener('click', closeAddScheduleModal);
    }
    
    // Modal form submits
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', handleAddStudentSubmit);
    }
    
    const lectureForm = document.getElementById('lectureForm');
    if (lectureForm) {
        lectureForm.addEventListener('submit', handleAddLectureSubmit);
    }
    
    const scheduleForm = document.getElementById('scheduleForm');
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', handleAddScheduleSubmit);
    }
    
    // Close modals on overlay click
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeAddStudentModal();
            }
        });
    }
    
    const lectureModalOverlay = document.getElementById('lectureModalOverlay');
    if (lectureModalOverlay) {
        lectureModalOverlay.addEventListener('click', (e) => {
            if (e.target === lectureModalOverlay) {
                closeAddLectureModal();
            }
        });
    }
    
    const scheduleModalOverlay = document.getElementById('scheduleModalOverlay');
    if (scheduleModalOverlay) {
        scheduleModalOverlay.addEventListener('click', (e) => {
            if (e.target === scheduleModalOverlay) {
                closeAddScheduleModal();
            }
        });
    }
    
    // History filters
    const historyDateFilter = document.getElementById('historyDateFilter');
    if (historyDateFilter) {
        historyDateFilter.addEventListener('change', renderHistory);
    }
    
    const clearHistoryFilters = document.getElementById('clearHistoryFilters');
    if (clearHistoryFilters) {
        clearHistoryFilters.addEventListener('click', () => {
            selectedHistoryLectureId = null;
            const historyDateFilter = document.getElementById('historyDateFilter');
            if (historyDateFilter) historyDateFilter.value = '';
            const selectedText = document.getElementById('selectedHistoryLectureText');
            if (selectedText) selectedText.textContent = 'All Subjects';
            renderHistory();
            showNotification('✓', 'Filters cleared');
        });
    }
    
    // Set today's date for attendance
    const attendanceDate = document.getElementById('attendanceDate');
    if (attendanceDate) {
        attendanceDate.value = new Date().toISOString().split('T')[0];
    }
}

function exportStudentsCSV() {
    if (appState.students.length === 0) {
        showNotification('⚠️', 'No students to export');
        return;
    }
    
    const csv = [
        ['Roll No', 'Name', 'Email', 'Attendance %'].join(','),
        ...appState.students.map(s => [
            s.studentId,
            s.name,
            s.email || '',
            s.getAttendancePercentage()
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('✓', 'Students exported successfully!');
}

// ============================================
// APP INITIALIZATION
// ============================================

function initializeApp() {
    // Check storage availability
    storageAvailable = checkStorageAvailability();
    
    if (!storageAvailable) {
        showNotification('⚠️', 'LocalStorage unavailable. Running in memory-only mode.');
    }
    
    // Restore data from storage
    restoreFromStorage();
    
    // Initialize current session if none exists
    if (!appState.currentSession) {
        appState.currentSession = new Session();
    }
    
    // Initialize all custom dropdowns
    initializeAllCustomDropdowns();
    
    // Set up state listeners
    addStateListener(renderUI);
    
    // Initialize event handlers
    initializeEventHandlers();
    
    // Initial render
    renderUI();
    
    // Render dashboard on initial load (since it's the default tab)
    setTimeout(() => {
        renderDashboard();
    }, 100);
    
    // Update date/time every minute
    setInterval(updateDateTime, 60000);
    
    console.log('Attendance Tracker initialized successfully!');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}


// ============================================
// LECTURE MANAGEMENT
// ============================================

class Lecture {
    constructor(name, code, instructor) {
        this.id = `lecture_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.name = name;
        this.code = code;
        this.instructor = instructor;
        this.totalClasses = 0;
        this.createdAt = new Date().toISOString();
    }
}

function addLecture(name, code, instructor) {
    if (!name || !code || !instructor) {
        return { success: false, error: 'All fields are required' };
    }
    
    const lecture = new Lecture(name, code, instructor);
    appState.lectures.push(lecture);
    notifyStateChange();
    
    return { success: true, lecture };
}

function removeLecture(lectureId) {
    appState.lectures = appState.lectures.filter(l => l.id !== lectureId);
    notifyStateChange();
    return { success: true };
}

// ============================================
// SCHEDULE MANAGEMENT
// ============================================

class Schedule {
    constructor(lectureId, date, time, duration) {
        this.id = `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.lectureId = lectureId;
        this.date = date;
        this.time = time;
        this.duration = duration;
        this.createdAt = new Date().toISOString();
    }
}

function addSchedule(lectureId, date, time, duration) {
    if (!lectureId || !date || !time || !duration) {
        return { success: false, error: 'All fields are required' };
    }
    
    const schedule = new Schedule(lectureId, date, time, duration);
    appState.schedules.push(schedule);
    notifyStateChange();
    
    return { success: true, schedule };
}

function removeSchedule(scheduleId) {
    appState.schedules = appState.schedules.filter(s => s.id !== scheduleId);
    notifyStateChange();
    return { success: true };
}

// ============================================
// ATTENDANCE RECORDS
// ============================================

function saveAttendanceRecord(lectureId) {
    const record = {
        id: `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        lectureId: lectureId,
        date: new Date().toISOString(),
        students: JSON.parse(JSON.stringify(appState.students))
    };
    
    appState.attendanceRecords.push(record);
    
    // Update lecture total classes
    const lecture = appState.lectures.find(l => l.id === lectureId);
    if (lecture) {
        lecture.totalClasses++;
    }
    
    notifyStateChange();
    return { success: true, record };
}

function getAttendanceHistory(filters = {}) {
    let records = [...appState.attendanceRecords];
    
    if (filters.date) {
        records = records.filter(r => {
            const recordDate = new Date(r.date).toISOString().split('T')[0];
            return recordDate === filters.date;
        });
    }
    
    if (filters.lectureId) {
        records = records.filter(r => r.lectureId === filters.lectureId);
    }
    
    return records.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// ============================================
// TAB MANAGEMENT
// ============================================

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`)?.classList.add('active');
    
    // Render content for the active tab
    if (tabName === 'lectures') {
        renderLectures();
    } else if (tabName === 'history') {
        renderHistory();
    } else if (tabName === 'schedule') {
        renderSchedule();
    }
}


// ============================================
// RENDER LECTURES
// ============================================

function renderLectures() {
    const lecturesList = document.getElementById('lecturesList');
    if (!lecturesList) return;
    
    if (appState.lectures.length === 0) {
        lecturesList.innerHTML = '<div class="empty-state"><p>No lectures added yet. Click "Add Lecture" to get started!</p></div>';
        return;
    }
    
    lecturesList.innerHTML = '';
    
    appState.lectures.forEach((lecture, index) => {
        const card = document.createElement('div');
        card.className = 'lecture-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        // Calculate attendance stats for this lecture
        const lectureRecords = appState.attendanceRecords.filter(r => r.lectureId === lecture.id);
        const totalClasses = lectureRecords.length;
        const avgAttendance = totalClasses > 0 
            ? Math.round(lectureRecords.reduce((sum, record) => {
                const present = record.students.filter(s => s.status === 'present').length;
                const total = record.students.length;
                return sum + (total > 0 ? (present / total) * 100 : 0);
            }, 0) / totalClasses)
            : 0;
        
        card.innerHTML = `
            <div class="lecture-header">
                <div class="lecture-info">
                    <h3>${lecture.name}</h3>
                    <p class="lecture-code">${lecture.code}</p>
                    <p class="lecture-instructor">👨‍🏫 ${lecture.instructor}</p>
                </div>
                <button class="remove-btn" data-lecture-id="${lecture.id}" title="Remove lecture">✕</button>
            </div>
            <div class="lecture-stats">
                <div class="lecture-stat">
                    <div class="lecture-stat-value">${totalClasses}</div>
                    <div class="lecture-stat-label">Classes</div>
                </div>
                <div class="lecture-stat">
                    <div class="lecture-stat-value">${avgAttendance}%</div>
                    <div class="lecture-stat-label">Avg Attendance</div>
                </div>
            </div>
        `;
        
        // Add remove button handler
        const removeBtn = card.querySelector('.remove-btn');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`Remove ${lecture.name}?`)) {
                removeLecture(lecture.id);
                renderLectures();
                showNotification('✓', `${lecture.name} removed`);
            }
        });
        
        // Add click to mark attendance
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.remove-btn')) {
                if (appState.students.length === 0) {
                    showNotification('⚠️', 'Please add students first');
                    return;
                }
                if (confirm(`Mark attendance for ${lecture.name}?`)) {
                    saveAttendanceRecord(lecture.id);
                    switchTab('attendance');
                    showNotification('✓', 'Attendance session started');
                }
            }
        });
        
        lecturesList.appendChild(card);
    });
}

// ============================================
// RENDER HISTORY
// ============================================

function renderHistory() {
    const historyList = document.getElementById('historyList');
    
    if (!historyList) return;
    
    // Update lecture filter options
    updateHistoryLectureOptions();
    
    const filters = {
        date: document.getElementById('historyDateFilter')?.value || '',
        lectureId: selectedHistoryLectureId || ''
    };
    
    const records = getAttendanceHistory(filters);
    
    if (records.length === 0) {
        historyList.innerHTML = '<div class="empty-state"><p>No attendance history found!</p></div>';
        return;
    }
    
    historyList.innerHTML = '';
    
    records.forEach((record, index) => {
        const lecture = appState.lectures.find(l => l.id === record.lectureId);
        const date = new Date(record.date);
        
        const card = document.createElement('div');
        card.className = 'history-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        const stats = {
            present: record.students.filter(s => s.status === 'present').length,
            absent: record.students.filter(s => s.status === 'absent').length,
            late: record.students.filter(s => s.status === 'late').length
        };
        
        card.innerHTML = `
            <div class="history-header">
                <div>
                    <div class="history-date">${date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}</div>
                    <div class="history-lecture">${lecture ? lecture.name : 'Unknown Lecture'}</div>
                </div>
                <div style="text-align: right;">
                    <div style="color: #10b981; font-weight: 600;">✓ ${stats.present} Present</div>
                    <div style="color: #ef4444; font-weight: 600;">✗ ${stats.absent} Absent</div>
                    <div style="color: #f59e0b; font-weight: 600;">⏰ ${stats.late} Late</div>
                </div>
            </div>
            <div class="history-attendance-grid">
                ${record.students.map(student => `
                    <div class="history-student-item">
                        <span class="history-student-name">${student.name}</span>
                        <span class="history-student-status">${getStatusIcon(student.status)}</span>
                    </div>
                `).join('')}
            </div>
        `;
        
        historyList.appendChild(card);
    });
}

// ============================================
// RENDER SCHEDULE
// ============================================

function renderSchedule() {
    const scheduleCalendar = document.getElementById('scheduleCalendar');
    const scheduleLectureSelect = document.getElementById('scheduleLecture');
    
    if (!scheduleCalendar) return;
    
    // Update lecture options in schedule modal
    if (scheduleLectureSelect) {
        scheduleLectureSelect.innerHTML = '<option value="">Choose a lecture</option>';
        appState.lectures.forEach(lecture => {
            const option = document.createElement('option');
            option.value = lecture.id;
            option.textContent = `${lecture.name} (${lecture.code})`;
            scheduleLectureSelect.appendChild(option);
        });
    }
    
    if (appState.schedules.length === 0) {
        scheduleCalendar.innerHTML = '<div class="empty-state"><p>No classes scheduled. Click "Schedule Class" to add one!</p></div>';
        return;
    }
    
    scheduleCalendar.innerHTML = '';
    
    const today = new Date().toISOString().split('T')[0];
    
    // Sort schedules by date
    const sortedSchedules = [...appState.schedules].sort((a, b) => {
        return new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time);
    });
    
    sortedSchedules.forEach((schedule, index) => {
        const lecture = appState.lectures.find(l => l.id === schedule.lectureId);
        const scheduleDate = schedule.date;
        
        let status = 'upcoming';
        let badgeText = 'Upcoming';
        
        if (scheduleDate === today) {
            status = 'today';
            badgeText = 'Today';
        } else if (scheduleDate < today) {
            status = 'past';
            badgeText = 'Past';
        }
        
        const card = document.createElement('div');
        card.className = `schedule-card ${status}`;
        card.style.animationDelay = `${index * 0.1}s`;
        
        const date = new Date(scheduleDate);
        const timeStr = schedule.time;
        
        card.innerHTML = `
            <div class="schedule-header">
                <div>
                    <div class="schedule-lecture-name">${lecture ? lecture.name : 'Unknown Lecture'}</div>
                    <div class="schedule-time">🕐 ${timeStr} (${schedule.duration} min)</div>
                    <div class="schedule-date">📅 ${date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}</div>
                </div>
                <div>
                    <span class="schedule-badge ${status}">${badgeText}</span>
                    <button class="remove-btn" data-schedule-id="${schedule.id}" title="Remove schedule" style="position: relative; margin-top: 0.5rem;">✕</button>
                </div>
            </div>
        `;
        
        // Add remove button handler
        const removeBtn = card.querySelector('.remove-btn');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Remove this scheduled class?')) {
                removeSchedule(schedule.id);
                renderSchedule();
                showNotification('✓', 'Schedule removed');
            }
        });
        
        scheduleCalendar.appendChild(card);
    });
}


// ============================================
// DASHBOARD RENDERING
// ============================================

let dashboardRendered = false;

function renderDashboard() {
    // Update metrics (always update these as they're lightweight)
    const totalStudentsEl = document.getElementById('dashTotalStudents');
    const totalSubjectsEl = document.getElementById('dashTotalSubjects');
    const totalClassesEl = document.getElementById('dashTotalClasses');
    const avgAttendanceEl = document.getElementById('dashAvgAttendance');
    
    if (totalStudentsEl) totalStudentsEl.textContent = appState.students.length;
    if (totalSubjectsEl) totalSubjectsEl.textContent = appState.lectures.length;
    if (totalClassesEl) totalClassesEl.textContent = appState.attendanceRecords.length;
    
    // Calculate average attendance
    const avgAttendance = appState.attendanceRecords.length > 0
        ? Math.round(appState.attendanceRecords.reduce((sum, record) => {
            const present = record.students.filter(s => s.status === 'present').length;
            const total = record.students.length;
            return sum + (total > 0 ? (present / total) * 100 : 0);
        }, 0) / appState.attendanceRecords.length)
        : 0;
    if (avgAttendanceEl) avgAttendanceEl.textContent = `${avgAttendance}%`;
    
    // Render charts (only once or when data changes)
    if (!dashboardRendered || needsDashboardUpdate) {
        renderAttendanceTrendChart();
        renderSubjectAttendanceChart();
        dashboardRendered = true;
        needsDashboardUpdate = false;
    }
    
    // Render recent activity and alerts (lightweight)
    renderRecentActivity();
    renderLowAttendanceAlerts();
}

let needsDashboardUpdate = true;

// Mark dashboard for update when data changes
function markDashboardForUpdate() {
    needsDashboardUpdate = true;
    dashboardRendered = false;
}

let attendanceTrendChart = null;
let subjectAttendanceChart = null;

function renderAttendanceTrendChart() {
    const ctx = document.getElementById('attendanceTrendChart');
    if (!ctx) return;
    
    // Destroy existing chart to prevent memory leaks
    if (attendanceTrendChart) {
        attendanceTrendChart.destroy();
        attendanceTrendChart = null;
    }
    
    // Get last 7 days of data
    const last7Days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        last7Days.push(date.toISOString().split('T')[0]);
    }
    
    const attendanceData = last7Days.map(date => {
        const records = appState.attendanceRecords.filter(r => {
            const recordDate = new Date(r.date).toISOString().split('T')[0];
            return recordDate === date;
        });
        
        if (records.length === 0) return 0;
        
        const avgForDay = records.reduce((sum, record) => {
            const present = record.students.filter(s => s.status === 'present').length;
            const total = record.students.length;
            return sum + (total > 0 ? (present / total) * 100 : 0);
        }, 0) / records.length;
        
        return Math.round(avgForDay);
    });
    
    // Use requestAnimationFrame for smooth rendering
    requestAnimationFrame(() => {
        attendanceTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
                datasets: [{
                    label: 'Attendance %',
                    data: attendanceData,
                    borderColor: 'rgba(16, 185, 129, 1)',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 750
                },
                plugins: {
                    legend: {
                        labels: { color: 'white' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: 'white' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    x: {
                        ticks: { color: 'white' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    }
                }
            }
        });
    });
}

function renderSubjectAttendanceChart() {
    const ctx = document.getElementById('subjectAttendanceChart');
    if (!ctx) return;
    
    // Destroy existing chart to prevent memory leaks
    if (subjectAttendanceChart) {
        subjectAttendanceChart.destroy();
        subjectAttendanceChart = null;
    }
    
    const subjectData = appState.lectures.map(lecture => {
        const records = appState.attendanceRecords.filter(r => r.lectureId === lecture.id);
        if (records.length === 0) return 0;
        
        const avg = records.reduce((sum, record) => {
            const present = record.students.filter(s => s.status === 'present').length;
            const total = record.students.length;
            return sum + (total > 0 ? (present / total) * 100 : 0);
        }, 0) / records.length;
        
        return Math.round(avg);
    });
    
    // Use requestAnimationFrame for smooth rendering
    requestAnimationFrame(() => {
        subjectAttendanceChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: appState.lectures.map(l => l.code),
                datasets: [{
                    label: 'Attendance %',
                    data: subjectData,
                    backgroundColor: [
                        'rgba(102, 126, 234, 0.8)',
                        'rgba(118, 75, 162, 0.8)',
                        'rgba(240, 147, 251, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 750
                },
                plugins: {
                    legend: {
                        labels: { color: 'white' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: 'white' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    x: {
                        ticks: { color: 'white' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    }
                }
            }
        });
    });
}

function renderRecentActivity() {
    const activityList = document.getElementById('recentActivity');
    if (!activityList) return;
    
    const recentRecords = [...appState.attendanceRecords]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (recentRecords.length === 0) {
        activityList.innerHTML = '<div class="empty-state"><p>No recent activity</p></div>';
        return;
    }
    
    activityList.innerHTML = recentRecords.map(record => {
        const lecture = appState.lectures.find(l => l.id === record.lectureId);
        const date = new Date(record.date);
        const present = record.students.filter(s => s.status === 'present').length;
        const total = record.students.length;
        
        return `
            <div class="activity-item">
                <div style="display: flex; justify-content: space-between;">
                    <div>
                        <strong>${lecture ? lecture.name : 'Unknown'}</strong>
                        <div style="font-size: 0.85rem; opacity: 0.8;">${date.toLocaleDateString()}</div>
                    </div>
                    <div style="text-align: right;">
                        <strong>${present}/${total}</strong>
                        <div style="font-size: 0.85rem;">${Math.round((present/total)*100)}%</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderLowAttendanceAlerts() {
    const alertsList = document.getElementById('lowAttendanceAlerts');
    if (!alertsList) return;
    
    const lowAttendanceStudents = appState.students.filter(student => {
        const percentage = student.getAttendancePercentage();
        return percentage < 75 && student.history.length > 0;
    });
    
    if (lowAttendanceStudents.length === 0) {
        alertsList.innerHTML = '<div class="empty-state"><p>No low attendance alerts</p></div>';
        return;
    }
    
    alertsList.innerHTML = lowAttendanceStudents.map(student => {
        const percentage = student.getAttendancePercentage();
        return `
            <div class="alert-item">
                <div style="display: flex; justify-content: space-between;">
                    <div>
                        <strong>${student.name}</strong>
                        <div style="font-size: 0.85rem; opacity: 0.8;">${student.studentId}</div>
                    </div>
                    <div style="text-align: right;">
                        <strong style="color: #ef4444;">${percentage}%</strong>
                        <div style="font-size: 0.85rem;">Below 75%</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// STUDENTS TABLE RENDERING
// ============================================

function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;
    
    if (appState.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students added yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.students.map(student => {
        const percentage = student.getAttendancePercentage();
        const statusClass = percentage >= 75 ? 'active' : 'low';
        
        return `
            <tr>
                <td>${student.studentId}</td>
                <td>${student.name}</td>
                <td>${student.email || 'N/A'}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="flex: 1; background: rgba(255,255,255,0.2); border-radius: 10px; height: 8px; overflow: hidden;">
                            <div style="width: ${percentage}%; height: 100%; background: ${percentage >= 75 ? '#10b981' : '#ef4444'}; border-radius: 10px;"></div>
                        </div>
                        <span>${percentage}%</span>
                    </div>
                </td>
                <td><span class="status-badge ${statusClass}">${percentage >= 75 ? 'Good' : 'Low'}</span></td>
                <td>
                    <button class="remove-btn" onclick="removeStudent('${student.id}'); renderUI();" title="Remove">✕</button>
                </td>
            </tr>
        `;
    }).join('');
}

// ============================================
// ATTENDANCE MARKING
// ============================================

function renderAttendanceGrid() {
    const grid = document.getElementById('attendanceGrid');
    const quickActions = document.getElementById('quickActions');
    
    if (!grid) return;
    
    if (appState.students.length === 0) {
        grid.innerHTML = '<div class="empty-state"><p>No students available. Add students first.</p></div>';
        if (quickActions) quickActions.style.display = 'none';
        return;
    }
    
    grid.innerHTML = appState.students.map(student => {
        return `
            <div class="attendance-item ${student.status}" onclick="toggleStatus('${student.id}'); renderAttendanceGrid();">
                <div class="attendance-student-info">
                    <div class="attendance-student-name">${student.name}</div>
                    <div class="attendance-student-roll">${student.studentId}</div>
                </div>
                <div class="attendance-status-btn">
                    ${getStatusIcon(student.status)} ${student.status.toUpperCase()}
                </div>
            </div>
        `;
    }).join('');
    
    if (quickActions) quickActions.style.display = 'flex';
}

// ============================================
// UPDATE SWITCH TAB
// ============================================

const originalSwitchTab = switchTab;
switchTab = function(tabName) {
    // Close any open dropdowns first
    closeAllDropdowns();
    
    originalSwitchTab(tabName);
    
    // Only render the specific tab content
    if (tabName === 'dashboard') {
        // Use setTimeout to defer rendering and prevent blocking
        setTimeout(() => renderDashboard(), 0);
    } else if (tabName === 'students') {
        renderStudentsTable();
    } else if (tabName === 'attendance') {
        renderAttendanceGrid();
        updateCustomDropdownOptions();
        initializeCustomDropdown();
    } else if (tabName === 'reports') {
        renderReports();
    } else if (tabName === 'lectures') {
        renderLectures();
    } else if (tabName === 'schedule') {
        renderSchedule();
    } else if (tabName === 'settings') {
        // Settings is static, no need to render
    }
};

function updateAttendanceSubjectSelect() {
    updateCustomDropdownOptions();
}

// ============================================
// REPORTS
// ============================================

function renderReports() {
    // Placeholder for reports
    const reportContent = document.getElementById('reportContent');
    if (reportContent && appState.attendanceRecords.length > 0) {
        const stats = calculateStatistics();
        reportContent.innerHTML = `
            <div style="color: white;">
                <h3>Overall Statistics</h3>
                <p>Total Students: ${appState.students.length}</p>
                <p>Total Subjects: ${appState.lectures.length}</p>
                <p>Total Classes: ${appState.attendanceRecords.length}</p>
                <p>Average Attendance: ${document.getElementById('dashAvgAttendance').textContent}</p>
            </div>
        `;
    }
}

console.log('Advanced features loaded!');


// ============================================
// THEME MANAGEMENT
// ============================================

function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
}


// ============================================
// CUSTOM DROPDOWN FUNCTIONALITY
// ============================================

let selectedSubjectId = null;

function initializeCustomDropdown() {
    const customSelect = document.getElementById('customSubjectSelect');
    const trigger = customSelect?.querySelector('.custom-select-trigger');
    const optionsContainer = document.getElementById('subjectOptions');
    
    if (!customSelect || !trigger || !optionsContainer) return;
    
    // Populate options
    updateCustomDropdownOptions();
    
    // Toggle dropdown
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        customSelect.classList.toggle('open');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!customSelect.contains(e.target)) {
            customSelect.classList.remove('open');
        }
    });
}

function updateCustomDropdownOptions() {
    const optionsContainer = document.getElementById('subjectOptions');
    const selectedText = document.getElementById('selectedSubjectText');
    
    if (!optionsContainer) return;
    
    if (appState.lectures.length === 0) {
        optionsContainer.innerHTML = `
            <div class="custom-option" style="cursor: default; opacity: 0.6;">
                <span class="option-text">No subjects available</span>
            </div>
        `;
        return;
    }
    
    optionsContainer.innerHTML = appState.lectures.map(lecture => `
        <div class="custom-option ${selectedSubjectId === lecture.id ? 'selected' : ''}" data-value="${lecture.id}">
            <span class="option-icon">📚</span>
            <span class="option-text">${lecture.name}</span>
            <span class="option-code">${lecture.code}</span>
        </div>
    `).join('');
    
    // Add click handlers to options
    optionsContainer.querySelectorAll('.custom-option').forEach(option => {
        option.addEventListener('click', (e) => {
            const value = option.getAttribute('data-value');
            if (!value) return;
            
            selectedSubjectId = value;
            const lecture = appState.lectures.find(l => l.id === value);
            
            if (lecture && selectedText) {
                selectedText.textContent = `${lecture.name} (${lecture.code})`;
            }
            
            // Update selected state
            optionsContainer.querySelectorAll('.custom-option').forEach(opt => {
                opt.classList.remove('selected');
            });
            option.classList.add('selected');
            
            // Close dropdown
            document.getElementById('customSubjectSelect')?.classList.remove('open');
            
            // Show notification
            showNotification('✓', `Selected: ${lecture.name}`);
        });
    });
}

function getSelectedSubjectId() {
    return selectedSubjectId;
}


// ============================================
// UNIVERSAL CUSTOM DROPDOWN HANDLER
// ============================================

let selectedHistoryLectureId = null;
let selectedReportType = 'student';
let selectedScheduleLectureId = null;
let selectedTheme = 'dark';

function initializeAllCustomDropdowns() {
    // Initialize all custom dropdowns
    initializeCustomDropdown();
    initializeHistoryLectureDropdown();
    initializeReportTypeDropdown();
    initializeThemeDropdown();
    initializeScheduleLectureDropdown();
}

function initializeHistoryLectureDropdown() {
    const customSelect = document.getElementById('customHistoryLectureSelect');
    const trigger = customSelect?.querySelector('.custom-select-trigger');
    const optionsContainer = document.getElementById('historyLectureOptions');
    
    if (!customSelect || !trigger || !optionsContainer) return;
    
    // Populate options
    updateHistoryLectureOptions();
    
    // Toggle dropdown
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        customSelect.classList.toggle('open');
    });
}

function updateHistoryLectureOptions() {
    const optionsContainer = document.getElementById('historyLectureOptions');
    const selectedText = document.getElementById('selectedHistoryLectureText');
    
    if (!optionsContainer) return;
    
    let optionsHTML = `
        <div class="custom-option ${!selectedHistoryLectureId ? 'selected' : ''}" data-value="">
            <span class="option-icon">📚</span>
            <span class="option-text">All Subjects</span>
        </div>
    `;
    
    optionsHTML += appState.lectures.map(lecture => `
        <div class="custom-option ${selectedHistoryLectureId === lecture.id ? 'selected' : ''}" data-value="${lecture.id}">
            <span class="option-icon">📚</span>
            <span class="option-text">${lecture.name}</span>
            <span class="option-code">${lecture.code}</span>
        </div>
    `).join('');
    
    optionsContainer.innerHTML = optionsHTML;
    
    // Add click handlers
    optionsContainer.querySelectorAll('.custom-option').forEach(option => {
        option.addEventListener('click', () => {
            const value = option.getAttribute('data-value');
            selectedHistoryLectureId = value || null;
            
            if (selectedText) {
                if (!value) {
                    selectedText.textContent = 'All Subjects';
                } else {
                    const lecture = appState.lectures.find(l => l.id === value);
                    selectedText.textContent = lecture ? `${lecture.name} (${lecture.code})` : 'All Subjects';
                }
            }
            
            optionsContainer.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            document.getElementById('customHistoryLectureSelect')?.classList.remove('open');
            
            renderHistory();
        });
    });
}

function initializeReportTypeDropdown() {
    const customSelect = document.getElementById('customReportTypeSelect');
    const trigger = customSelect?.querySelector('.custom-select-trigger');
    const optionsContainer = document.getElementById('reportTypeOptions');
    
    if (!customSelect || !trigger || !optionsContainer) return;
    
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        customSelect.classList.toggle('open');
    });
    
    optionsContainer.querySelectorAll('.custom-option').forEach(option => {
        option.addEventListener('click', () => {
            const value = option.getAttribute('data-value');
            selectedReportType = value;
            
            const selectedText = document.getElementById('selectedReportTypeText');
            if (selectedText) {
                selectedText.textContent = option.querySelector('.option-text').textContent;
            }
            
            optionsContainer.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            customSelect.classList.remove('open');
        });
    });
}

function initializeThemeDropdown() {
    const customSelect = document.getElementById('customThemeSelect');
    const trigger = customSelect?.querySelector('.custom-select-trigger');
    const optionsContainer = document.getElementById('themeOptions');
    
    if (!customSelect || !trigger || !optionsContainer) return;
    
    // Set initial theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    selectedTheme = savedTheme;
    applyTheme(savedTheme);
    
    const selectedText = document.getElementById('selectedThemeText');
    if (selectedText) {
        selectedText.textContent = savedTheme === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
    
    // Update selected option
    optionsContainer.querySelectorAll('.custom-option').forEach(opt => {
        if (opt.getAttribute('data-value') === savedTheme) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });
    
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        customSelect.classList.toggle('open');
    });
    
    optionsContainer.querySelectorAll('.custom-option').forEach(option => {
        option.addEventListener('click', () => {
            const value = option.getAttribute('data-value');
            selectedTheme = value;
            
            applyTheme(value);
            localStorage.setItem('theme', value);
            
            if (selectedText) {
                selectedText.textContent = option.querySelector('.option-text').textContent;
            }
            
            optionsContainer.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            customSelect.classList.remove('open');
            
            showNotification('✓', `${value === 'dark' ? 'Dark' : 'Light'} theme applied`);
        });
    });
}

function initializeScheduleLectureDropdown() {
    const customSelect = document.getElementById('customScheduleLectureSelect');
    const trigger = customSelect?.querySelector('.custom-select-trigger');
    const optionsContainer = document.getElementById('scheduleLectureOptions');
    
    if (!customSelect || !trigger || !optionsContainer) return;
    
    updateScheduleLectureOptions();
    
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        customSelect.classList.toggle('open');
    });
}

function updateScheduleLectureOptions() {
    const optionsContainer = document.getElementById('scheduleLectureOptions');
    const selectedText = document.getElementById('selectedScheduleLectureText');
    
    if (!optionsContainer) return;
    
    if (appState.lectures.length === 0) {
        optionsContainer.innerHTML = `
            <div class="custom-option" style="cursor: default; opacity: 0.6;">
                <span class="option-text">No subjects available</span>
            </div>
        `;
        return;
    }
    
    optionsContainer.innerHTML = appState.lectures.map(lecture => `
        <div class="custom-option ${selectedScheduleLectureId === lecture.id ? 'selected' : ''}" data-value="${lecture.id}">
            <span class="option-icon">📚</span>
            <span class="option-text">${lecture.name}</span>
            <span class="option-code">${lecture.code}</span>
        </div>
    `).join('');
    
    optionsContainer.querySelectorAll('.custom-option').forEach(option => {
        option.addEventListener('click', () => {
            const value = option.getAttribute('data-value');
            if (!value) return;
            
            selectedScheduleLectureId = value;
            const lecture = appState.lectures.find(l => l.id === value);
            
            if (lecture && selectedText) {
                selectedText.textContent = `${lecture.name} (${lecture.code})`;
            }
            
            optionsContainer.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            document.getElementById('customScheduleLectureSelect')?.classList.remove('open');
        });
    });
}

function closeAllDropdowns() {
    document.querySelectorAll('.custom-select.open').forEach(select => {
        select.classList.remove('open');
    });
}

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-select')) {
        closeAllDropdowns();
    }
});
