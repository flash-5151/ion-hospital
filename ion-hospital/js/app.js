// js/app.js
document.addEventListener("DOMContentLoaded", () => {
    // Determine the current page for highlighting navbar
    const pathname = window.location.pathname;
    let currentPath = pathname.split("/").pop();
    if (currentPath === "" || currentPath === "/") {
        currentPath = "index.html";
    }

    const navLinks = document.querySelectorAll(".nav-links a");
    navLinks.forEach(link => {
        if (link.getAttribute("href") === currentPath) {
            link.classList.add("active");
        }
    });

    // Handle Get Token globally
    const tokenBtns = document.querySelectorAll(".token-btn");
    tokenBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            alert("Digital Token generation system will be available soon.");
        });
    });
});
