// Appointment Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize common functionality
    initializeCommon();
    
    // Initialize date pickers
    initializeDatePickers();
    
    // Initialize form validation and submission
    initializeAppointmentForm();
    
    // Initialize department change handler
    initializeDepartmentChange();
    
    // Initialize form reset handler
    initializeFormReset();
    
    // Load appointments for dashboard
    loadDashboardAppointments();
});

function initializeDatePickers() {
    // Initialize date of birth picker
    const dobPicker = flatpickr("#dob", {
        dateFormat: "Y-m-d",
        maxDate: "today",
        onChange: function(selectedDates, dateStr) {
            validateDOB(dateStr);
        }
    });
    
    // Initialize appointment date picker
    const appointmentPicker = flatpickr("#appointmentDate", {
        dateFormat: "Y-m-d",
        minDate: "today",
        disable: [
            function(date) {
                // Disable weekends
                return (date.getDay() === 0 || date.getDay() === 6);
            }
        ]
    });
}

function validateDOB(dateStr) {
    const dobInput = document.getElementById('dob');
    const dob = new Date(dateStr);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    
    // Adjust age if birthday hasn't occurred this year
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    
    if (age > 120) {
        showFieldError(dobInput, 'Please enter a valid date of birth (maximum age: 120)');
        return false;
    }
    
    if (age < 0) {
        showFieldError(dobInput, 'Date of birth cannot be in the future');
        return false;
    }
    
    if (age < 1) {
        showFieldError(dobInput, 'Patient must be at least 1 year old');
        return false;
    }
    
    clearFieldError(dobInput);
    return true;
}

function initializeAppointmentForm() {
    const appointmentForm = document.getElementById('appointmentForm');
    
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validate form
            if (!validateForm()) {
                showToast('Please fill in all required fields correctly', 'error');
                return;
            }
            
            // Get form data
            const formData = {
                patientInfo: {
                    fullName: document.getElementById('fullName').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    phone: document.getElementById('phone').value.trim(),
                    dob: document.getElementById('dob').value,
                    address: document.getElementById('address')?.value?.trim() || '',
                    gender: document.getElementById('gender')?.value || 'prefer-not-to-say'
                },
                appointmentDetails: {
                    department: document.getElementById('department').value,
                    doctor: document.getElementById('doctor').value,
                    date: document.getElementById('appointmentDate').value,
                    time: document.getElementById('appointmentTime').value,
                    appointmentType: document.getElementById('appointmentType')?.value || 'general'
                },
                medicalInfo: {
                    reason: document.getElementById('reason').value.trim(),
                    symptoms: document.getElementById('symptoms')?.value?.trim() || '',
                    medicalHistory: document.getElementById('medicalHistory')?.value?.trim() || '',
                    currentMedications: document.getElementById('medications')?.value?.trim() || '',
                    allergies: document.getElementById('allergies')?.value?.trim() || '',
                    insurance: document.getElementById('insurance').value.trim(),
                    insuranceNumber: document.getElementById('insuranceNumber')?.value?.trim() || '',
                    firstVisit: document.querySelector('input[name="firstVisit"]:checked')?.value || 'yes'
                },
                emergencyContact: {
                    name: document.getElementById('emergencyName').value.trim(),
                    phone: document.getElementById('emergencyPhone').value.trim(),
                    relation: document.getElementById('emergencyRelation').value.trim(),
                    address: document.getElementById('emergencyAddress')?.value?.trim() || ''
                },
                additionalInfo: {
                    preferredContact: document.getElementById('preferredContact')?.value || 'phone',
                    specialRequirements: document.getElementById('specialRequirements')?.value?.trim() || '',
                    referral: document.getElementById('referral')?.value?.trim() || ''
                },
                metadata: {
                    submittedAt: new Date().toISOString(),
                    status: 'pending',
                    appointmentId: 'APT-' + Date.now() + Math.floor(Math.random() * 1000),
                    userId: getCurrentUserId()
                }
            };
            
            // Simulate form submission
            const submitBtn = appointmentForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;
            
            // Show loading state
            showLoading(true);
            
            try {
                // Simulate API call (replace with actual fetch)
                await simulateApiCall(formData);
                
                // Store in localStorage for dashboard
                storeAppointment(formData);
                
                // Show success message
                showAppointmentConfirmation(formData);
                
                // Reset form
                appointmentForm.reset();
                
                // Reset flatpickr instances
                flatpickr("#dob").clear();
                flatpickr("#appointmentDate").clear();
                
                // Update dashboard
                loadDashboardAppointments();
                
                // Show success toast
                showToast('Appointment booked successfully!', 'success');
                
            } catch (error) {
                console.error('Appointment submission error:', error);
                showToast('Failed to book appointment. Please try again.', 'error');
            } finally {
                showLoading(false);
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

function validateForm() {
    let isValid = true;
    
    // Clear all errors first
    clearAllErrors();
    
    // Required fields
    const requiredFields = [
        'fullName', 'email', 'phone', 'dob',
        'department', 'appointmentDate', 'appointmentTime',
        'reason', 'insurance', 'emergencyName', 
        'emergencyPhone', 'emergencyRelation', 'terms'
    ];
    
    // Validate required fields
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            if (field.type === 'checkbox') {
                if (!field.checked) {
                    showFieldError(field, 'You must agree to the terms and conditions');
                    isValid = false;
                }
            } else if (!field.value.trim()) {
                showFieldError(field, 'This field is required');
                isValid = false;
            }
        }
    });
    
    // Validate email
    const emailField = document.getElementById('email');
    if (emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate phone numbers
    const phoneField = document.getElementById('phone');
    if (phoneField.value && !isValidPhone(phoneField.value)) {
        showFieldError(phoneField, 'Please enter a valid 10-digit phone number');
        isValid = false;
    }
    
    const emergencyPhoneField = document.getElementById('emergencyPhone');
    if (emergencyPhoneField.value && !isValidPhone(emergencyPhoneField.value)) {
        showFieldError(emergencyPhoneField, 'Please enter a valid 10-digit emergency phone number');
        isValid = false;
    }
    
    // Validate date of birth
    const dobField = document.getElementById('dob');
    if (dobField.value && !validateDOB(dobField.value)) {
        isValid = false;
    }
    
    // Validate appointment date is not in past
    const appointmentDateField = document.getElementById('appointmentDate');
    if (appointmentDateField.value) {
        const appointmentDate = new Date(appointmentDateField.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (appointmentDate < today) {
            showFieldError(appointmentDateField, 'Appointment date cannot be in the past');
            isValid = false;
        }
    }
    
    // Validate first visit radio
    const firstVisitRadio = document.querySelector('input[name="firstVisit"]:checked');
    if (!firstVisitRadio) {
        const radioGroup = document.querySelector('.radio-group');
        showFieldError(radioGroup, 'Please select if this is your first visit');
        isValid = false;
    }
    
    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, '');
    // Check if it's 10 digits (for US format)
    return cleaned.length === 10;
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group') || field.closest('.radio-group') || field.closest('.checkbox-group');
    if (formGroup) {
        // Remove existing error
        const existingError = formGroup.querySelector('.field-error');
        if (existingError) existingError.remove();
        
        // Add error class to field
        if (field.tagName === 'INPUT' || field.tagName === 'SELECT' || field.tagName === 'TEXTAREA') {
            field.classList.add('error');
        }
        
        // Create error message
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        errorElement.style.cssText = `
            color: #e63946;
            font-size: 0.875rem;
            margin-top: 0.25rem;
            padding-left: 0.25rem;
        `;
        
        formGroup.appendChild(errorElement);
    }
}

function clearFieldError(field) {
    const formGroup = field.closest('.form-group') || field.closest('.radio-group') || field.closest('.checkbox-group');
    if (formGroup) {
        const existingError = formGroup.querySelector('.field-error');
        if (existingError) existingError.remove();
        
        if (field.tagName === 'INPUT' || field.tagName === 'SELECT' || field.tagName === 'TEXTAREA') {
            field.classList.remove('error');
        }
    }
}

function clearAllErrors() {
    document.querySelectorAll('.field-error').forEach(error => error.remove());
    document.querySelectorAll('.error').forEach(field => field.classList.remove('error'));
}

function initializeDepartmentChange() {
    const departmentSelect = document.getElementById('department');
    const doctorSelect = document.getElementById('doctor');
    
    if (departmentSelect && doctorSelect) {
        departmentSelect.addEventListener('change', function() {
            const department = this.value;
            
            // Reset doctor selection
            doctorSelect.value = '';
            
            // Enable all options first
            Array.from(doctorSelect.options).forEach(option => {
                option.disabled = false;
                option.style.display = '';
            });
            
            // Show only doctors for selected department
            if (department) {
                Array.from(doctorSelect.options).forEach(option => {
                    if (option.value && option.value !== '') {
                        const doctorDepartment = getDoctorDepartment(option.value);
                        if (doctorDepartment && doctorDepartment !== department) {
                            option.disabled = true;
                            option.style.display = 'none';
                        }
                    }
                });
            }
            
            // Update available times based on doctor's schedule
            updateAvailableTimes();
        });
    }
}

function getDoctorDepartment(doctorId) {
    const doctorMap = {
        'Abdi Ali': 'cardiology',
        'Hassan Huud': 'neurology',
        'Jabir Noor': 'pediatrics',
        'Muhsin Wardhere': 'orthopedics',
        'Sarah Khalif': 'surgery',
        'General Doctor': 'general'
    };
    
    return doctorMap[doctorId];
}

function updateAvailableTimes() {
    const doctorSelect = document.getElementById('doctor');
    const timeSelect = document.getElementById('appointmentTime');
    const selectedDoctor = doctorSelect.value;
    
    if (!timeSelect) return;
    
    // Clear existing options except the first one
    while (timeSelect.options.length > 1) {
        timeSelect.remove(1);
    }
    
    // Define time slots (simplified - in real app, fetch from doctor's schedule)
    const timeSlots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
    ];
    
    // Add new time slots
    timeSlots.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = formatTimeForDisplay(time);
        timeSelect.appendChild(option);
    });
}

function formatTimeForDisplay(time) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function initializeFormReset() {
    const resetBtn = document.querySelector('button[type="reset"]');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            setTimeout(() => {
                clearAllErrors();
                // Reset flatpickr instances
                const dobPicker = flatpickr("#dob");
                const appointmentPicker = flatpickr("#appointmentDate");
                if (dobPicker) dobPicker.clear();
                if (appointmentPicker) appointmentPicker.clear();
                // Reset doctor filter
                const doctorSelect = document.getElementById('doctor');
                if (doctorSelect) {
                    Array.from(doctorSelect.options).forEach(option => {
                        option.disabled = false;
                        option.style.display = '';
                    });
                }
            }, 0);
        });
    }
}

async function simulateApiCall(formData) {
    // Simulate API delay
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Appointment data submitted:', formData);
            resolve({ success: true, data: formData });
        }, 1500);
    });
}

function storeAppointment(appointmentData) {
    try {
        // Get existing appointments
        const appointments = JSON.parse(localStorage.getItem('medcare_appointments') || '[]');
        
        // Add new appointment
        appointments.push(appointmentData);
        
        // Store back in localStorage
        localStorage.setItem('medcare_appointments', JSON.stringify(appointments));
        
        // Also store in session for immediate access
        sessionStorage.setItem('last_appointment', JSON.stringify(appointmentData));
        
        return true;
    } catch (error) {
        console.error('Error storing appointment:', error);
        return false;
    }
}

function getCurrentUserId() {
    // In a real app, get from auth system
    // For demo, use sessionStorage or generate random ID
    let userId = sessionStorage.getItem('medcare_user_id');
    if (!userId) {
        userId = 'USER-' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('medcare_user_id', userId);
    }
    return userId;
}

function loadDashboardAppointments() {
    // This function loads appointments for the dashboard
    // It's called after form submission and on page load
    
    const dashboardSection = document.getElementById('dashboardAppointments');
    if (!dashboardSection) return;
    
    try {
        const appointments = JSON.parse(localStorage.getItem('medcare_appointments') || '[]');
        
        if (appointments.length === 0) {
            dashboardSection.innerHTML = `
                <div class="no-appointments">
                    <i class="fas fa-calendar-plus"></i>
                    <p>No appointments scheduled yet.</p>
                    <a href="appointment.html" class="btn btn-primary">Book Your First Appointment</a>
                </div>
            `;
            return;
        }
        
        // Sort appointments by date (most recent first)
        appointments.sort((a, b) => new Date(b.appointmentDetails.date) - new Date(a.appointmentDetails.date));
        
        // Display only upcoming appointments (next 30 days)
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        
        const upcomingAppointments = appointments.filter(appointment => {
            const appointmentDate = new Date(appointment.appointmentDetails.date);
            return appointmentDate >= today && appointmentDate <= thirtyDaysFromNow;
        });
        
        if (upcomingAppointments.length === 0) {
            dashboardSection.innerHTML = `
                <div class="no-upcoming-appointments">
                    <i class="fas fa-calendar-check"></i>
                    <p>No upcoming appointments in the next 30 days.</p>
                </div>
            `;
            return;
        }
        
        // Build appointments HTML
        let html = `
            <div class="appointments-header">
                <h3><i class="fas fa-calendar-alt"></i> Upcoming Appointments</h3>
                <span class="badge">${upcomingAppointments.length}</span>
            </div>
            <div class="appointments-list">
        `;
        
        upcomingAppointments.forEach((appointment, index) => {
            const appointmentDate = new Date(appointment.appointmentDetails.date);
            const isToday = appointmentDate.toDateString() === today.toDateString();
            const isTomorrow = new Date(today.setDate(today.getDate() + 1)).toDateString() === appointmentDate.toDateString();
            
            html += `
                <div class="appointment-card ${isToday ? 'today' : ''}">
                    <div class="appointment-header">
                        <span class="appointment-id">${appointment.metadata.appointmentId}</span>
                        <span class="appointment-status ${appointment.metadata.status}">${appointment.metadata.status}</span>
                    </div>
                    <div class="appointment-body">
                        <div class="appointment-info">
                            <div class="info-item">
                                <i class="fas fa-user-md"></i>
                                <div>
                                    <small>Doctor</small>
                                    <p>${appointment.appointmentDetails.doctor}</p>
                                </div>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-stethoscope"></i>
                                <div>
                                    <small>Department</small>
                                    <p>${formatDepartment(appointment.appointmentDetails.department)}</p>
                                </div>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-calendar-day"></i>
                                <div>
                                    <small>Date & Time</small>
                                    <p>${formatDate(appointment.appointmentDetails.date)}</p>
                                    <small>${formatTime(appointment.appointmentDetails.time)}</small>
                                </div>
                            </div>
                        </div>
                        <div class="appointment-actions">
                            ${isToday ? '<span class="badge badge-today">Today</span>' : ''}
                            ${isTomorrow ? '<span class="badge badge-tomorrow">Tomorrow</span>' : ''}
                            <button class="btn-icon" onclick="rescheduleAppointment('${appointment.metadata.appointmentId}')" title="Reschedule">
                                <i class="fas fa-calendar-edit"></i>
                            </button>
                            <button class="btn-icon" onclick="cancelAppointment('${appointment.metadata.appointmentId}')" title="Cancel">
                                <i class="fas fa-calendar-times"></i>
                            </button>
                            <button class="btn-icon" onclick="viewAppointmentDetails('${appointment.metadata.appointmentId}')" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += `
            </div>
            <div class="appointments-footer">
                <a href="appointments-history.html" class="btn-link">View All Appointments <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        dashboardSection.innerHTML = html;
        
    } catch (error) {
        console.error('Error loading dashboard appointments:', error);
        dashboardSection.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Unable to load appointments. Please try again later.</p>
            </div>
        `;
    }
}

function rescheduleAppointment(appointmentId) {
    showToast('Reschedule feature coming soon!', 'info');
    // In a real app, this would open a modal to reschedule
}

function cancelAppointment(appointmentId) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        try {
            const appointments = JSON.parse(localStorage.getItem('medcare_appointments') || '[]');
            const updatedAppointments = appointments.map(appointment => {
                if (appointment.metadata.appointmentId === appointmentId) {
                    appointment.metadata.status = 'cancelled';
                }
                return appointment;
            });
            
            localStorage.setItem('medcare_appointments', JSON.stringify(updatedAppointments));
            loadDashboardAppointments();
            showToast('Appointment cancelled successfully', 'success');
        } catch (error) {
            showToast('Failed to cancel appointment', 'error');
        }
    }
}

function viewAppointmentDetails(appointmentId) {
    try {
        const appointments = JSON.parse(localStorage.getItem('medcare_appointments') || '[]');
        const appointment = appointments.find(a => a.metadata.appointmentId === appointmentId);
        
        if (appointment) {
            showAppointmentDetailsModal(appointment);
        }
    } catch (error) {
        showToast('Unable to load appointment details', 'error');
    }
}

function showAppointmentDetailsModal(appointment) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Appointment Details</h3>
                <button class="close-modal" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="details-grid">
                    <div class="detail-item">
                        <strong>Appointment ID:</strong>
                        <span>${appointment.metadata.appointmentId}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Patient Name:</strong>
                        <span>${appointment.patientInfo.fullName}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Date:</strong>
                        <span>${formatDate(appointment.appointmentDetails.date)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Time:</strong>
                        <span>${formatTime(appointment.appointmentDetails.time)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Department:</strong>
                        <span>${formatDepartment(appointment.appointmentDetails.department)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Doctor:</strong>
                        <span>${appointment.appointmentDetails.doctor}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Status:</strong>
                        <span class="status-badge ${appointment.metadata.status}">${appointment.metadata.status}</span>
                    </div>
                    <div class="detail-item full-width">
                        <strong>Reason for Visit:</strong>
                        <p>${appointment.medicalInfo.reason}</p>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Close</button>
                <button class="btn btn-primary" onclick="printAppointment('${appointment.metadata.appointmentId}')">
                    <i class="fas fa-print"></i> Print
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function printAppointment(appointmentId) {
    showToast('Print feature coming soon!', 'info');
}

function showLoading(show) {
    let loadingOverlay = document.getElementById('loadingOverlay');
    
    if (show) {
        if (!loadingOverlay) {
            loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'loadingOverlay';
            loadingOverlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: rgba(255, 255, 255, 0.95);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                backdrop-filter: blur(2px);
            `;
            
            const spinner = document.createElement('div');
            spinner.style.cssText = `
                width: 60px;
                height: 60px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid var(--primary-color, #2a9d8f);
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin-bottom: 1.5rem;
            `;
            
            const text = document.createElement('p');
            text.textContent = 'Processing your appointment request...';
            text.style.cssText = `
                color: var(--secondary-color, #264653);
                font-weight: 500;
                font-size: 1.1rem;
                text-align: center;
            `;
            
            loadingOverlay.appendChild(spinner);
            loadingOverlay.appendChild(text);
            document.body.appendChild(loadingOverlay);
            
            // Add spinner animation
            if (!document.querySelector('#spinner-style')) {
                const style = document.createElement('style');
                style.id = 'spinner-style';
                style.textContent = `
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `;
                document.head.appendChild(style);
            }
        } else {
            loadingOverlay.style.display = 'flex';
        }
    } else if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

function showAppointmentConfirmation(formData) {
    // Create confirmation modal
    const modal = document.createElement('div');
    modal.id = 'confirmationModal';
    modal.className = 'modal-overlay';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 20px;
        backdrop-filter: blur(3px);
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        border-radius: 20px;
        padding: 2.5rem;
        max-width: 650px;
        width: 100%;
        max-height: 85vh;
        overflow-y: auto;
        box-shadow: 0 25px 75px rgba(0, 0, 0, 0.4);
        border: 1px solid rgba(255, 255, 255, 0.2);
        position: relative;
        overflow: hidden;
    `;
    
    // Add decorative elements
    modalContent.innerHTML = `
        <div style="position: absolute; top: 0; right: 0; width: 100px; height: 100px; background: linear-gradient(135deg, var(--primary-color, #2a9d8f) 0%, var(--accent-color, #e9c46a) 100%); border-radius: 0 20px 0 100px; opacity: 0.1;"></div>
        
        <div style="text-align: center; margin-bottom: 2.5rem; position: relative;">
            <div style="width: 90px; height: 90px; background: linear-gradient(135deg, var(--primary-color, #2a9d8f), var(--secondary-color, #264653)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 10px 30px rgba(42, 157, 143, 0.3);">
                <i class="fas fa-check" style="color: white; font-size: 2.8rem;"></i>
            </div>
            <h2 style="color: var(--secondary-color, #264653); margin-bottom: 1rem; font-size: 1.8rem; font-weight: 700;">Appointment Confirmed!</h2>
            <p style="color: #6c757d; margin-bottom: 0.5rem; font-size: 1.05rem;">Your appointment request has been submitted successfully.</p>
            <p style="color: #6c757d; margin-bottom: 0; font-size: 0.95rem;">We will contact you shortly to confirm your appointment details.</p>
        </div>
        
        <div style="background: linear-gradient(135deg, rgba(42, 157, 143, 0.05) 0%, rgba(233, 196, 106, 0.05) 100%); padding: 2rem; border-radius: 15px; margin-bottom: 2.5rem; border: 1px solid rgba(42, 157, 143, 0.1);">
            <h3 style="color: var(--secondary-color, #264653); margin-bottom: 1.5rem; font-size: 1.3rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-file-medical"></i> Appointment Summary
            </h3>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
                <div style="background: white; padding: 1.25rem; border-radius: 10px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                    <div style="color: #6c757d; font-size: 0.9rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-user-circle"></i> Patient Name
                    </div>
                    <div style="color: var(--secondary-color, #264653); font-weight: 600; font-size: 1.1rem; margin-bottom: 0.75rem;">${formData.patientInfo.fullName}</div>
                    
                    <div style="color: #6c757d; font-size: 0.9rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-calendar-check"></i> Appointment Date
                    </div>
                    <div style="color: var(--secondary-color, #264653); font-weight: 600; font-size: 1.1rem; margin-bottom: 0.75rem;">${formatDate(formData.appointmentDetails.date)}</div>
                </div>
                
                <div style="background: white; padding: 1.25rem; border-radius: 10px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                    <div style="color: #6c757d; font-size: 0.9rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-stethoscope"></i> Department
                    </div>
                    <div style="color: var(--secondary-color, #264653); font-weight: 600; font-size: 1.1rem; margin-bottom: 0.75rem;">${formatDepartment(formData.appointmentDetails.department)}</div>
                    
                    <div style="color: #6c757d; font-size: 0.9rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-clock"></i> Appointment Time
                    </div>
                    <div style="color: var(--secondary-color, #264653); font-weight: 600; font-size: 1.1rem;">${formatTime(formData.appointmentDetails.time)}</div>
                </div>
            </div>
            
            <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(0, 0, 0, 0.1);">
                <div style="color: var(--secondary-color, #264653); font-weight: 600; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-clipboard-list"></i> Additional Information
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                    <div>
                        <div style="color: #6c757d; font-size: 0.85rem; margin-bottom: 0.25rem;">Doctor</div>
                        <div style="color: var(--secondary-color, #264653); font-weight: 500;">${formData.appointmentDetails.doctor}</div>
                    </div>
                    <div>
                        <div style="color: #6c757d; font-size: 0.85rem; margin-bottom: 0.25rem;">Appointment ID</div>
                        <div style="color: var(--secondary-color, #264653); font-weight: 500; font-family: monospace;">${formData.metadata.appointmentId}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div style="text-align: center;">
            <div style="display: flex; flex-direction: column; gap: 1rem; align-items: center;">
                <button id="closeModal" style="background: linear-gradient(135deg, var(--primary-color, #2a9d8f), var(--accent-color, #e9c46a)); color: white; border: none; padding: 1rem 3rem; border-radius: 50px; font-weight: 600; font-size: 1.1rem; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 8px 25px rgba(42, 157, 143, 0.3);">
                    <i class="fas fa-thumbs-up"></i> Got It!
                </button>
                <button id="viewDashboard" style="background: transparent; color: var(--secondary-color, #264653); border: 2px solid var(--secondary-color, #264653); padding: 0.8rem 2.5rem; border-radius: 50px; font-weight: 600; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;">
                    <i class="fas fa-tachometer-alt"></i> View Dashboard
                </button>
            </div>
            <p style="color: #6c757d; margin-top: 1.5rem; font-size: 0.9rem;">
                <i class="fas fa-info-circle"></i> An email confirmation has been sent to ${formData.patientInfo.email}
            </p>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Add close functionality
    document.getElementById('closeModal').addEventListener('click', function() {
        document.body.removeChild(modal);
        // Redirect to dashboard
        if (window.location.pathname.includes('appointment.html')) {
            window.location.href = 'dashboard.html';
        }
    });
    
    // Add dashboard redirect functionality
    document.getElementById('viewDashboard').addEventListener('click', function() {
        document.body.removeChild(modal);
        window.location.href = 'dashboard.html';
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
    
    // Prevent modal from closing on escape key
    modal.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            e.stopPropagation();
        }
    });
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function formatTime(timeStr) {
    if (!timeStr) return 'N/A';
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
}

function formatDepartment(dept) {
    const departments = {
        'cardiology': 'Cardiology',
        'neurology': 'Neurology',
        'orthopedics': 'Orthopedics',
        'pediatrics': 'Pediatrics',
        'surgery': 'Surgery',
        'general': 'General Medicine'
    };
    return departments[dept] || dept;
}

function showToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.toast').forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.body.appendChild(toast);
    
    // Add styles if not already present
    if (!document.querySelector('#toast-styles')) {
        const styles = document.createElement('style');
        styles.id = 'toast-styles';
        styles.textContent = `
            .toast {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 10px;
                padding: 1rem 1.5rem;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 400px;
                z-index: 10001;
                transform: translateX(120%);
                transition: transform 0.3s ease;
                border-left: 5px solid;
            }
            
            .toast-success {
                border-left-color: #2a9d8f;
            }
            
            .toast-error {
                border-left-color: #e63946;
            }
            
            .toast-info {
                border-left-color: #457b9d;
            }
            
            .toast.show {
                transform: translateX(0);
            }
            
            .toast-content {
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
            
            .toast-content i {
                font-size: 1.2rem;
            }
            
            .toast-success .toast-content i {
                color: #2a9d8f;
            }
            
            .toast-error .toast-content i {
                color: #e63946;
            }
            
            .toast-info .toast-content i {
                color: #457b9d;
            }
            
            .toast-close {
                background: none;
                border: none;
                color: #6c757d;
                cursor: pointer;
                padding: 0.25rem;
                margin-left: 1rem;
                transition: color 0.3s ease;
            }
            
            .toast-close:hover {
                color: #264653;
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
    
    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });
}

// Common navigation functionality
function initializeCommon() {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuToggle.innerHTML = navMenu.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
        
        // Set active nav link
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-menu a');
        
        navLinks.forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage || 
                (currentPage === '' && linkHref === 'index.html') ||
                (linkHref && currentPage.includes(linkHref.replace('.html', '')))) {
                link.classList.add('active');
            }
        });
    }
    
    // Check if user is logged in (for demo purposes)
    checkAuthStatus();
}

function checkAuthStatus() {
    // In a real app, check authentication token
    // For demo, we'll simulate by checking sessionStorage
    const isLoggedIn = sessionStorage.getItem('medcare_logged_in') === 'true';
    
    if (!isLoggedIn && window.location.pathname.includes('dashboard')) {
        // Redirect to login if trying to access dashboard without login
        window.location.href = 'login.html';
    }
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeCommon,
        validateForm,
        storeAppointment,
        loadDashboardAppointments
    };
}