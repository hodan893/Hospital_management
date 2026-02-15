// Contact Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize common functionality
    initializeCommon();
    
    // Initialize contact form with enhanced validation and submission
    initializeContactForm();
    
    // Initialize FAQ accordion
    initializeFAQ();
    
    // Initialize map interaction
    initializeMap();
    
    // Load recent messages for dashboard
    loadDashboardContacts();
    
    // Load contact metrics for dashboard
    loadContactMetrics();
});

function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validate form
            if (!validateContactForm()) {
                showToast('Please fill in all required fields correctly', 'error');
                return;
            }
            
            // Get form data
            const formData = {
                contactInfo: {
                    name: document.getElementById('name').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    phone: document.getElementById('phone')?.value?.trim() || '',
                    subject: document.getElementById('subject').value.trim(),
                    category: document.getElementById('category')?.value || 'general',
                    message: document.getElementById('message').value.trim()
                },
                preferences: {
                    contactMethod: document.getElementById('contactMethod')?.value || 'email',
                    subscribe: document.getElementById('subscribe')?.checked || false,
                    urgency: document.getElementById('urgency')?.value || 'normal'
                },
                metadata: {
                    submittedAt: new Date().toISOString(),
                    status: 'new',
                    contactId: 'CT-' + Date.now() + Math.floor(Math.random() * 1000),
                    userId: getCurrentUserId(),
                    ipAddress: await getIPAddress(),
                    userAgent: navigator.userAgent
                }
            };
            
            // Add page context if available
            const referrer = document.referrer;
            if (referrer) {
                formData.metadata.referrer = referrer;
            }
            
            // Get current page
            formData.metadata.page = window.location.pathname.split('/').pop();
            
            // Simulate form submission
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            // Show loading state
            showLoading(true);
            
            try {
                // Simulate API call to /contacts endpoint
                await submitContactForm(formData);
                
                // Store in localStorage for dashboard
                storeContactMessage(formData);
                
                // Update contact metrics
                updateContactMetrics();
                
                // Show success message
                showContactConfirmation(formData);
                
                // Reset form
                contactForm.reset();
                
                // Update dashboard
                loadDashboardContacts();
                
                // Show success toast
                showToast('Message sent successfully! We\'ll contact you soon.', 'success');
                
            } catch (error) {
                console.error('Contact form submission error:', error);
                showToast('Failed to send message. Please try again.', 'error');
            } finally {
                showLoading(false);
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
        
        // Real-time validation
        setupRealTimeValidation();
    }
}

function validateContactForm() {
    let isValid = true;
    
    // Clear all errors first
    clearAllErrors();
    
    // Required fields
    const requiredFields = ['name', 'email', 'subject', 'message'];
    
    // Validate required fields
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Validate email
    const emailField = document.getElementById('email');
    if (emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate phone if provided
    const phoneField = document.getElementById('phone');
    if (phoneField && phoneField.value && !isValidPhone(phoneField.value)) {
        showFieldError(phoneField, 'Please enter a valid 10-digit phone number');
        isValid = false;
    }
    
    // Validate message length
    const messageField = document.getElementById('message');
    if (messageField.value && messageField.value.trim().length < 10) {
        showFieldError(messageField, 'Please provide a more detailed message (minimum 10 characters)');
        isValid = false;
    }
    
    // Validate message length max
    if (messageField.value && messageField.value.trim().length > 2000) {
        showFieldError(messageField, 'Message is too long (maximum 2000 characters)');
        isValid = false;
    }
    
    return isValid;
}

function setupRealTimeValidation() {
    const fields = ['name', 'email', 'phone', 'subject', 'message'];
    
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('blur', function() {
                validateField(this);
            });
            
            field.addEventListener('input', function() {
                clearFieldError(this);
                updateCharacterCount(this);
            });
        }
    });
}

function validateField(field) {
    const fieldId = field.id;
    const value = field.value.trim();
    
    switch(fieldId) {
        case 'name':
            if (value && value.length < 2) {
                showFieldError(field, 'Name must be at least 2 characters');
                return false;
            }
            break;
            
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field, 'Please enter a valid email address');
                return false;
            }
            break;
            
        case 'phone':
            if (value && !isValidPhone(value)) {
                showFieldError(field, 'Please enter a valid 10-digit phone number');
                return false;
            }
            break;
            
        case 'message':
            if (value && value.length < 10) {
                showFieldError(field, 'Message must be at least 10 characters');
                return false;
            }
            if (value && value.length > 2000) {
                showFieldError(field, 'Message is too long (maximum 2000 characters)');
                return false;
            }
            break;
    }
    
    clearFieldError(field);
    return true;
}

function updateCharacterCount(field) {
    if (field.id === 'message') {
        const counter = document.getElementById('messageCounter') || createMessageCounter(field);
        const length = field.value.length;
        const maxLength = 2000;
        
        counter.textContent = `${length}/${maxLength}`;
        
        if (length > maxLength * 0.9) {
            counter.style.color = '#e63946';
        } else if (length > maxLength * 0.75) {
            counter.style.color = '#e9c46a';
        } else {
            counter.style.color = '#6c757d';
        }
    }
}

function createMessageCounter(field) {
    const counter = document.createElement('div');
    counter.id = 'messageCounter';
    counter.style.cssText = `
        font-size: 0.875rem;
        color: #6c757d;
        text-align: right;
        margin-top: 0.25rem;
        padding-right: 0.5rem;
    `;
    
    const formGroup = field.closest('.form-group');
    if (formGroup) {
        formGroup.appendChild(counter);
    }
    
    return counter;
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

async function submitContactForm(formData) {
    // Simulate API call to /contacts endpoint
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // In a real application, this would be a fetch call:
            /*
            fetch('/contacts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => resolve(data))
            .catch(error => reject(error));
            */
            
            // For demo purposes, simulate API response
            console.log('Contact form submitted to /contacts endpoint:', formData);
            
            // Simulate random success/failure for testing
            const shouldFail = Math.random() < 0.1; // 10% chance of failure for testing
            if (shouldFail) {
                reject(new Error('Server error: Unable to process contact form'));
            } else {
                resolve({
                    success: true,
                    message: 'Contact form submitted successfully',
                    data: formData,
                    timestamp: new Date().toISOString()
                });
            }
        }, 1500);
    });
}

async function getIPAddress() {
    try {
        // In a real app, you might get this from your backend
        // For demo, we'll simulate an IP
        return '127.0.0.1';
    } catch (error) {
        return 'unknown';
    }
}

function storeContactMessage(contactData) {
    try {
        // Get existing contact messages
        const messages = JSON.parse(localStorage.getItem('medcare_contacts') || '[]');
        
        // Add new message
        messages.push(contactData);
        
        // Store back in localStorage
        localStorage.setItem('medcare_contacts', JSON.stringify(messages));
        
        // Also store in session for immediate access
        sessionStorage.setItem('last_contact', JSON.stringify(contactData));
        
        // Store in recent messages (for dashboard)
        storeRecentMessage(contactData);
        
        return true;
    } catch (error) {
        console.error('Error storing contact message:', error);
        return false;
    }
}

function storeRecentMessage(contactData) {
    try {
        const recentMessages = JSON.parse(localStorage.getItem('medcare_recent_contacts') || '[]');
        
        // Keep only last 5 messages
        recentMessages.unshift({
            id: contactData.metadata.contactId,
            name: contactData.contactInfo.name,
            subject: contactData.contactInfo.subject,
            category: contactData.contactInfo.category,
            date: contactData.metadata.submittedAt,
            status: 'new'
        });
        
        if (recentMessages.length > 5) {
            recentMessages.splice(5);
        }
        
        localStorage.setItem('medcare_recent_contacts', JSON.stringify(recentMessages));
    } catch (error) {
        console.error('Error storing recent message:', error);
    }
}

function loadDashboardContacts() {
    const dashboardSection = document.getElementById('dashboardContacts');
    if (!dashboardSection) return;
    
    try {
        const messages = JSON.parse(localStorage.getItem('medcare_recent_contacts') || '[]');
        
        if (messages.length === 0) {
            dashboardSection.innerHTML = `
                <div class="no-messages">
                    <i class="fas fa-comments"></i>
                    <p>No recent contact messages.</p>
                </div>
            `;
            return;
        }
        
        // Build messages HTML
        let html = `
            <div class="contacts-header">
                <h3><i class="fas fa-envelope"></i> Recent Contact Messages</h3>
                <span class="badge">${messages.length}</span>
            </div>
            <div class="contacts-list">
        `;
        
        messages.forEach((message, index) => {
            const messageDate = new Date(message.date);
            const timeAgo = getTimeAgo(messageDate);
            
            html += `
                <div class="contact-card ${message.status}">
                    <div class="contact-header">
                        <div class="contact-info">
                            <div class="contact-name">
                                <i class="fas fa-user"></i>
                                <span>${message.name}</span>
                            </div>
                            <span class="contact-category ${message.category}">${message.category}</span>
                        </div>
                        <span class="contact-time">${timeAgo}</span>
                    </div>
                    <div class="contact-body">
                        <p class="contact-subject">${message.subject}</p>
                        <div class="contact-meta">
                            <span class="contact-id">ID: ${message.id}</span>
                            <span class="contact-status ${message.status}">
                                <i class="fas fa-circle"></i> ${message.status}
                            </span>
                        </div>
                    </div>
                    <div class="contact-actions">
                        <button class="btn-icon" onclick="viewContactMessage('${message.id}')" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon" onclick="updateContactStatus('${message.id}', 'read')" title="Mark as Read">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-icon" onclick="replyToContact('${message.id}')" title="Reply">
                            <i class="fas fa-reply"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += `
            </div>
            <div class="contacts-footer">
                <a href="contact.html" class="btn-link">Send New Message <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        dashboardSection.innerHTML = html;
        
    } catch (error) {
        console.error('Error loading dashboard contacts:', error);
        dashboardSection.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Unable to load contact messages. Please try again later.</p>
            </div>
        `;
    }
}

function loadContactMetrics() {
    const metricsSection = document.getElementById('contactMetrics');
    if (!metricsSection) return;
    
    try {
        const messages = JSON.parse(localStorage.getItem('medcare_contacts') || '[]');
        
        // Calculate metrics
        const totalMessages = messages.length;
        const newMessages = messages.filter(m => m.metadata.status === 'new').length;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayMessages = messages.filter(m => {
            const messageDate = new Date(m.metadata.submittedAt);
            return messageDate >= today;
        }).length;
        
        // Get category distribution
        const categories = {};
        messages.forEach(message => {
            const category = message.contactInfo.category || 'general';
            categories[category] = (categories[category] || 0) + 1;
        });
        
        // Build metrics HTML
        let html = `
            <div class="metrics-header">
                <h3><i class="fas fa-chart-line"></i> Contact Metrics</h3>
            </div>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-icon total">
                        <i class="fas fa-envelope-open-text"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${totalMessages}</div>
                        <div class="metric-label">Total Messages</div>
                    </div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-icon new">
                        <i class="fas fa-envelope"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${newMessages}</div>
                        <div class="metric-label">New Messages</div>
                    </div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-icon today">
                        <i class="fas fa-calendar-day"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${todayMessages}</div>
                        <div class="metric-label">Today</div>
                    </div>
                </div>
            </div>
        `;
        
        // Add category distribution if there are messages
        if (totalMessages > 0) {
            html += `
                <div class="category-distribution">
                    <h4><i class="fas fa-tags"></i> Message Categories</h4>
                    <div class="category-list">
            `;
            
            Object.entries(categories).forEach(([category, count]) => {
                const percentage = Math.round((count / totalMessages) * 100);
                html += `
                    <div class="category-item">
                        <span class="category-name">${category}</span>
                        <div class="category-bar">
                            <div class="category-fill" style="width: ${percentage}%"></div>
                        </div>
                        <span class="category-count">${count} (${percentage}%)</span>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        }
        
        metricsSection.innerHTML = html;
        
    } catch (error) {
        console.error('Error loading contact metrics:', error);
        metricsSection.innerHTML = `
            <div class="error-state">
                <i class="fas fa-chart-bar"></i>
                <p>Unable to load metrics. Please try again later.</p>
            </div>
        `;
    }
}

function updateContactMetrics() {
    loadContactMetrics();
}

function viewContactMessage(contactId) {
    try {
        const messages = JSON.parse(localStorage.getItem('medcare_contacts') || '[]');
        const message = messages.find(m => m.metadata.contactId === contactId);
        
        if (message) {
            showContactDetailsModal(message);
        }
    } catch (error) {
        showToast('Unable to load message details', 'error');
    }
}

function showContactDetailsModal(contactData) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h3>Contact Message Details</h3>
                <button class="close-modal" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="details-grid">
                    <div class="detail-item">
                        <strong><i class="fas fa-id-card"></i> Message ID:</strong>
                        <span>${contactData.metadata.contactId}</span>
                    </div>
                    <div class="detail-item">
                        <strong><i class="fas fa-user"></i> Name:</strong>
                        <span>${contactData.contactInfo.name}</span>
                    </div>
                    <div class="detail-item">
                        <strong><i class="fas fa-envelope"></i> Email:</strong>
                        <span>${contactData.contactInfo.email}</span>
                    </div>
                    ${contactData.contactInfo.phone ? `
                    <div class="detail-item">
                        <strong><i class="fas fa-phone"></i> Phone:</strong>
                        <span>${contactData.contactInfo.phone}</span>
                    </div>
                    ` : ''}
                    <div class="detail-item">
                        <strong><i class="fas fa-tag"></i> Category:</strong>
                        <span class="category-badge ${contactData.contactInfo.category}">${contactData.contactInfo.category}</span>
                    </div>
                    <div class="detail-item">
                        <strong><i class="fas fa-calendar"></i> Submitted:</strong>
                        <span>${formatDateTime(contactData.metadata.submittedAt)}</span>
                    </div>
                    <div class="detail-item full-width">
                        <strong><i class="fas fa-heading"></i> Subject:</strong>
                        <p>${contactData.contactInfo.subject}</p>
                    </div>
                    <div class="detail-item full-width">
                        <strong><i class="fas fa-comment"></i> Message:</strong>
                        <div class="message-content">${contactData.contactInfo.message}</div>
                    </div>
                </div>
                
                <div class="technical-details">
                    <h4><i class="fas fa-cogs"></i> Technical Details</h4>
                    <div class="tech-grid">
                        <div class="tech-item">
                            <strong>Status:</strong>
                            <span class="status-badge ${contactData.metadata.status}">${contactData.metadata.status}</span>
                        </div>
                        ${contactData.metadata.ipAddress ? `
                        <div class="tech-item">
                            <strong>IP Address:</strong>
                            <span>${contactData.metadata.ipAddress}</span>
                        </div>
                        ` : ''}
                        <div class="tech-item">
                            <strong>Contact Method:</strong>
                            <span>${contactData.preferences.contactMethod}</span>
                        </div>
                        <div class="tech-item">
                            <strong>Urgency:</strong>
                            <span>${contactData.preferences.urgency}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Close</button>
                <button class="btn btn-primary" onclick="replyToContact('${contactData.metadata.contactId}')">
                    <i class="fas fa-reply"></i> Reply
                </button>
                <button class="btn btn-success" onclick="markAsResolved('${contactData.metadata.contactId}')">
                    <i class="fas fa-check-circle"></i> Mark as Resolved
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function updateContactStatus(contactId, status) {
    try {
        const messages = JSON.parse(localStorage.getItem('medcare_contacts') || '[]');
        const updatedMessages = messages.map(message => {
            if (message.metadata.contactId === contactId) {
                message.metadata.status = status;
            }
            return message;
        });
        
        localStorage.setItem('medcare_contacts', JSON.stringify(updatedMessages));
        
        // Update recent messages
        const recentMessages = JSON.parse(localStorage.getItem('medcare_recent_contacts') || '[]');
        const updatedRecent = recentMessages.map(msg => {
            if (msg.id === contactId) {
                msg.status = status;
            }
            return msg;
        });
        localStorage.setItem('medcare_recent_contacts', JSON.stringify(updatedRecent));
        
        // Update dashboard
        loadDashboardContacts();
        loadContactMetrics();
        
        showToast(`Message marked as ${status}`, 'success');
    } catch (error) {
        showToast('Failed to update message status', 'error');
    }
}

function replyToContact(contactId) {
    try {
        const messages = JSON.parse(localStorage.getItem('medcare_contacts') || '[]');
        const message = messages.find(m => m.metadata.contactId === contactId);
        
        if (message) {
            // Create reply modal
            const modal = document.createElement('div');
            modal.className = 'modal-overlay';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-reply"></i> Reply to ${message.contactInfo.name}</h3>
                        <button class="close-modal" onclick="this.closest('.modal-overlay').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="replyForm">
                            <div class="form-group">
                                <label for="replyTo">To:</label>
                                <input type="email" id="replyTo" value="${message.contactInfo.email}" readonly>
                            </div>
                            <div class="form-group">
                                <label for="replySubject">Subject:</label>
                                <input type="text" id="replySubject" value="Re: ${message.contactInfo.subject}" required>
                            </div>
                            <div class="form-group">
                                <label for="replyMessage">Message:</label>
                                <textarea id="replyMessage" rows="6" required placeholder="Type your response here..."></textarea>
                            </div>
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="includeOriginal" checked>
                                    <span>Include original message</span>
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
                        <button class="btn btn-primary" onclick="sendReply('${contactId}')">
                            <i class="fas fa-paper-plane"></i> Send Reply
                        </button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
        }
    } catch (error) {
        showToast('Unable to create reply', 'error');
    }
}

function sendReply(contactId) {
    const replyTo = document.getElementById('replyTo').value;
    const replySubject = document.getElementById('replySubject').value;
    const replyMessage = document.getElementById('replyMessage').value;
    const includeOriginal = document.getElementById('includeOriginal').checked;
    
    if (!replySubject || !replyMessage) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Simulate sending reply
    showLoading(true);
    
    setTimeout(() => {
        showLoading(false);
        
        // Update message status
        updateContactStatus(contactId, 'replied');
        
        // Close modal
        document.querySelector('.modal-overlay').remove();
        
        showToast('Reply sent successfully!', 'success');
    }, 1500);
}

function markAsResolved(contactId) {
    if (confirm('Mark this contact message as resolved?')) {
        updateContactStatus(contactId, 'resolved');
    }
}

function showContactConfirmation(formData) {
    // Create confirmation modal
    const modal = document.createElement('div');
    modal.id = 'contactConfirmationModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div style="text-align: center; margin-bottom: 2rem; position: relative;">
                <div style="width: 90px; height: 90px; background: linear-gradient(135deg, var(--primary-color, #2a9d8f), var(--secondary-color, #264653)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 10px 30px rgba(42, 157, 143, 0.3);">
                    <i class="fas fa-paper-plane" style="color: white; font-size: 2.5rem;"></i>
                </div>
                <h2 style="color: var(--secondary-color, #264653); margin-bottom: 1rem; font-size: 1.8rem; font-weight: 700;">Message Sent!</h2>
                <p style="color: #6c757d; margin-bottom: 0.5rem; font-size: 1.05rem;">Thank you for contacting us, ${formData.contactInfo.name}.</p>
                <p style="color: #6c757d; margin-bottom: 0; font-size: 0.95rem;">We'll get back to you within 24 hours.</p>
            </div>
            
            <div style="background: linear-gradient(135deg, rgba(42, 157, 143, 0.05) 0%, rgba(233, 196, 106, 0.05) 100%); padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem; border: 1px solid rgba(42, 157, 143, 0.1);">
                <div style="display: grid; gap: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i class="fas fa-hashtag" style="color: var(--primary-color); font-size: 1.1rem;"></i>
                        <div>
                            <div style="color: #6c757d; font-size: 0.9rem;">Reference ID</div>
                            <div style="color: var(--secondary-color); font-weight: 600; font-family: monospace;">${formData.metadata.contactId}</div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i class="fas fa-envelope" style="color: var(--primary-color); font-size: 1.1rem;"></i>
                        <div>
                            <div style="color: #6c757d; font-size: 0.9rem;">Contact Email</div>
                            <div style="color: var(--secondary-color); font-weight: 600;">${formData.contactInfo.email}</div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i class="fas fa-clock" style="color: var(--primary-color); font-size: 1.1rem;"></i>
                        <div>
                            <div style="color: #6c757d; font-size: 0.9rem;">Submitted</div>
                            <div style="color: var(--secondary-color); font-weight: 600;">${formatDateTime(formData.metadata.submittedAt)}</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center;">
                <button id="closeContactModal" style="background: linear-gradient(135deg, var(--primary-color, #2a9d8f), var(--accent-color, #e9c46a)); color: white; border: none; padding: 1rem 3rem; border-radius: 50px; font-weight: 600; font-size: 1.1rem; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 8px 25px rgba(42, 157, 143, 0.3);">
                    <i class="fas fa-check"></i> Got It!
                </button>
                <p style="color: #6c757d; margin-top: 1.5rem; font-size: 0.9rem;">
                    <i class="fas fa-info-circle"></i> You can track this message in your dashboard
                </p>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add close functionality
    document.getElementById('closeContactModal').addEventListener('click', function() {
        document.body.removeChild(modal);
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    if (formGroup) {
        // Remove existing error
        const existingError = formGroup.querySelector('.field-error');
        if (existingError) existingError.remove();
        
        // Add error class to field
        field.classList.add('error');
        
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
    const formGroup = field.closest('.form-group');
    if (formGroup) {
        const existingError = formGroup.querySelector('.field-error');
        if (existingError) existingError.remove();
        field.classList.remove('error');
    }
}

function clearAllErrors() {
    document.querySelectorAll('.field-error').forEach(error => error.remove());
    document.querySelectorAll('.error').forEach(field => field.classList.remove('error'));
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
            text.textContent = 'Sending your message...';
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

function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffDay > 0) {
        return diffDay === 1 ? '1 day ago' : `${diffDay} days ago`;
    } else if (diffHour > 0) {
        return diffHour === 1 ? '1 hour ago' : `${diffHour} hours ago`;
    } else if (diffMin > 0) {
        return diffMin === 1 ? '1 minute ago' : `${diffMin} minutes ago`;
    } else {
        return 'Just now';
    }
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function initializeFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            const isActive = question.classList.contains('active');
            
            // Close all FAQ items
            document.querySelectorAll('.faq-question').forEach(q => {
                q.classList.remove('active');
                q.nextElementSibling.classList.remove('active');
            });
            
            // Open clicked item if it wasn't active
            if (!isActive) {
                question.classList.add('active');
                answer.classList.add('active');
            }
        });
    });
}

function initializeMap() {
    const mapPlaceholder = document.querySelector('.map-placeholder');
    
    if (mapPlaceholder) {
        mapPlaceholder.addEventListener('click', () => {
            showToast('Map integration would show location here. In a real implementation, this would integrate with Google Maps API.', 'info');
        });
    }
}

function getCurrentUserId() {
    // In a real app, get from auth system
    let userId = sessionStorage.getItem('medcare_user_id');
    if (!userId) {
        userId = 'USER-' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('medcare_user_id', userId);
    }
    return userId;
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
}

// Add CSS for animations and styles
if (!document.querySelector('#contact-styles')) {
    const styles = document.createElement('style');
    styles.id = 'contact-styles';
    styles.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        /* Toast Styles */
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
        
        /* Modal Styles */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            padding: 20px;
            backdrop-filter: blur(3px);
            animation: fadeIn 0.3s ease;
        }
        
        .modal-content {
            background: white;
            border-radius: 15px;
            padding: 2rem;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease;
        }
        
        .modal-large {
            max-width: 800px;
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 1px solid #e9ecef;
        }
        
        .modal-header h3 {
            margin: 0;
            color: #264653;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .close-modal {
            background: none;
            border: none;
            color: #6c757d;
            cursor: pointer;
            padding: 0.5rem;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        }
        
        .close-modal:hover {
            background-color: #f8f9fa;
            color: #264653;
        }
        
        .modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 1rem;
            margin-top: 2rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e9ecef;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from {
                transform: translateY(50px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }
        
        /* Contact Card Styles for Dashboard */
        .contact-card {
            background: white;
            border-radius: 10px;
            padding: 1.25rem;
            margin-bottom: 1rem;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
            border-left: 4px solid #2a9d8f;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .contact-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.12);
        }
        
        .contact-card.new {
            border-left-color: #e63946;
        }
        
        .contact-card.read {
            border-left-color: #6c757d;
        }
        
        .contact-card.resolved {
            border-left-color: #2a9d8f;
        }
        
        .contact-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 1rem;
        }
        
        .contact-info {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .contact-name {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
            color: #264653;
        }
        
        .contact-category {
            background: #e9ecef;
            color: #495057;
            padding: 0.25rem 0.75rem;
            border-radius: 50px;
            font-size: 0.75rem;
            font-weight: 600;
        }
        
        .contact-category.general {
            background: #e3f2fd;
            color: #1565c0;
        }
        
        .contact-category.support {
            background: #fff3e0;
            color: #ef6c00;
        }
        
        .contact-category.billing {
            background: #f3e5f5;
            color: #7b1fa2;
        }
        
        .contact-category.technical {
            background: #e8f5e8;
            color: #2e7d32;
        }
        
        .contact-time {
            color: #6c757d;
            font-size: 0.875rem;
        }
        
        .contact-subject {
            color: #495057;
            margin: 0 0 0.75rem 0;
            font-weight: 500;
        }
        
        .contact-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .contact-id {
            color: #6c757d;
            font-size: 0.75rem;
            font-family: monospace;
        }
        
        .contact-status {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            font-size: 0.75rem;
            font-weight: 600;
            padding: 0.25rem 0.75rem;
            border-radius: 50px;
            background: #f8f9fa;
        }
        
        .contact-status.new {
            color: #e63946;
        }
        
        .contact-status.read {
            color: #6c757d;
        }
        
        .contact-status.replied {
            color: #457b9d;
        }
        
        .contact-status.resolved {
            color: #2a9d8f;
        }
        
        .contact-status i {
            font-size: 0.5rem;
        }
        
        .contact-actions {
            display: flex;
            justify-content: flex-end;
            gap: 0.5rem;
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid #e9ecef;
        }
        
        .btn-icon {
            background: none;
            border: 1px solid #dee2e6;
            color: #6c757d;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .btn-icon:hover {
            background: #2a9d8f;
            border-color: #2a9d8f;
            color: white;
        }
        
        /* Metrics Styles */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }
        
        .metric-card {
            background: white;
            border-radius: 10px;
            padding: 1.5rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        }
        
        .metric-icon {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
        }
        
        .metric-icon.total {
            background: #e3f2fd;
            color: #1565c0;
        }
        
        .metric-icon.new {
            background: #ffebee;
            color: #c62828;
        }
        
        .metric-icon.today {
            background: #e8f5e8;
            color: #2e7d32;
        }
        
        .metric-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #264653;
            line-height: 1;
        }
        
        .metric-label {
            color: #6c757d;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }
        
        .category-distribution {
            background: white;
            border-radius: 10px;
            padding: 1.5rem;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        }
        
        .category-list {
            margin-top: 1rem;
        }
        
        .category-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 0.75rem;
        }
        
        .category-name {
            min-width: 100px;
            color: #495057;
            font-weight: 500;
        }
        
        .category-bar {
            flex: 1;
            height: 8px;
            background: #e9ecef;
            border-radius: 4px;
            overflow: hidden;
        }
        
        .category-fill {
            height: 100%;
            background: linear-gradient(90deg, #2a9d8f, #457b9d);
            border-radius: 4px;
            transition: width 1s ease;
        }
        
        .category-count {
            min-width: 80px;
            text-align: right;
            color: #6c757d;
            font-size: 0.875rem;
        }
        
        /* Details Grid */
        .details-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }
        
        .detail-item {
            margin-bottom: 1rem;
        }
        
        .detail-item.full-width {
            grid-column: 1 / -1;
        }
        
        .detail-item strong {
            display: block;
            color: #495057;
            margin-bottom: 0.25rem;
            font-size: 0.9rem;
        }
        
        .detail-item span, .detail-item p {
            color: #264653;
            font-weight: 500;
        }
        
        .detail-item .message-content {
            background: #f8f9fa;
            padding: 1rem;
            border-radius: 8px;
            border: 1px solid #e9ecef;
            white-space: pre-wrap;
            line-height: 1.6;
        }
        
        .status-badge {
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 50px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
        }
        
        .status-badge.new {
            background: #ffebee;
            color: #c62828;
        }
        
        .status-badge.read {
            background: #f5f5f5;
            color: #616161;
        }
        
        .status-badge.replied {
            background: #e3f2fd;
            color: #1565c0;
        }
        
        .status-badge.resolved {
            background: #e8f5e8;
            color: #2e7d32;
        }
        
        .category-badge {
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 50px;
            font-size: 0.75rem;
            font-weight: 600;
        }
        
        .technical-details {
            background: #f8f9fa;
            padding: 1.5rem;
            border-radius: 10px;
            margin-top: 2rem;
        }
        
        .technical-details h4 {
            color: #495057;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .tech-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
        }
        
        .tech-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .tech-item strong {
            color: #6c757d;
            font-size: 0.9rem;
        }
        
        /* Form Styles */
        .form-group {
            margin-bottom: 1.5rem;
        }
        
        .form-group label {
            display: block;
            color: #495057;
            margin-bottom: 0.5rem;
            font-weight: 500;
        }
        
        .form-group input,
        .form-group select,
        .form-group textarea {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #ced4da;
            border-radius: 8px;
            font-size: 1rem;
            transition: all 0.3s ease;
        }
        
        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
            outline: none;
            border-color: #2a9d8f;
            box-shadow: 0 0 0 3px rgba(42, 157, 143, 0.1);
        }
        
        .form-group input.error,
        .form-group select.error,
        .form-group textarea.error {
            border-color: #e63946;
        }
        
        .checkbox-label {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
            color: #495057;
        }
        
        .checkbox-label input[type="checkbox"] {
            width: auto;
        }
        
        .btn {
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .btn-primary {
            background: #2a9d8f;
            color: white;
        }
        
        .btn-primary:hover {
            background: #21867a;
        }
        
        .btn-secondary {
            background: #6c757d;
            color: white;
        }
        
        .btn-secondary:hover {
            background: #5a6268;
        }
        
        .btn-success {
            background: #2e7d32;
            color: white;
        }
        
        .btn-success:hover {
            background: #1b5e20;
        }
        
        /* Responsive Design */
        @media (max-width: 768px) {
            .modal-content {
                padding: 1.5rem;
            }
            
            .contact-header {
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .contact-info {
                flex-direction: column;
                align-items: flex-start;
                gap: 0.5rem;
            }
            
            .contact-meta {
                flex-direction: column;
                align-items: flex-start;
                gap: 0.5rem;
            }
            
            .details-grid {
                grid-template-columns: 1fr;
            }
            
            .modal-footer {
                flex-direction: column;
            }
            
            .modal-footer .btn {
                width: 100%;
            }
        }
    `;
    document.head.appendChild(styles);
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeCommon,
        validateContactForm,
        storeContactMessage,
        loadDashboardContacts,
        loadContactMetrics
    };
}