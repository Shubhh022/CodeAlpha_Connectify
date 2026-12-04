
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user) {
    window.location.href = "login.html";
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", function() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Load profile
async function loadProfile() {
    try {
        const response = await fetch("/api/profile/" + user.id);
        const data = await response.json();

        document.getElementById("profileUsername").innerText = data.username;
        document.getElementById("profileBio").innerText =
            data.bio || "No bio added yet.";

        document.getElementById("bioInput").value = data.bio || "";

        document.getElementById("totalPosts").innerText = data.totalPosts;
        document.getElementById("totalFollowers").innerText = data.totalFollowers;
        document.getElementById("totalFollowing").innerText = data.totalFollowing;

    } catch (error) {
        document.getElementById("profileUsername").innerText =
            "Unable to load profile.";
    }
}

// Save bio
document.getElementById("saveBioBtn").addEventListener("click", async function() {
    const bio = document.getElementById("bioInput").value.trim();

    try {
        const response = await fetch("/api/profile/bio", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ bio: bio })
        });

        const data = await response.json();

        document.getElementById("bioMessage").innerText = data.message;

        if (response.ok) {
            document.getElementById("profileBio").innerText =
                bio || "No bio added yet.";
        }

    } catch (error) {
        document.getElementById("bioMessage").innerText =
            "Unable to update bio.";
    }
});

// Load my posts
async function loadMyPosts() {
    try {
        const response = await fetch("/api/posts/user/" + user.id);
        const posts = await response.json();

        const container = document.getElementById("myPosts");
        container.innerHTML = "";

        posts.forEach(function(post) {
            const postCard = document.createElement("div");
            postCard.className = "post-card";

            const content = document.createElement("p");
            content.innerText = post.content;

            const date = document.createElement("small");
            date.innerText = new Date(post.created_at).toLocaleString();

            postCard.appendChild(content);
            postCard.appendChild(date);
            container.appendChild(postCard);
        });

    } catch (error) {
        document.getElementById("myPosts").innerText =
            "Unable to load posts.";
    }
}

loadProfile();
loadMyPosts();
