document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path === '/' || path === '/index.html') {
        loadPosts();
    } else if (path.endsWith('create.html')) {
    } else if (path.endsWith('post.html')) {
        loadPostDetail();
    }
});

async function loadPosts() {
    const container = document.getElementById('posts');
    if (!container) return;

    try {
        const res = await fetch('/get_posts');
        if (!res.ok) throw new Error(`Ошибка ${res.status}`);
        const posts = await res.json();

        if (posts.length === 0) {
            container.innerHTML = '<div class="empty">Пока нет ни одного поста. Создайте первый!</div>';
            return;
        }

        container.innerHTML = posts.map(post => `
            <div class="post-card" onclick="location.href='post.html?id=${post.id}'">
                <h3>${escapeHtml(post.title)}</h3>
                <p class="post-text">${escapeHtml(post.text)}</p>
                <p class="post-author">Автор: ${escapeHtml(post.author || 'Аноним')}</p>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
        container.innerHTML = '<div class="empty" style="color: #e5505e;">Не удалось загрузить посты</div>';
    }
}

async function createPost() {
    const author = document.getElementById('author')?.value.trim() || 'Аноним';
    const title = document.getElementById('title')?.value.trim();
    const text = document.getElementById('text')?.value.trim();
    if (!title || !text) {
        alert('Заполните заголовок и содержание');
        return;
    }
    try {
        const res = await fetch('/create_post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author, title, text })
        });
        if (!res.ok) throw new Error('Ошибка создания');
        window.location.href = 'index.html';
    } catch (err) {
        alert('Не удалось создать пост');
        console.error(err);
    }
}

async function loadPostDetail() {
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('id');
    if (!postId) {
        document.getElementById('postContainer').innerHTML = '<p>Пост не найден</p>';
        return;
    }

    try {
        const res = await fetch(`/get_post/${postId}`);
        if (!res.ok) throw new Error('Пост не найден');
        const post = await res.json();
        renderPostView(post);
    } catch (err) {
        document.getElementById('postContainer').innerHTML = '<p style="color:red;">Ошибка загрузки поста</p>';
    }
}

function renderPostView(post) {
    const container = document.getElementById('postContainer');
    container.innerHTML = `
        <div id="viewMode">
            <h1 class="post-title">${escapeHtml(post.title)}</h1>
            <p class="post-text">${escapeHtml(post.text)}</p>
            <p class="post-author">Автор: ${escapeHtml(post.author || 'Аноним')}</p>
            <div class="actions">
                <button class="btn btn-primary" onclick="enableEditMode(${post.id})">✎ Редактировать</button>
                <button class="btn btn-danger" onclick="deletePost(${post.id})">🗑 Удалить</button>
            </div>
        </div>
        <div id="editMode" class="edit-fields">
            <label for="editAuthor">Автор</label>
            <input id="editAuthor" value="${escapeHtml(post.author || '')}">
            <label for="editTitle">Заголовок</label>
            <input id="editTitle" value="${escapeHtml(post.title)}">
            <label for="editText">Содержание</label>
            <textarea id="editText" rows="5">${escapeHtml(post.text)}</textarea>
            <div class="actions">
                <button class="btn btn-primary" onclick="saveEdit(${post.id})">💾 Сохранить</button>
                <button class="btn btn-ghost" onclick="cancelEdit()">Отмена</button>
            </div>
        </div>
    `;
}
function enableEditMode(postId) {
    document.getElementById('viewMode').style.display = 'none';
    document.getElementById('editMode').style.display = 'block';
}

function cancelEdit() {
    document.getElementById('viewMode').style.display = 'block';
    document.getElementById('editMode').style.display = 'none';
}

async function saveEdit(postId) {
    const author = document.getElementById('editAuthor').value.trim() || 'Аноним';
    const title = document.getElementById('editTitle').value.trim();
    const text = document.getElementById('editText').value.trim();
    if (!title || !text) {
        alert('Пожалуйста, заполните заголовок и содержание');
        return;
    }
    try {
        const res = await fetch(`/update_post/${postId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author, title, text })
        });
        if (!res.ok) throw new Error('Ошибка обновления');
        location.reload();
    } catch (err) {
        alert('Не удалось обновить пост');
    }
}

async function deletePost(postId) {
    if (!confirm('Вы уверены, что хотите удалить пост?')) return;
    try {
        const res = await fetch(`/delete_post/${postId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Ошибка удаления');
        window.location.href = 'index.html';
    } catch (err) {
        alert('Не удалось удалить пост');
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}