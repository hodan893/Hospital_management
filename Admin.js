// admin.js - Enhanced with Tailwind integration

// API Configuration
const API_URL = 'http://localhost:3000/appointments';

// State Management
let appointments = [];
let filteredAppointments = [];
let currentAppointmentId = null;
let deleteAppointmentId = null;
let currentPage = 1;
const itemsPerPage = 10;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
    setupEventListeners();
    setupMobileMenu();
    initCharts();
});

// Load appointments from API
async function loadAppointments() {
    showLoading();
    
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch appointments');
        
        appointments = await response.json();
        filteredAppointments = [...appointments];
        
        updateAppointmentCount(appointments.length);
        displayAppointments();
        updateStats(appointments);
        updatePagination();
    } catch (error) {
        console.error('Error loading appointments:', error);
        showNotification('Failed to load appointments. Please try again.', 'error');
    } finally {
        hideLoading();
    }
}

// Display appointments in table with pagination
function displayAppointments() {
    const tableBody = document.getElementById('appointmentsTableBody');
    
    if (filteredAppointments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="empty-state">
                        <i class="fas fa-calendar-times"></i>
                        <p>No appointments found. Click "Add New" to create one.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageAppointments = filteredAppointments.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    pageAppointments.forEach(appointment => {
        const row = document.createElement('tr');
        
        // Format date
        const appointmentDate = new Date(appointment.appointmentDate);
        const formattedDate = appointmentDate.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        // Get status badge
        const statusBadge = getStatusBadge(appointment.status);
        
        // Get department display name
        const departmentNames = {
            'cardiology': 'Cardiology',
            'neurology': 'Neurology',
            'orthopedics': 'Orthopedics',
            'pediatrics': 'Pediatrics',
            'surgery': 'Surgery',
            'general': 'General Medicine'
        };
        
        // Get doctor display name
        const doctorNames = {
            'steven_albert': 'Dr. Abdi Ali',
            'alex_medina': 'Dr. Hassan Huud',
            'rebecca_steffan': 'Dr. Jabir Noor',
            'michael_chen': 'Dr. Muhsin Wardhere',
            'sarah_johnson': 'Dr. Sarah Khalif'
        };
        
        row.innerHTML = `
            <td class="font-mono text-sm">#${appointment.id.toString().padStart(3, '0')}</td>
            <td>
                <div class="font-medium">${appointment.fullName}</div>
                <div class="text-sm text-gray-500">${appointment.email}</div>
            </td>
            <td>
                <div class="font-medium">${appointment.phone}</div>
                <div class="text-sm text-gray-500">${appointment.email}</div>
            </td>
            <td>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    ${departmentNames[appointment.department] || appointment.department}
                </span>
            </td>
            <td>${doctorNames[appointment.doctor] || 'Any Available'}</td>
            <td>
                <div class="font-medium">${formattedDate}</div>
                <div class="text-sm text-gray-500">${appointment.appointmentTime}</div>
            </td>
            <td>${statusBadge}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-outline btn-sm view-btn" data-id="${appointment.id}" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-success btn-sm edit-btn" data-id="${appointment.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm delete-btn" data-id="${appointment.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => viewAppointment(btn.dataset.id));
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
    });
}

// Get status badge HTML
function getStatusBadge(status) {
    const statusText = status.charAt(0).toUpperCase() + status.slice(1);
    return `<span class="status-badge status-${status}">${statusText}</span>`;
}

// Update statistics
function updateStats(appointmentsList) {
    const total = appointmentsList.length;
    const pending = appointmentsList.filter(a => a.status === 'pending').length;
    const confirmed = appointmentsList.filter(a => a.status === 'confirmed').length;
    const cancelled = appointmentsList.filter(a => a.status === 'cancelled').length;
    
    document.getElementById('totalAppointments').textContent = total;
    document.getElementById('pendingAppointments').textContent = pending;
    document.getElementById('confirmedAppointments').textContent = confirmed;
    document.getElementById('cancelledAppointments').textContent = cancelled;
}

// Update appointment count in sidebar
function updateAppointmentCount(count) {
    const badge = document.getElementById('appointmentCount');
    if (badge) {
        badge.textContent = count;
    }
}

// Filter appointments
function filterAppointments() {
    let filtered = [...appointments];
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    // Status filter
    if (statusFilter) {
        filtered = filtered.filter(appointment => appointment.status === statusFilter);
    }
    
    // Date filter
    if (dateFilter) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        
        filtered = filtered.filter(appointment => {
            const appDate = new Date(appointment.appointmentDate);
            
            switch (dateFilter) {
                case 'today':
                    return appDate.getTime() === today.getTime();
                case 'week':
                    return appDate >= weekStart && appDate <= now;
                case 'month':
                    return appDate >= monthStart && appDate <= now;
                default:
                    return true;
            }
        });
    }
    
    // Search filter
    if (searchTerm) {
        filtered = filtered.filter(appointment => 
            appointment.fullName.toLowerCase().includes(searchTerm) ||
            appointment.email.toLowerCase().includes(searchTerm) ||
            appointment.phone.toLowerCase().includes(searchTerm) ||
            appointment.department.toLowerCase().includes(searchTerm) ||
            appointment.reason.toLowerCase().includes(searchTerm)
        );
    }
    
    filteredAppointments = filtered;
    currentPage = 1;
    displayAppointments();
    updatePagination();
}

// Update pagination
function updatePagination() {
    const totalItems = filteredAppointments.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('perPage').textContent = Math.min(itemsPerPage, totalItems);
    document.getElementById('totalItems').textContent = totalItems;
    
    // Enable/disable pagination buttons
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages || totalPages === 0;
}

// View appointment details
async function viewAppointment(id) {
    showLoading();
    
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch appointment');
        
        const appointment = await response.json();
        
        // Format appointment details
        const departmentNames = {
            'cardiology': 'Cardiology',
            'neurology': 'Neurology',
            'orthopedics': 'Orthopedics',
            'pediatrics': 'Pediatrics',
            'surgery': 'Surgery',
            'general': 'General Medicine'
        };
        
        const doctorNames = {
            'steven_albert': 'Dr. Abdi Ali (Cardiology)',
            'alex_medina': 'Dr. Hassan Huud (Neurology)',
            'rebecca_steffan': 'Dr. Jabir Noor (Pediatrics)',
            'michael_chen': 'Dr. Muhsin Wardhere (Orthopedics)',
            'sarah_johnson': 'Dr. Sarah Khalif (Surgery)'
        };
        
        const statusBadge = getStatusBadge(appointment.status);
        const createdAt = new Date(appointment.createdAt).toLocaleString();
        const updatedAt = new Date(appointment.updatedAt).toLocaleString();
        const appointmentDate = new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        document.getElementById('viewModalBody').innerHTML = `
            <div class="space-y-6">
                <div class="flex justify-between items-center">
                    <h4 class="text-lg font-semibold">Appointment #${appointment.id.toString().padStart(3, '0')}</h4>
                    ${statusBadge}
                </div>
                
                <div class="bg-gray-50 rounded-lg p-4">
                    <h5 class="font-medium text-gray-900 mb-3">
                        <i class="fas fa-user mr-2 text-blue-500"></i> Patient Information
                    </h5>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="text-sm text-gray-500">Full Name</label>
                            <p class="font-medium">${appointment.fullName}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Email</label>
                            <p class="font-medium">${appointment.email}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Phone</label>
                            <p class="font-medium">${appointment.phone}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Date of Birth</label>
                            <p class="font-medium">${appointment.dob}</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50 rounded-lg p-4">
                    <h5 class="font-medium text-gray-900 mb-3">
                        <i class="fas fa-calendar-check mr-2 text-green-500"></i> Appointment Details
                    </h5>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="text-sm text-gray-500">Department</label>
                            <p class="font-medium">${departmentNames[appointment.department] || appointment.department}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Preferred Doctor</label>
                            <p class="font-medium">${doctorNames[appointment.doctor] || 'Any Available Doctor'}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Appointment Date</label>
                            <p class="font-medium">${appointmentDate}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Appointment Time</label>
                            <p class="font-medium">${appointment.appointmentTime}</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50 rounded-lg p-4">
                    <h5 class="font-medium text-gray-900 mb-3">
                        <i class="fas fa-file-medical mr-2 text-purple-500"></i> Medical Information
                    </h5>
                    <div class="space-y-4">
                        <div>
                            <label class="text-sm text-gray-500">Reason for Visit</label>
                            <p class="font-medium">${appointment.reason}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Insurance Provider</label>
                            <p class="font-medium">${appointment.insurance || 'Not provided'}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">First Visit</label>
                            <p class="font-medium">${appointment.firstVisit === 'yes' ? 'Yes' : 'No'}</p>
                        </div>
                    </div>
                </div>
                
                ${appointment.emergencyName ? `
                <div class="bg-gray-50 rounded-lg p-4">
                    <h5 class="font-medium text-gray-900 mb-3">
                        <i class="fas fa-address-book mr-2 text-red-500"></i> Emergency Contact
                    </h5>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label class="text-sm text-gray-500">Contact Name</label>
                            <p class="font-medium">${appointment.emergencyName}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Contact Phone</label>
                            <p class="font-medium">${appointment.emergencyPhone}</p>
                        </div>
                        <div>
                            <label class="text-sm text-gray-500">Relationship</label>
                            <p class="font-medium">${appointment.emergencyRelation}</p>
                        </div>
                    </div>
                </div>
                ` : ''}
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
                    <div>
                        <i class="fas fa-calendar-plus mr-2"></i> Created: ${createdAt}
                    </div>
                    <div class="text-right">
                        <i class="fas fa-calendar-check mr-2"></i> Last Updated: ${updatedAt}
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('viewModal').classList.add('active');
    } catch (error) {
        console.error('Error viewing appointment:', error);
        showNotification('Failed to load appointment details.', 'error');
    } finally {
        hideLoading();
    }
}

// Open edit modal
async function openEditModal(id) {
    showLoading();
    currentAppointmentId = id;
    
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch appointment');
        
        const appointment = await response.json();
        
        // Fill form with appointment data
        document.getElementById('editId').value = appointment.id;
        document.getElementById('editFullName').value = appointment.fullName;
        document.getElementById('editEmail').value = appointment.email;
        document.getElementById('editPhone').value = appointment.phone;
        document.getElementById('editStatus').value = appointment.status;
        document.getElementById('editDepartment').value = appointment.department;
        document.getElementById('editDoctor').value = appointment.doctor || '';
        document.getElementById('editAppointmentDate').value = appointment.appointmentDate;
        document.getElementById('editAppointmentTime').value = appointment.appointmentTime;
        document.getElementById('editReason').value = appointment.reason;
        document.getElementById('editNotes').value = appointment.notes || '';
        
        document.getElementById('editModal').classList.add('active');
    } catch (error) {
        console.error('Error opening edit modal:', error);
        showNotification('Failed to load appointment for editing.', 'error');
    } finally {
        hideLoading();
    }
}

// Open delete confirmation modal
function openDeleteModal(id) {
    deleteAppointmentId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Setup event listeners
function setupEventListeners() {
    // Search and filter
    document.getElementById('searchInput').addEventListener('input', filterAppointments);
    document.getElementById('statusFilter').addEventListener('change', filterAppointments);
    document.getElementById('dateFilter').addEventListener('change', filterAppointments);
    document.getElementById('refreshBtn').addEventListener('click', loadAppointments);
    
    // Add new appointment
    document.getElementById('addAppointmentBtn').addEventListener('click', () => {
        // Reset form
        document.getElementById('editForm').reset();
        document.getElementById('editStatus').value = 'pending';
        document.getElementById('editId').value = '';
        currentAppointmentId = null;
        document.getElementById('editModal').classList.add('active');
    });
    
    // Edit form submission
    document.getElementById('editForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const updatedData = {
            fullName: document.getElementById('editFullName').value,
            email: document.getElementById('editEmail').value,
            phone: document.getElementById('editPhone').value,
            status: document.getElementById('editStatus').value,
            department: document.getElementById('editDepartment').value,
            doctor: document.getElementById('editDoctor').value,
            appointmentDate: document.getElementById('editAppointmentDate').value,
            appointmentTime: document.getElementById('editAppointmentTime').value,
            reason: document.getElementById('editReason').value,
            notes: document.getElementById('editNotes').value,
            updatedAt: new Date().toISOString()
        };
        
        showLoading();
        
        try {
            let response;
            
            if (currentAppointmentId) {
                // Update existing
                response = await fetch(`${API_URL}/${currentAppointmentId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedData)
                });
            } else {
                // Create new
                updatedData.createdAt = new Date().toISOString();
                response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedData)
                });
            }
            
            if (!response.ok) throw new Error('Failed to save appointment');
            
            await loadAppointments();
            document.getElementById('editModal').classList.remove('active');
            showNotification(
                currentAppointmentId ? 'Appointment updated successfully!' : 'Appointment created successfully!',
                'success'
            );
        } catch (error) {
            console.error('Error saving appointment:', error);
            showNotification('Failed to save appointment.', 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Delete appointment
    document.getElementById('confirmDelete').addEventListener('click', async () => {
        showLoading();
        
        try {
            const response = await fetch(`${API_URL}/${deleteAppointmentId}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error('Failed to delete appointment');
            
            await loadAppointments();
            document.getElementById('deleteModal').classList.remove('active');
            showNotification('Appointment deleted successfully!', 'success');
        } catch (error) {
            console.error('Error deleting appointment:', error);
            showNotification('Failed to delete appointment.', 'error');
        } finally {
            hideLoading();
        }
    });
    
    // Modal close buttons
    document.getElementById('closeEditModal').addEventListener('click', () => {
        document.getElementById('editModal').classList.remove('active');
    });
    
    document.getElementById('closeViewModal').addEventListener('click', () => {
        document.getElementById('viewModal').classList.remove('active');
    });
    
    document.getElementById('closeDeleteModal').addEventListener('click', () => {
        document.getElementById('deleteModal').classList.remove('active');
    });
    
    document.getElementById('closeViewBtn').addEventListener('click', () => {
        document.getElementById('viewModal').classList.remove('active');
    });
    
    document.getElementById('cancelEdit').addEventListener('click', () => {
        document.getElementById('editModal').classList.remove('active');
    });
    
    document.getElementById('cancelDelete').addEventListener('click', () => {
        document.getElementById('deleteModal').classList.remove('active');
    });
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            displayAppointments();
            updatePagination();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            displayAppointments();
            updatePagination();
        }
    });
    
    // Export button
    document.getElementById('exportBtn').addEventListener('click', exportData);
}

// Mobile menu setup
function setupMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (mobileMenuToggle && sidebar) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && 
            sidebar.classList.contains('active') && 
            !sidebar.contains(e.target) && 
            !mobileMenuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
    
    // Close sidebar on nav link click (mobile)
    document.querySelectorAll('.sidebar-nav-item').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
            }
        });
    });
}

// Export data function
function exportData() {
    const data = filteredAppointments.map(appointment => ({
        ID: appointment.id,
        'Full Name': appointment.fullName,
        Email: appointment.email,
        Phone: appointment.phone,
        Department: appointment.department,
        Doctor: appointment.doctor,
        'Appointment Date': appointment.appointmentDate,
        'Appointment Time': appointment.appointmentTime,
        Status: appointment.status,
        'Reason for Visit': appointment.reason,
        'Created At': new Date(appointment.createdAt).toLocaleString()
    }));
    
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully!', 'success');
}

// Convert array to CSV
function convertToCSV(arr) {
    const array = [Object.keys(arr[0])].concat(arr);
    return array.map(row => {
        return Object.values(row).map(value => {
            return typeof value === 'string' ? JSON.stringify(value) : value;
        }).toString();
    }).join('\n');
}

// Initialize charts (placeholder)
function initCharts() {
    // This is a placeholder for chart initialization
    // In a real application, you would integrate Chart.js or similar
    console.log('Charts initialized');
}

// Loading spinner
function showLoading() {
    document.getElementById('loadingSpinner').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingSpinner').classList.remove('active');
}

// Notification function
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
    
    // Close button event
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    });
}

// Initialize on window load
window.addEventListener('load', () => {
    // Add CSS for notification if not already added
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 1rem;
                right: 1rem;
                background: white;
                border-radius: 8px;
                padding: 1rem 1.25rem;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 400px;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                transform: translateX(150%);
                transition: transform 0.3s ease;
                z-index: 1000;
                border-left: 4px solid;
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification.success {
                border-left-color: #10b981;
            }
            
            .notification.error {
                border-left-color: #ef4444;
            }
            
            .notification.warning {
                border-left-color: #f59e0b;
            }
            
            .notification.info {
                border-left-color: #3b82f6;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                flex: 1;
            }
            
            .notification-content i {
                font-size: 1.25rem;
            }
            
            .notification.success .notification-content i {
                color: #10b981;
            }
            
            .notification.error .notification-content i {
                color: #ef4444;
            }
            
            .notification.warning .notification-content i {
                color: #f59e0b;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: #9ca3af;
                cursor: pointer;
                padding: 0.25rem;
                border-radius: 4px;
                margin-left: 0.5rem;
            }
            
            .notification-close:hover {
                color: #374151;
                background: #f3f4f6;
            }
        `;
        document.head.appendChild(style);
    }
});