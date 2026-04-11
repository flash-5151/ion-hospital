document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("doctorSearch");
    const deptFilter = document.getElementById("deptFilter");
    const expFilter = document.getElementById("expFilter");
    const doctorsGrid = document.getElementById("doctorsGrid");
    const modal = document.getElementById("doctorModal");
    const modalBody = document.getElementById("modalBody");
    const closeModal = document.querySelector(".close-modal");
    
    let allDoctors = [];

    // Fetch doctors data
    const loadDoctors = async () => {
        try {
            const response = await fetch('http://localhost:8000/backend/api/doctors.php');
            if (!response.ok) throw new Error("Failed to load doctor data");
            
            allDoctors = await response.json();
            renderDoctors(allDoctors);
        } catch (error) {
            console.error("Error fetching doctors:", error);
            doctorsGrid.innerHTML = `<div class="loading-state">Failed to load directory. Please refresh.</div>`;
        }
    };

    // Render doctor cards
    const renderDoctors = (doctors) => {
        doctorsGrid.innerHTML = "";
        
        if (doctors.length === 0) {
            doctorsGrid.innerHTML = `<div class="loading-state">No medical specialists match your criteria.</div>`;
            return;
        }

        doctors.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'doctor-card';
            
            card.innerHTML = `
                <div class="image-container">
                    <img src="${doc.image}" alt="${doc.name}" class="doctor-img" onerror="this.src='images/doctor1.jpg'">
                    <div class="rating-badge">
                        <span>★</span> ${doc.rating}
                    </div>
                </div>
                <h3>${doc.name}</h3>
                <div class="specialty-tag">${doc.dept}</div>
                <button class="view-btn" data-id="${doc.id}">View Full Profile</button>
            `;
            
            doctorsGrid.appendChild(card);
        });

        // Add event listeners to buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const docId = btn.getAttribute('data-id');
                showDoctorDetails(docId);
            });
        });
    };

    const showDoctorDetails = (id) => {
        const doc = allDoctors.find(d => d.id == id);
        if (!doc) return;

        modalBody.innerHTML = `
            <div class="modal-header">
                <img src="${doc.image}" style="width:100px; height:100px; border-radius:50%; margin-bottom:15px; border:3px solid white; box-shadow:0 4px 10px rgba(0,0,0,0.1);" onerror="this.src='images/doctor1.jpg'">
                <h2 style="color:#1e293b;">${doc.name}</h2>
                <div style="color:var(--primary-blue); font-weight:600;">${doc.dept}</div>
            </div>
            <div class="modal-body">
                <p style="color:#64748b; line-height:1.6; margin-bottom:30px;">${doc.description}</p>
                <div class="info-grid">
                    <div class="info-item">
                        <label>Qualifications</label>
                        <p>${doc.qualifications || 'N/A'}</p>
                    </div>
                    <div class="info-item">
                        <label>Experience</label>
                        <p>${doc.experience} Years</p>
                    </div>
                    <div class="info-item">
                        <label>Hospital Timings</label>
                        <p>${doc.timings || 'By Appointment Only'}</p>
                    </div>
                    <div class="info-item">
                        <label>Patient Rating</label>
                        <p>${doc.rating} / 5.0</p>
                    </div>
                </div>
                <div style="margin-top:30px; padding-top:20px; border-top:1px solid #f1f5f9; text-align:center;">
                    <p style="font-size:0.875rem; color:#94a3b8;">Want to meet this specialist? Visit the Get Token page to join the queue.</p>
                </div>
            </div>
        `;
        modal.classList.add("active");
        document.body.classList.add("modal-open");
        modal.querySelector('.modal-content').scrollTop = 0;
    };

    const hideModal = () => {
        modal.classList.remove("active");
        document.body.classList.remove("modal-open");
    };

    // Filter Logic
    const applyFilters = () => {
        const query = searchInput.value.toLowerCase().trim();
        const dept = deptFilter.value;
        const minExp = expFilter.value === 'all' ? 0 : parseInt(expFilter.value);

        const filtered = allDoctors.filter(doc => {
            const matchesSearch = doc.name.toLowerCase().includes(query) || 
                                doc.dept.toLowerCase().includes(query);
            const matchesDept = dept === 'all' || doc.dept === dept;
            const matchesExp = parseInt(doc.experience) >= minExp;

            return matchesSearch && matchesDept && matchesExp;
        });

        renderDoctors(filtered);
    };

    // Event Listeners
    searchInput.addEventListener("input", applyFilters);
    deptFilter.addEventListener("change", applyFilters);
    expFilter.addEventListener("change", applyFilters);

    closeModal.onclick = hideModal;
    window.onclick = (e) => { if (e.target == modal) hideModal(); };

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("active")) {
            hideModal();
        }
    });

    // Initial Load
    window.scrollTo(0, 0);
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    loadDoctors();
});
