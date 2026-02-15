// Doctors Database and Filtering System
document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initializeDoctorsPage();
});

function initializeDoctorsPage() {
    // Load doctors from database
    const doctorsDB = getDoctorsDatabase();
    
    // Display all doctors initially
    displayDoctors(doctorsDB);
    
    // Setup filter buttons
    setupFilterButtons(doctorsDB);
}

// Doctor Database
function getDoctorsDatabase() {
    return [
        {
            id: 1,
            name: "Dr. Abdi Ali",
            specialty: "Cardiologist",
            category: "cardiology",
            experience: "15+ years experience",
            description: "Expert in interventional cardiology and heart disease prevention. Board certified with advanced training from Johns Hopkins.",
            image: "images//image.png",
            education: "MD, Cardiology, Harvard Medical School",
            rating: 4.9,
            availability: "Mon, Wed, Fri"
        },
        {
            id: 2,
            name: "Dr. Hassan Huud",
            specialty: "Neurologist",
            category: "neurology",
            experience: "12+ years experience",
            description: "Specializes in neurological disorders, brain health management, and movement disorders.",
            image: "images/image copy 2.png",
            education: "MD, Neurology, Johns Hopkins University",
            rating: 4.8,
            availability: "Tue, Thu, Sat"
        },
        {
            id: 3,
            name: "Dr. Jabir Noor",
            specialty: "Pediatrician",
            category: "pediatrics",
            experience: "10+ years experience",
            description: "Expert in child healthcare, developmental pediatrics, and preventive care for children.",
            image: "images/image copy.png",
            education: "MD, Pediatrics, Stanford University",
            rating: 4.9,
            availability: "Mon-Fri"
        },
        {
            id: 4,
            name: "Dr. Muhsin Wardhere",
            specialty: "Orthopedic Surgeon",
            category: "orthopedics",
            experience: "18+ years experience",
            description: "Specializes in joint replacement, sports injuries, and minimally invasive orthopedic procedures.",
            image: "images/image copy 1.png",
            education: "MD, Orthopedic Surgery, Mayo Clinic",
            rating: 4.7,
            availability: "Mon, Wed, Thu"
        },
        {
            id: 5,
            name: "Dr. Sarah Khalif",
            specialty: "General Surgeon",
            category: "surgery",
            experience: "14+ years experience",
            description: "Expert in minimally invasive surgical procedures, abdominal surgery, and emergency surgery.",
            image: "images/image copy 4.png",
            education: "MD, Surgery, Yale School of Medicine",
            rating: 4.8,
            availability: "Tue, Fri, Sat"
        },
        {
            id: 6,
            name: "Dr. Waliid Jamac",
            specialty: "Cardiac Surgeon",
            category: "cardiology",
            experience: "20+ years experience",
            description: "Specializes in complex cardiac surgeries, heart transplants, and advanced cardiac care.",
            image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80&facepad=2.5",
            education: "MD, Cardiac Surgery, Cleveland Clinic",
            rating: 4.9,
            availability: "Mon, Thu"
        }
    ];
}

// Display doctors
function displayDoctors(doctors) {
    const container = document.getElementById('doctorsContainer');
    const noResults = document.getElementById('noResults');
    const loadingState = document.getElementById('loadingState');
    
    // Hide loading state
    loadingState.style.display = 'none';
    
    if (doctors.length === 0) {
        container.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    // Create doctor cards
    let doctorsHTML = '';
    doctors.forEach(doctor => {
        doctorsHTML += createDoctorCardHTML(doctor);
    });
    
    container.innerHTML = doctorsHTML;
}

function createDoctorCardHTML(doctor) {
    return `
        <div class="doctor-card-item" data-category="${doctor.category}" data-id="${doctor.id}">
            <div class="doctor-card">
                <div class="doctor-image">
                    <img src="${doctor.image}" alt="${doctor.name}" loading="lazy">
                </div>
                <div class="doctor-info">
                    <h3>${doctor.name}</h3>
                    <p class="specialty">${doctor.specialty}</p>
                    <p class="experience">${doctor.experience}</p>
                    <p class="description">${doctor.description}</p>
                    <a href="appointment.html?doctor=${encodeURIComponent(doctor.name)}&specialty=${doctor.category}" 
                       class="btn-primary">Book Appointment</a>
                </div>
            </div>
        </div>
    `;
}

// Setup filter buttons
function setupFilterButtons(doctorsDB) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const resetButton = document.getElementById('resetFilters');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            
            document.getElementById('loadingState').style.display = 'block';
            
            
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            
            const filter = this.dataset.filter;
            let filteredDoctors;
            
            if (filter === 'all') {
                filteredDoctors = doctorsDB;
            } else {
                filteredDoctors = doctorsDB.filter(doctor => doctor.category === filter);
            }
            
            setTimeout(() => {
                displayDoctors(filteredDoctors);
            }, 300);
        });
    });
    
    
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            const allButton = document.querySelector('.filter-btn[data-filter="all"]');
            if (allButton) {
                allButton.click();
            }
        });
    }
}