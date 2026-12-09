import { useEffect, useState } from 'react';
import api from '../api/axios';
import BlurImage from '../components/common/BlurImage';

export default function JournalPage() {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    api.get('/content/journal').then(({ data }) => setPosts(data.posts || []));
  }, []);

  if (selectedPost) {
    return (
      <article className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        <button
          onClick={() => setSelectedPost(null)}
          className="text-xs uppercase tracking-widest text-gold-500"
        >
          ← Back to Journal
        </button>
        <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark">
          {selectedPost.category} • {selectedPost.readTime}
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif">{selectedPost.title}</h1>
        <div className="aspect-[16/9] overflow-hidden rounded-xs">
          <BlurImage src={selectedPost.coverImage} alt={selectedPost.title} />
        </div>
        <p className="text-base leading-relaxed whitespace-pre-line text-muted-light dark:text-muted-dark">
          {selectedPost.content}
        </p>
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">Stories & Guides</p>
        <h1 className="text-4xl sm:text-6xl">The Journal</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post) => (
          <div
            key={post._id}
            onClick={() => setSelectedPost(post)}
            className="cursor-pointer group space-y-3"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-xs">
              <BlurImage src={post.coverImage} alt={post.title} className="group-hover:scale-105" />
            </div>
            <p className="text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400">
              {post.category} • {post.readTime}
            </p>
            <h2 className="text-2xl font-serif group-hover:text-gold-500 transition-colors">
              {post.title}
            </h2>
            <p className="text-sm text-muted-light dark:text-muted-dark line-clamp-2">
              {post.excerpt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}