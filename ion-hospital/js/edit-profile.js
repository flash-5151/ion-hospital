document.addEventListener("DOMContentLoaded", () => {
  const editUsername = document.getElementById("editUsername");
  const editEmail = document.getElementById("editEmail");
  const editPassword = document.getElementById("editPassword");
  const editConfirmPassword = document.getElementById("editConfirmPassword");
  const saveBtn = document.getElementById("saveBtn");
  const msg = document.getElementById("msg");

  fetch("http://localhost:8000/backend/api/get_profile.php")
    .then((res) => res.json())
    .then((data) => {
      if (data.success && data.data) {
        editUsername.value = data.data.username;
        editEmail.value = data.data.email;
      } else {
        msg.textContent = "Failed to load profile details.";
        msg.className = "error";
      }
    })
    .catch((err) => {
      console.error(err);
      msg.textContent = "Error communicating with server.";
      msg.className = "error";
    });

  saveBtn.addEventListener("click", () => {
    msg.textContent = "";

    const username = editUsername.value.trim();
    const email = editEmail.value.trim();
    const password = editPassword.value;
    const confirmPassword = editConfirmPassword.value;

    if (!username || !email) {
      msg.textContent = "Username and email are required.";
      msg.className = "error";
      return;
    }

    if (password && password !== confirmPassword) {
      msg.textContent = "Passwords do not match.";
      msg.className = "error";
      return;
    }

    const payload = { username, email };
    if (password) {
      payload.password = password;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    fetch("http://localhost:8000/backend/api/update_profile.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        msg.textContent = data.message;
        msg.className = data.success ? "success" : "error";
        if (data.success) {
          setTimeout(() => window.location.reload(), 3000);
          window.location.href = "index.html";
        }
      })
      .catch((err) => {
        console.error(err);
        msg.textContent = "Error communicating with server.";
        msg.className = "error";
      })
      .finally(() => {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Changes";
      });
  });
});
