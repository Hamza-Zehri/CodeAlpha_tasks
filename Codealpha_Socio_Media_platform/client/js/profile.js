const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const currentUser = JSON.parse(localStorage.getItem('user'));

if (!token) window.location.href = 'auth.html';

const urlParams = new URLSearchParams(window.location.search);
const profileUsername = urlParams.get('username') || currentUser.username;

async function fetchProfile() {
    try {
        const res = await fetch(`${API_URL}/users/${profileUsername}`);
        if (res.status === 401) return logout();
        const user = await res.json();
        if (user && user.id) renderProfile(user);
    } catch (err) {
        console.error(err);
    }
}

function renderProfile(user) {
    document.getElementById('profile-avatar').src = user.profilePic || `https://ui-avatars.com/api/?name=${user.username}&background=random`;
    document.getElementById('profile-name').innerText = user.username;
    document.getElementById('profile-bio').innerText = user.bio || 'Professional socio-connection user.';
    document.getElementById('stat-posts').innerText = user.Posts.length;
    document.getElementById('stat-followers').innerText = user.Followers.length;
    document.getElementById('stat-following').innerText = user.Following.length;

    const actionContainer = document.getElementById('action-buttons');
    if (currentUser.id === user.id) {
        actionContainer.innerHTML = `
            <button onclick="openEditModal()" class="modern-btn" style="background:var(--glass)">
                <i class="fas fa-edit"></i> Edit Profile
            </button>
        `;
        // Pre-fill modal
        document.getElementById('edit-bio').value = user.bio || '';
        document.getElementById('edit-avatar').value = user.profilePic || '';
    } else {
        const isFollowing = user.Followers.some(f => f.id === currentUser.id);
        actionContainer.innerHTML = `
            <button onclick="toggleFollow(${user.id})" class="modern-btn" style="${isFollowing ? 'background:var(--glass)' : ''}">
                <i class="fas fa-user-${isFollowing ? 'minus' : 'plus'}"></i> ${isFollowing ? 'Unfollow' : 'Follow'}
            </button>
        `;
    }

    renderPosts(user.Posts, user);
}

function renderPosts(posts, user) {
    const list = document.getElementById('profile-posts');
    if (posts.length === 0) {
        list.innerHTML = `<div class="glass-panel" style="padding:40px; text-align:center; color:var(--text-muted)">No posts to show yet.</div>`;
        return;
    }

    list.innerHTML = posts.map(post => `
        <div class="glass-panel post-modern">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px">
                <div style="display:flex; align-items:center; gap:12px">
                    <img src="${user.profilePic || `https://ui-avatars.com/api/?name=${user.username}&background=random`}" class="avatar-md">
                    <div>
                        <h4 style="margin:0">${user.username}</h4>
                        <small style="color:var(--text-muted)">${new Date(post.createdAt).toLocaleDateString()}</small>
                    </div>
                </div>
                ${currentUser.id === user.id ? `
                    <button onclick="deletePost(${post.id})" style="background:transparent; border:none; color:var(--text-muted); cursor:pointer">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                ` : ''}
            </div>
            <div style="margin-bottom:16px; font-size:1.05rem">${post.content}</div>
            ${post.imageUrl ? `<img src="http://localhost:5000${post.imageUrl}" style="width:100%; border-radius:16px; object-fit:cover; max-height:400px; margin-bottom:16px">` : ''}
            
            <div style="display:flex; gap:24px; color:var(--text-muted); padding-top:12px; border-top: 1px solid var(--glass-border)">
                <span style="cursor:default; display:flex; align-items:center; gap:8px">
                    <i class="far fa-heart"></i> ${post.LikedBy ? post.LikedBy.length : 0}
                </span>
                <span onclick="toggleComments(${post.id})" style="cursor:pointer; display:flex; align-items:center; gap:8px">
                    <i class="far fa-comment"></i> ${post.Comments ? post.Comments.length : 0}
                </span>
            </div>

            <div id="comments-${post.id}" style="display:none; margin-top:20px; padding-top:20px; border-top: 1px solid var(--glass-border)">
                <div id="comment-list-${post.id}">
                    ${(post.Comments || []).map(c => `
                        <div style="display:flex; gap:12px; margin-bottom:16px">
                            <img src="${c.User.profilePic || `https://ui-avatars.com/api/?name=${c.User.username}&background=random`}" class="avatar-sm">
                            <div style="background:var(--bg-body); padding:10px 16px; border-radius:12px; flex:1; border: 1px solid var(--border)">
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
            fetchProfile();
        }
    } catch (err) {
        console.error(err);
    }
}

function toggleComments(postId) {
    const el = document.getElementById(`comments-${postId}`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
        const res = await fetch(`${API_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchProfile();
    } catch (err) {
        console.error(err);
    }
}

function openEditModal() {
    document.getElementById('edit-modal').style.display = 'flex';
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

async function saveProfile() {
    const bio = document.getElementById('edit-bio').value;
    const profilePic = document.getElementById('edit-avatar').value;

    try {
        const res = await fetch(`${API_URL}/users/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ bio, profilePic })
        });
        if (res.ok) {
            const updated = await res.json();
            localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updated }));
            closeEditModal();
            fetchProfile();
        } else if (res.status === 401) {
            logout();
        }
    } catch (err) {
        console.error(err);
    }
}

async function toggleFollow(userId) {
    try {
        const res = await fetch(`${API_URL}/users/${userId}/follow`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) return logout();
        fetchProfile();
    } catch (err) {
        console.error(err);
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'auth.html';
}

fetchProfile();
