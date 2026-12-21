
import { useEffect, useState, useRef } from 'react';
import { Heart, MessageCircle, Send, Trash2, ImagePlus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ProfileMenu from '../components/profile/ProfileMenu';

function Feed() {

    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [text, setText] = useState("");
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);
    const [error, setError] = useState("");
    const [commentInputs, setCommentInputs] = useState({});
    const submitLock = useRef(false);
    const likeLocks = useRef(new Set());
    const commentLocks = useRef(new Set());

    const fetchPosts = async () => {
        try {
            const { data } = await api.get("/posts");
            setPosts(data.posts || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load posts");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const createPost = async (e) => {
        e.preventDefault();

        if (submitLock.current) return;
        if (!text.trim() && !image) return;

        submitLock.current = true;
        setPublishing(true);
        setError("");

        try {
            const formData = new FormData();

            formData.append("text", text);

            if (image) {
                formData.append("image", image);
            }

            const { data } = await api.post("/posts", formData);
            setPosts((prev) => [data.post, ...prev]);
            setText("");
            setImage(null);

            const fileInput = document.getElementById("post-image");
            if (fileInput) fileInput.value = "";
        } catch (err) {
            setError(err.response?.data?.message || "Could not create post");
        } finally {
            submitLock.current = false;
            setPublishing(false);
        }
    };

    const toggleLike = async (postId) => {
        if (likeLocks.current.has(postId)) return;

        likeLocks.current.add(postId);

        try {
            const { data } = await api.post(`/posts/${postId}/like`);

            setPosts((prev) =>
                prev.map((post) =>
                    post._id === postId
                        ? {
                            ...post,
                            likes: data.isLiked
                                ? [...post.likes, user]
                                : post.likes.filter((like) => like._id !== user._id),
                        }
                        : post
                )
            );
        } catch (err) {
            setError(err.response?.data?.message || "Could not update like");
        } finally {
            likeLocks.current.delete(postId);
        }
    };

    const addComment = async (postId) => {
        const commentText = commentInputs[postId]?.trim();

        if (!commentText) return;

        if (commentLocks.current.has(postId)) return;

        commentLocks.current.add(postId);

        try {
            const { data } = await api.post(`/posts/${postId}/comments`, {
                text: commentText,
            });

            setPosts((prev) =>
                prev.map((post) =>
                    post._id === postId
                        ? {
                            ...post,
                            comments: data.comments,
                        }
                        : post
                )
            );

            setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
        } catch (err) {
            setError(err.response?.data?.message || "Could not add comment");
        } finally {
            commentLocks.current.delete(postId);
        }
    };

    const deletePost = async (postId) => {
        try {
            await api.delete(`/posts/${postId}`);
            setPosts((prev) => prev.filter((post) => post._id !== postId));
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete post");
        }
    };

    if (loading) return <p className="loading">Loading feed...</p>;

    return (
        <main className="feed-container">
            <header className="feed-header">
                <h1>3W Social</h1>
                <ProfileMenu />
            </header>

            <section className="feed-content">
                <form className="create-post" onSubmit={createPost}>
                    <h2>Create a post</h2>
                    <textarea
                        placeholder="What's happening?"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={2000}
                        disabled={publishing}
                    />

                    <div className="image-upload">
                        <label htmlFor="post-image">
                            <ImagePlus size={18} />
                            Add Image
                        </label>
                        <input
                            id="post-image"
                            type="file"
                            accept="image/*"
                            disabled={publishing}
                            onChange={(e) => setImage(e.target.files[0] || null)}
                        />
                    </div>

                    {image && (
                        <div className="selected-image">
                            <span>{image.name}</span>
                            <button
                                type="button"
                                disabled={publishing}
                                onClick={() => {
                                    setImage(null);
                                    const fileInput = document.getElementById("post-image");

                                    if (fileInput) {
                                        fileInput.value = "";
                                    }
                                }}
                            >
                                <X size={16} />
                                Remove
                            </button>
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={publishing || (!text.trim() && !image)}
                    >
                        <Send size={16} />
                        {publishing ? "Publishing..." : "Publish"}
                    </button>
                </form>

                {error && <p className="error-message">{error}</p>}

                <h2 className="feed-title">Community Feed</h2>

                {posts.length === 0 && (
                    <p className="empty-feed">
                        No posts yet. Be the first to post!
                    </p>
                )}

                {posts.map((post) => {
                    const isLiked = post.likes?.some(
                        (like) => like._id === user?._id
                    );

                    return (
                        <article className="post-card" key={post._id}>
                            <div className="post-author">
                                <div className="avatar">
                                    {post.user?.username?.[0]?.toUpperCase() || "U"}
                                </div>
                                <div>
                                    <strong>{post.user?.username || "User"}</strong>
                                    <small>
                                        {new Date(post.createdAt).toLocaleString()}
                                    </small>
                                </div>
                            </div>

                            {post.text && <p className="post-text">{post.text}</p>}

                            {post.image && (
                                <img
                                    className="post-image"
                                    src={post.image}
                                    alt="Post attachment"
                                    loading="lazy"
                                />
                            )}

                            <div className="post-actions">
                                <button
                                    className={isLiked ? "liked action-btn" : "action-btn"}
                                    onClick={() => toggleLike(post._id)}
                                >
                                    <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
                                    {post.likes?.length || 0} Likes
                                </button>

                                <span className="action-btn">
                                    <MessageCircle size={18} />
                                    {post.comments?.length || 0} Comments
                                </span>

                                {post.user?._id === user?._id && (
                                    <button
                                        className="action-btn delete-btn"
                                        onClick={() => deletePost(post._id)}
                                    >
                                        <Trash2 size={17} /> Delete
                                    </button>
                                )}
                            </div>

                            <div className="comments-section">
                                {post.comments?.map((comment) => (
                                    <div className="comment" key={comment._id}>
                                        <strong>{comment.user?.username || "User"}</strong>
                                        <span>{comment.text}</span>
                                    </div>
                                ))}

                                <div className="comment-input">
                                    <input
                                        type="text"
                                        placeholder="Write a comment..."
                                        value={commentInputs[post._id] || ""}
                                        onChange={(e) =>
                                            setCommentInputs((prev) => ({
                                                ...prev,
                                                [post._id]: e.target.value,
                                            }))
                                        }
                                        maxLength={500}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                addComment(post._id);
                                            }
                                        }}
                                    />
                                    <button onClick={() => addComment(post._id)}>
                                        <Send size={16} />
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </section>
        </main>
    );
}

export default Feed;
