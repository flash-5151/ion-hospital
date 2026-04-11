// js/app.js
document.addEventListener("DOMContentLoaded", () => {
  // Determine the current page for highlighting navbar
  const pathname = window.location.pathname;
  let currentPath = pathname.split("/").pop();
  if (currentPath === "" || currentPath === "/") {
    currentPath = "index.html";
  }

  const navLinksList = document.querySelectorAll(".nav-links a");
  navLinksList.forEach((link) => {
    if (link.getAttribute("href") === currentPath) {
      link.classList.add("active");
    }
  });

  // Hamburger Menu Logic
  const hamburger = document.getElementById("hamburgerBtn");
  const navLinks = document.querySelector(".nav-links");
  const tokenLogin = document.querySelector(".token-login-ctnr");

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("nav-active");
      if (tokenLogin) tokenLogin.classList.toggle("nav-active");
    });
  }

  // Check auth state and update header token-login-ctnr
  fetch("http://localhost:8000/backend/api/check_auth.php")
    .then((res) => res.json())
    .then((data) => {
      if (data.success && data.data && data.data.username) {
        const signInBtn = document.querySelector(".signIn");
        if (signInBtn) {
          const username = data.data.username;
          const initial = username.charAt(0);

          const profileLogo = document.createElement("div");
          profileLogo.className = "profile-logo";
          profileLogo.title = username;
          profileLogo.textContent = initial;

          const profileDropdown = document.createElement("div");
          profileDropdown.className = "profile-dropdown";
          profileDropdown.innerHTML = `
            <a href="edit-profile.html">Edit Profile</a>
            <span id="logoutBtn">Logout</span>
          `;

          const profileContainer = document.createElement("div");
          profileContainer.className = "profile-container";
          profileContainer.appendChild(profileLogo);
          profileContainer.appendChild(profileDropdown);

          profileDropdown
            .querySelector("#logoutBtn")
            .addEventListener("click", () => {
              fetch("http://localhost:8000/backend/api/logout.php")
                .then((res) => res.json())
                .then((data) => {
                  if (data.success) {
                    window.location.href = "index.html";
                  }
                })
                .catch((err) => console.error("Logout error:", err));
            });

          profileLogo.addEventListener("click", (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle("show");
          });

          document.addEventListener("click", (e) => {
            if (!profileContainer.contains(e.target)) {
              profileDropdown.classList.remove("show");
            }
          });

          signInBtn.replaceWith(profileContainer);
        }
      }
    })
    .catch((err) => console.error("Auth header check error:", err));
  // Intercept clicks to Live Queue to enforce authentication
  const queueLinks = document.querySelectorAll('a[href="live-queue.html"]');
  queueLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      fetch("http://localhost:8000/backend/api/check_auth.php")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            window.location.href = "live-queue.html";
          } else {
            window.location.href = "signin.html?redirect=live-queue.html";
          }
        })
        .catch((err) => {
          console.error("Auth check error:", err);
          window.location.href = "live-queue.html"; // fallback
        });
    });
  });
  // Intercept clicks to getToken to enforce authentication
  const getTokenLinks = document.querySelectorAll('a[href="getToken.html"]');
  getTokenLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      fetch("http://localhost:8000/backend/api/check_auth.php")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            window.location.href = "getToken.html";
          } else {
            window.location.href = "signin.html?redirect=getToken.html";
          }
        })
        .catch((err) => {
          console.error("Auth check error:", err);
          window.location.href = "getToken.html"; // fallback
        });
    });
  });

  // change background pictures dynamically
  const hero = document.querySelector(".hero");

  const images = [
    "images/hospital_pic1.jpg",
    "images/hospital_pic2.jpg",
    "images/hospital_pic3.jpg",
  ];

  let current = 0;

  function changeHeroImage() {
    hero.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${images[current]}')`;

    current = (current + 1) % images.length;
  }

  changeHeroImage(); // first image immediately
  setInterval(changeHeroImage, 4000); // change every 1 seconds
});
