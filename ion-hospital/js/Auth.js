function signUp() {
  const username = document.getElementById("signupUsername").value;
  const password = document.getElementById("signupPassword").value;

  if (!username || !password) {
    alert("Fill all fields");
    return;
  }

  const user = {
    username: username,
    password: password,
  };

  localStorage.setItem("user", JSON.stringify(user));

  alert("Signup successful");
}

function signIn() {
  const username = document.getElementById("signinUsername").value;
  const password = document.getElementById("signinPassword").value;

  const storedUser = JSON.parse(localStorage.getItem("user"));

  if (
    storedUser &&
    username === storedUser.username &&
    password === storedUser.password
  ) {
    alert("Login successful");
  } else {
    alert("Invalid username or password");
  }
}
