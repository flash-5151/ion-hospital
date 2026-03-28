document.addEventListener("DOMContentLoaded", () => {
    const queueBody = document.getElementById("queueBody");
    const waitingCount = document.getElementById("waitingCount");
    const refreshBtn = document.getElementById("refreshBtn");

    // Function to fetch and render queue data
    const loadQueueData = async () => {
        try {
            // Using dummy data file
            const response = await fetch('data/queue.json');
            if (!response.ok) {
                throw new Error("Failed to fetch queue data");
            }
            const queueData = await response.json();
            
            // Clear current table
            queueBody.innerHTML = '';

            // Populate table
            queueData.forEach(item => {
                let statusClass = 'status-waiting';
                if (item.status === 'In Progress') statusClass = 'status-progress';
                if (item.status === 'Completed') statusClass = 'status-completed';

                const row = `
                    <tr>
                        <td style="font-weight: 600;">${item.token}</td>
                        <td>${item.patient}</td>
                        <td>${item.department}</td>
                        <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                    </tr>
                `;
                queueBody.innerHTML += row;
            });

            // Update stats
            const waiting = queueData.filter(item => item.status === "Waiting");
            waitingCount.textContent = waiting.length;

        } catch (error) {
            console.error("Error loading queue:", error);
            queueBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:red;">Failed to load queue data. Ensure you are running a local server.</td></tr>`;
        }
    };

    // Initial load
    loadQueueData();

    // Refresh button event
    refreshBtn.addEventListener("click", () => {
        queueBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Refreshing...</td></tr>`;
        setTimeout(loadQueueData, 500); // Add a small delay for realistic feel
    });
});
