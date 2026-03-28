document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchDoctor");
    const doctorContainer = document.getElementById("doctorContainer");
    let allDoctors = [];

    // Fetch doctors data
    const loadDoctors = async () => {
        try {
            const response = await fetch('data/doctors.json');
            if (!response.ok) throw new Error("Failed to load doctor data");
            
            allDoctors = await response.json();
            renderDoctors(allDoctors);
        } catch (error) {
            console.error("Error fetching doctors:", error);
            doctorContainer.innerHTML = `<div class="no-results">Failed to load doctor data. Please verify your local server is running.</div>`;
        }
    };

    // Render doctor cards
    const renderDoctors = (doctors) => {
        doctorContainer.innerHTML = "";
        
        if (doctors.length === 0) {
            doctorContainer.innerHTML = `<div class="no-results">No doctors found matching your search.</div>`;
            return;
        }

        doctors.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'doctor-card';
            
            // Generate fallback initials or use the specified image
            card.innerHTML = `
                <img src="${doc.image}" alt="${doc.name}" class="doctor-img" onerror="this.src='images/doctor1.jpg'">
                <h3>${doc.name}</h3>
                <p class="dept">${doc.dept}</p>
                <button class="book-btn" onclick="alert('Digital Booking will open when backend is ready!')">Book Appointment</button>
            `;
            
            doctorContainer.appendChild(card);
        });
    };

    // Initial Load
    loadDoctors();

    // Search functionality
    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        const filteredDoctors = allDoctors.filter(doc => 
            doc.name.toLowerCase().includes(query) || 
            doc.dept.toLowerCase().includes(query)
        );
        
        renderDoctors(filteredDoctors);
    });
});
