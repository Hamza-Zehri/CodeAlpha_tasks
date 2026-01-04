const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token) {
    window.location.href = 'auth.html';
}

// Initialize Sidebar & Nav
document.getElementById('nav-username').innerText = user.username;
document.getElementById('nav-user-pic').src = user.profilePic || `https://ui-avatars.com/api/?name=${user.username}&background=random`;
document.getElementById('input-avatar').src = user.profilePic || `https://ui-avatars.com/api/?name=${user.username}&background=random`;
document.getElementById('my-profile-link').href = `profile.html?username=${user.username}`;

async function fetchPosts() {
    try {
        const res = await fetch(`${API_URL}/posts`);
        if (res.status === 401) return logout();
        const posts = await res.json();
        if (Array.isArray(posts)) renderFeed(posts);
    } catch (err) {
        console.error('Error fetching posts:', err);
    }
}

function renderFeed(posts) {
    const feed = document.getElementById('feed');
    feed.innerHTML = posts.map(post => `
        <div class="glass-panel post-modern">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px">
                <div style="display:flex; align-items:center; gap:12px">
                    <img src="${post.User.profilePic || `https://ui-avatars.com/api/?name=${post.User.username}&background=random`}" class="avatar-md">
                    <div>
                        <h4 style="margin:0"><a href="profile.html?username=${post.User.username}" style="color:var(--text-main); text-decoration:none">${post.User.username}</a></h4>
                        <small style="color:var(--text-muted)">${formatDate(post.createdAt)}</small>
                    </div>
                </div>
                ${post.userId === user.id ? `
                    <button onclick="deletePost(${post.id})" style="background:transparent; border:none; color:var(--text-muted); cursor:pointer">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                ` : ''}
            </div>
            
            <div style="margin-bottom:16px; font-size:1.05rem;">
                ${post.content}
            </div>
            
            ${post.imageUrl ? `<img src="http://localhost:5000${post.imageUrl}" style="width:100%; border-radius:16px; margin-bottom:16px; object-fit:cover; max-height:400px">` : ''}
            
            <div style="display:flex; gap:24px; color:var(--text-muted); padding-top:12px; border-top: 1px solid var(--glass-border)">
                <span class="action-btn ${post.LikedBy.some(l => l.id === user.id) ? 'liked' : ''}" onclick="likePost(${post.id})" style="cursor:pointer; display:flex; align-items:center; gap:8px">
                    <i class="${post.LikedBy.some(l => l.id === user.id) ? 'fas' : 'far'} fa-heart"></i> ${post.LikedBy.length}
                </span>
                <span onclick="toggleComments(${post.id})" style="cursor:pointer; display:flex; align-items:center; gap:8px">
                    <i class="far fa-comment"></i> ${post.Comments.length}
                </span>
            </div>

            <div id="comments-${post.id}" style="display:none; margin-top:20px; padding-top:20px; border-top: 1px solid var(--glass-border)">
                <div id="comment-list-${post.id}">
                    ${post.Comments.map(c => `
                        <div style="display:flex; gap:12px; margin-bottom:16px">
                            <img src="${c.User.profilePic || `https://ui-avatars.com/api/?name=${c.User.username}&background=random`}" class="avatar-sm">
                            <div style="background:var(--glass); padding:10px 16px; border-radius:12px; flex:1">
                                <div style="font-weight:600; font-size:0.9rem">${c.User.username}</div>
                                <div style="font-size:0.9rem">${c.content}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div style="display:flex; gap:12px; margin-top:12px">
                    <input type="text" id="comment-input-${post.id}" class="modern-input" placeholder="Write a comment..." style="padding:8px 16px; font-size:0.9rem">
                    <button onclick="addComment(${post.id})" class="modern-btn" style="padding:8px 16px">Post</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function createPost() {
    const content = document.getElementById('post-content').value;
    const imageInput = document.getElementById('post-image');
    const imageFile = imageInput.files[0];
    const btn = document.getElementById('submit-post');

    if (!content && !imageFile) return;

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

    const formData = new FormData();
    formData.append('content', content);
    if (imageFile) formData.append('image', imageFile);

    try {
        const res = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        if (res.ok) {
            document.getElementById('post-content').value = '';
            imageInput.value = '';
            const fileLabel = document.getElementById('file-label');
            if (fileLabel) fileLabel.innerText = 'Media';
            fetchPosts();
        } else {
            if (res.status === 401) return logout();
            const data = await res.json();
            alert(`Post failed: ${data.error}`);
        }
    } catch (err) {
        console.error(err);
        alert('Server connection error. Check if your backend is running.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Post Content <i class="fas fa-paper-plane"></i>';
    }
}

// Add event listener for file change to show label
document.getElementById('post-image')?.addEventListener('change', function (e) {
    const fileName = e.target.files[0]?.name;
    const fileLabel = document.getElementById('file-label');
    if (fileLabel && fileName) {
        fileLabel.innerText = fileName.length > 15 ? fileName.substring(0, 12) + '...' : fileName;
    }
});

async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
        const res = await fetch(`${API_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchPosts();
    } catch (err) {
        console.error(err);
    }
}

async function likePost(postId) {
    try {
        const res = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchPosts();
    } catch (err) {
        console.error(err);
    }
}

async function handleSearch(q) {
    const results = document.getElementById('search-results');
    if (!q || q.length < 2) {
        results.style.display = 'none';
        return;
    }

    try {
        const res = await fetch(`${API_URL}/users/search/${q}`);
        if (res.status === 401) return logout();
        const users = await res.json();
        if (Array.isArray(users) && users.length > 0) {
            results.style.display = 'block';
            results.innerHTML = users.map(u => `
                <a href="profile.html?username=${u.username}" style="display:flex; align-items:center; gap:12px; padding:10px; text-decoration:none; color:var(--text-main)">
                    <img src="${u.profilePic || `https://ui-avatars.com/api/?name=${u.username}&background=random`}" class="avatar-sm">
                    <span>${u.username}</span>
                </a>
            `).join('');
        } else {
            results.style.display = 'none';
        }
    } catch (err) {
        console.error(err);
    }
}

async function fetchSuggestions() {
    try {
        const res = await fetch(`${API_URL}/users/meta/suggestions`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) return logout();
        const users = await res.json();
        if (Array.isArray(users)) {
            document.getElementById('suggestions-list').innerHTML = users.map(u => `
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px">
                    <div style="display:flex; align-items:center; gap:12px">
                        <img src="${u.profilePic || `https://ui-avatars.com/api/?name=${u.username}&background=random`}" class="avatar-sm">
                        <div style="font-weight:600; font-size:0.9rem">${u.username}</div>
                    </div>
                    <a href="profile.html?username=${u.username}" style="color:var(--primary); font-size:0.85rem; font-weight:700">View</a>
                </div>
            `).join('');
        }
    } catch (err) {
        console.error(err);
    }
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value;
    if (!content) return;

    try {
        const res = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ content })
        });
        if (res.status === 401) return logout();
        if (res.ok) {
            input.value = '';
            fetchPosts();
        }
    } catch (err) {
        console.error(err);
    }
}

function toggleComments(postId) {
    const el = document.getElementById(`comments-${postId}`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function logout() {
    localStorage.clear();
    window.location.href = 'auth.html';
}

fetchPosts();
fetchSuggestions();
