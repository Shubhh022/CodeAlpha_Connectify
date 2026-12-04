
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginBox = document.getElementById("loginBox");
const registerBox = document.getElementById("registerBox");

const message = document.getElementById("message");

// Show Registration Form
document.getElementById("showRegister").addEventListener("click", function(e) {
    e.preventDefault();

    loginBox.style.display = "none";
    registerBox.style.display = "block";

    message.innerText = "";
});

// Show Login Form
document.getElementById("showLogin").addEventListener("click", function(e) {
    e.preventDefault();

    registerBox.style.display = "none";
    loginBox.style.display = "block";

    message.innerText = "";
});

// Registration
registerForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const username = document.getElementById("registerUsername").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();
        message.innerText = data.message;

        if (response.ok) {
            registerForm.reset();
        }
    } catch (error) {
        message.innerText = "Registration failed. Please try again.";
    }
});

// Login
loginForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            window.location.href = "index.html";
        } else {
            message.innerText = data.message;
        }
    } catch (error) {
        message.innerText = "Login failed. Please try again.";
    }
});
