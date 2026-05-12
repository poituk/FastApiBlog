async function loadPosts() {
    console.log("1. Функция loadPosts вызвана");
    const res = await fetch('/get_posts');
    console.log(res)
    const posts = await res.json();
    const html = posts.map(post => `
        <div class="post-card">
            <h3>${post.title}</h3>
            <p class="post-text">${post.text}</p>
            <p class="post-author">Автор: ${post.author}</p>
        </div>
    `).join('');

    document.getElementById('posts').innerHTML = html;
    console.log(`Загружено ${posts.length} постов`);
}

async function createPost() {
    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    await fetch('/create_post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
    });
    loadPosts();
}

loadPosts();