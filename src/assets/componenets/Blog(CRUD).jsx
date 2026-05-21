import React, { useState, useEffect } from 'react';
import { db } from "./fire.js";
import "./blog.css";
import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp // 👈 Import serverTimestamp for automatic, accurate database times
} from "firebase/firestore";

function Blog() {
    // State for form inputs and blog posts array
    const [posts, setPosts] = useState([]);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState(''); // 👈 Added state for Author
    const [content, setContent] = useState('');
    const [editingId, setEditingId] = useState(null);

    // Firestore collection reference ('crudblog')
    const blogCollectionRef = collection(db, "crudblog");

    // 1. READ: Fetch posts when the component mounts
    const fetchPosts = async () => {
        try {
            const data = await getDocs(blogCollectionRef);
            // Map through documents and save to state
            setPosts(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
        } catch (error) {
            console.error("Error fetching posts:", error);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    // 2. CREATE or UPDATE: Triggered by submitting the form
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                // If we are editing an existing post, update title, author, and content
                const postDoc = doc(db, "crudblog", editingId);
                await updateDoc(postDoc, {
                    title,
                    author, // 👈 Updates author field
                    content
                });
                setEditingId(null); // Reset editing mode
            } else {
                // If we are creating a brand new post, save everything + auto server timestamp
                await addDoc(blogCollectionRef, {
                    title,
                    author, // 👈 Saves author data
                    content,
                    createdAt: serverTimestamp() // 👈 Automatically captures database-level post time
                });
            }

            // Reset form inputs and refresh the list
            setTitle('');
            setAuthor(''); // 👈 Reset author field
            setContent('');
            fetchPosts();
        } catch (error) {
            console.error("Error saving post:", error);
        }
    };

    // 3. DELETE: Triggered by clicking a post's delete button
    const handleDelete = async (id) => {
        try {
            const postDoc = doc(db, "crudblog", id);
            await deleteDoc(postDoc);
            fetchPosts(); // Refresh list after deleting
        } catch (error) {
            console.error("Error deleting post:", error);
        }
    };

    // Helper to populate form fields for editing
    const startEdit = (post) => {
        setEditingId(post.id);
        setTitle(post.title);
        setAuthor(post.author || ''); // 👈 Fills author field for editing
        setContent(post.content);
    };

    // Helper function to turn Firebase Timestamps into readable text string
    const formatTimestamp = (timestamp) => {
        if (!timestamp) return "Just now";
        const date = timestamp.toDate(); // Converts Firestore timestamp to regular JS Date
        return date.toLocaleDateString() + " at " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="blog-container">
            <h2>{editingId ? "📝 Edit Post" : "✨ Create a New Post"}</h2>

            {/* Form for Creating/Updating */}
            <form onSubmit={handleSubmit} className="blog-form">
                <input
                    className="blog-input"
                    type="text"
                    placeholder="Enter an eye-catching title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <input
                    className="blog-input"
                    type="text"
                    placeholder="Your Name (Author)..." // 👈 Added author input field
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    required
                />

                <textarea
                    className="blog-textarea"
                    placeholder="Write your story here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />

                <div className="form-buttons">
                    <button type="submit" className="btn btn-submit">
                        {editingId ? "Update Post" : "Publish Post"}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            className="btn btn-cancel"
                            onClick={() => { setEditingId(null); setTitle(''); setAuthor(''); setContent(''); }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <h2>📰 Blog Feed</h2>

            {/* Rendering the list of posts */}
            <div className="blog-feed">
                {posts.length === 0 ? (
                    <p style={{ color: '#888', textAlign: 'center' }}>No posts found. Start writing above!</p>
                ) : (
                    posts.map((post) => (
                        <div key={post.id} className="blog-card">
                            <h3>{post.title}</h3>

                            {/* Metadata Display Line */}
                            <div style={{ display: 'flex', gap: '15px', color: '#888', fontSize: '0.85rem', margin: '-5px 0 15px 0' }}>
                                <span>✍️ By: <strong>{post.author || 'Anonymous'}</strong></span>
                                <span>📅 {formatTimestamp(post.createdAt)}</span>
                            </div>

                            <p>{post.content}</p>
                            <div className="card-actions">
                                <button className="btn btn-edit" onClick={() => startEdit(post)}>Edit</button>
                                <button className="btn btn-delete" onClick={() => handleDelete(post.id)}>Delete</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Blog;