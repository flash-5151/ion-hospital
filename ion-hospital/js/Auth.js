function signUp(event) {
  if (event) event.preventDefault();
  const username = document.getElementById("signupUsername").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById(
    "signupConfirmPassword",
  ).value;

  if (!username || !email || !password || !confirmPassword) {
    alert("Please fill all fields.");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  fetch("http://localhost:8000/backend/signup.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      if (data.success) {
        alert("Signup successful!");
        window.location.href = "signin.html";
      } else {
        alert(data.message);
      }
    })
    .catch((err) => {
      console.error("Error:", err);
      alert("Error communicating with the server.");
    });
}

function signIn(event) {
  if (event) event.preventDefault();
  const username = document.getElementById("signinUsername").value;
  const password = document.getElementById("signinPassword").value;

  if (!username || !password) {
    alert("Please fill all fields.");
    return;
  }

  fetch("http://localhost:8000/backend/login.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        alert("Login successful!");
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get("redirect") || "index.html";
        window.location.href = redirect;
      } else {
        alert(data.message);
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Error communicating with the server.");
    });
}
