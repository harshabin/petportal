// Authentication Check
if (localStorage.getItem('adminLoggedIn') !== 'true') {
    window.location.href = 'admin-login.html';
}

// DOM Elements
const elements = {
    logoutBtn: document.getElementById('logoutBtn'),
    totalAppointments: document.getElementById('totalAppointments'),
    upcomingAppointments: document.getElementById('upcomingAppointments'),
    completedAppointments: document.getElementById('completedAppointments'),
    appointmentsTable: document.getElementById('appointmentsTable'),
    searchInput: document.getElementById('searchInput'),
    exportBtn: document.getElementById('exportBtn')
};

// Sample Data (Replace with your actual data loading logic)
let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
    setupEventListeners();
});

function loadAppointments() {
    // Filter appointments by date
    const now = new Date();
    const upcoming = appointments.filter(appt => new Date(appt.date) > now);
    const completed = appointments.filter(appt => new Date(appt.date) <= now);

    // Update stats
    elements.totalAppointments.textContent = appointments.length;
    elements.upcomingAppointments.textContent = upcoming.length;
    elements.completedAppointments.textContent = completed.length;

    // Render table
    renderAppointments(appointments);
}

function renderAppointments(appointments) {
    const tbody = elements.appointmentsTable.querySelector('tbody');
    tbody.innerHTML = '';

    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No appointments found</td></tr>';
        return;
    }

    appointments.forEach((appointment, index) => {
        const row = document.createElement('tr');
        const isUpcoming = new Date(appointment.date) > new Date();
        
        row.innerHTML = `
            <td>${appointment.petName || 'N/A'}</td>
            <td>${appointment.ownerName || 'N/A'}</td>
            <td>${formatDateTime(appointment.date)}</td>
            <td>${appointment.service || 'N/A'}</td>
            <td><span class="status-badge ${isUpcoming ? 'upcoming' : 'completed'}">
                ${isUpcoming ? 'Upcoming' : 'Completed'}
            </span></td>
            <td class="actions">
                <button class="btn-action btn-view" data-id="${index}">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-action btn-delete" data-id="${index}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleString(undefined, options);
}

function exportToCSV() {
    const headers = ['Pet Name', 'Owner', 'Date', 'Service', 'Status'];
    const csvRows = [
        headers.join(','),
        ...appointments.map(appt => {
            const isUpcoming = new Date(appt.date) > new Date();
            return [
                `"${appt.petName || ''}"`,
                `"${appt.ownerName || ''}"`,
                `"${appt.date || ''}"`,
                `"${appt.service || ''}"`,
                `"${isUpcoming ? 'Upcoming' : 'Completed'}"'
            ].join(',');
        })
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pet_appointments_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function setupEventListeners() {
    // Logout
    elements.logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminLoggedIn');
        window.location.href = 'admin-login.html';
    });

    // Search
    elements.searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = appointments.filter(appt => 
            (appt.petName && appt.petName.toLowerCase().includes(searchTerm)) ||
            (appt.ownerName && appt.ownerName.toLowerCase().includes(searchTerm)) ||
            (appt.service && appt.service.toLowerCase().includes(searchTerm))
        );
        renderAppointments(filtered);
    });

    // Export
    elements.exportBtn.addEventListener('click', exportToCSV);

    // Table actions (using event delegation)
    elements.appointmentsTable.addEventListener('click', (e) => {
        const target = e.target.closest('.btn-action');
        if (!target) return;

        const index = target.dataset.id;
        
        if (target.classList.contains('btn-view')) {
            // View appointment details
            alert(`Viewing appointment for ${appointments[index].petName}`);
        } 
        else if (target.classList.contains('btn-delete')) {
            // Delete appointment
            if (confirm('Are you sure you want to delete this appointment?')) {
                appointments.splice(index, 1);
                localStorage.setItem('appointments', JSON.stringify(appointments));
                loadAppointments();
            }
        }
    });
}