// js/queue.js

document.addEventListener("DOMContentLoaded", () => {
    const fetchQueueStats = () => {
        fetch("http://localhost:8000/backend/api/queue.php")
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data) {
                    const queue = data.data;

                    if (queue.has_token) {
                        document.getElementById('myTokenStatus').style.display = 'block';
                        document.getElementById('noTokenStatus').style.display = 'none';

                        document.getElementById('dispToken').textContent = queue.token_number;
                        document.getElementById('dispDept').textContent = "Department: " + queue.department;
                        document.getElementById('dispPos').textContent = "#" + queue.position;
                        document.getElementById('dispEst').textContent = queue.estimated_time + " mins";
                    } else {
                        document.getElementById('myTokenStatus').style.display = 'none';
                        document.getElementById('noTokenStatus').style.display = 'block';
                    }

                    if (queue.global_queue) {
                        const tbody = document.getElementById('globalQueueBody');
                        tbody.innerHTML = "";
                        if (queue.global_queue.length === 0) {
                            tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>No tokens waiting</td></tr>";
                        } else {
                            queue.global_queue.forEach(item => {
                                const div = document.createElement('div');
                                div.className = 'queue-list-item';
                                
                                const isUser = queue.token_number && item.token_number === queue.token_number;
                                if (isUser) {
                                    div.classList.add('is-user');
                                }

                                const deptLower = item.department.toLowerCase().split(' ')[0];
                                const badgeClass = `badge badge-${deptLower}`;

                                div.innerHTML = `
                                    <div class="q-pos">#${item.position}</div>
                                    <div class="q-details">
                                        <div class="q-token">${item.token_number} ${isUser ? '<span style="font-size:12px; color:var(--primary-blue); font-weight:bold;">(You)</span>' : ''}</div>
                                        <div class="q-dept"><span class="${badgeClass}">${item.department}</span></div>
                                    </div>
                                    <div class="q-wait">
                                        <span class="wait-label">Est. Wait</span>
                                        <span class="wait-time">${item.wait_time}</span>
                                    </div>
                                `;
                                tbody.appendChild(div);
                            });
                        }
                    }
                }
            })
            .catch(err => console.error("Error fetching live queue stats:", err));
    };

    // Initial fetch
    fetchQueueStats();

    // Poll every 10 seconds
    setInterval(fetchQueueStats, 10000);
});
