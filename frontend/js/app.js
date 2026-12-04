
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

// Check login
if (!token || !user) {
    window.location.href = "login.html";
} else {

    // Display logged-in username
    document.getElementById("welcomeUser").innerText =
        "Welcome, " + user.username;

    // Logout
    document.getElementById("logoutBtn").addEventListener("click", function() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });

    // Create Post
    document.getElementById("createPostBtn").addEventListener("click", async function() {

        const content = document.getElementById("postContent").value.trim();

        if (content === "") {
            document.getElementById("postMessage").innerText =
                "Please write something first.";
            return;
        }

        try {
            const response = await fetch("/api/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({ content: content })
            });

            const data = await response.json();

            document.getElementById("postMessage").innerText = data.message;

            if (response.ok) {
                document.getElementById("postContent").value = "";
                loadPosts();
            }

        } catch (error) {
            document.getElementById("postMessage").innerText =
                "Unable to create post.";
        }
    });


    // LIKE A POST
    async function likePost(postId, likeCount) {

        try {
            const response = await fetch("/api/likes/" + postId, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            const data = await response.json();

            if (response.ok) {
                loadPosts();
            } else {
                alert(data.message);
            }

        } catch (error) {
            alert("Unable to like this post.");
        }
    }


    // Load Posts
    async function loadPosts() {

        try {
            const response = await fetch("/api/posts");
            const posts = await response.json();

            const container = document.getElementById("postsContainer");
            container.innerHTML = "";

            posts.forEach(function(post) {

                const postCard = document.createElement("div");
                postCard.className = "post-card";

                // Username
                const heading = document.createElement("h3");
                heading.innerText = post.username;

                // Post content
                const content = document.createElement("p");
                content.innerText = post.content;

                // Post date
                const date = document.createElement("small");
                date.innerText = new Date(post.created_at).toLocaleString();

                // Actions container
                const actions = document.createElement("div");
                actions.className = "post-actions";

                // Like button
                const likeButton = document.createElement("button");
                likeButton.innerText = "Like";

                // Like count
                const likeCount = document.createElement("span");
                likeCount.innerText = "Likes: " + (post.totalLikes || 0);

                // Like button click event
                likeButton.addEventListener("click", function() {
                    likePost(post.id, likeCount);
                });

                // Comment button
                const commentButton = document.createElement("button");
                commentButton.innerText = "Comments";

                commentButton.addEventListener("click", function() {
                    showComments(post.id);
                });

                // Comment section
                const commentSection = document.createElement("div");
                commentSection.id = "comments-" + post.id;
                commentSection.className = "comment-section";

                // Add buttons inside actions container
                actions.appendChild(likeButton);
                actions.appendChild(likeCount);
                actions.appendChild(commentButton);
// Follow button
if (post.user_id !== user.id) {

    const followButton = document.createElement("button");
    followButton.innerText = "Follow";

    followButton.addEventListener("click", async function() {

        try {
            const response = await fetch("/api/followers/" + post.user_id, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            const data = await response.json();

            if (response.ok) {
                followButton.innerText = "Following";
                followButton.disabled = true;
            } else {
                alert(data.message);
            }

        } catch (error) {
            alert("Unable to follow user.");
        }
    });

    actions.appendChild(followButton);
}
                // Add everything to post card
                postCard.appendChild(heading);
                postCard.appendChild(content);
                postCard.appendChild(date);
                postCard.appendChild(actions);
                postCard.appendChild(commentSection);

                container.appendChild(postCard);

            });

        } catch (error) {
            document.getElementById("postsContainer").innerText =
                "Unable to load posts.";
        }
    }

// SHOW AND ADD COMMENTS
async function showComments(postId) {
    const commentSection = document.getElementById("comments-" + postId);

    commentSection.innerHTML = "Loading comments...";

    try {
        const response = await fetch("/api/comments/" + postId);
        const comments = await response.json();

        commentSection.innerHTML = "";

        // Display existing comments
        comments.forEach(function(comment) {
            const commentItem = document.createElement("p");
            commentItem.innerText = comment.username + ": " + comment.content;
            commentSection.appendChild(commentItem);
        });

        // Comment input
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Write a comment...";

        const button = document.createElement("button");
        button.innerText = "Add Comment";

        button.addEventListener("click", async function() {
            const content = input.value.trim();

            if (content === "") {
                alert("Please write a comment.");
                return;
            }

            try {
                const addResponse = await fetch("/api/comments/" + postId, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },
                    body: JSON.stringify({ content: content })
                });

                const data = await addResponse.json();

                if (addResponse.ok) {
                    showComments(postId);
                } else {
                    alert(data.message);
                }

            } catch (error) {
                alert("Unable to add comment.");
            }
        });

        commentSection.appendChild(input);
        commentSection.appendChild(button);

    } catch (error) {
        commentSection.innerText = "Unable to load comments.";
    }
}

    // Load posts when page opens
    loadPosts();
}
