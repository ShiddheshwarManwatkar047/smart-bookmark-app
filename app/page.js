"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [session, setSession] = useState(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [bookmarks, setBookmarks] = useState([]);

  // ================= AUTH =================
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchBookmarks(session.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (session) fetchBookmarks(session.user.id);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // ================= FETCH =================
  const fetchBookmarks = async (userId) => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setBookmarks(data || []);
  };

  // ================= REALTIME =================
  useEffect(() => {
    if (!session) return;

    const channel = supabase
      .channel("realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${session.user.id}`,
        },
        () => {
          fetchBookmarks(session.user.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  // ================= ADD (Instant UI Update) =================
  const handleAdd = async () => {
    if (!title || !url) return;

    let formattedUrl = url.startsWith("http") ? url : `https://${url}`;

    const { data } = await supabase
      .from("bookmarks")
      .insert([
        {
          title,
          url: formattedUrl,
          user_id: session.user.id,
        },
      ])
      .select();

    if (data) {
      setBookmarks((prev) => [data[0], ...prev]);
    }

    setTitle("");
    setUrl("");
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    await supabase.from("bookmarks").delete().eq("id", id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // ================= LOGIN SCREEN =================
  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
        <div className="bg-white/20 backdrop-blur-xl p-10 rounded-3xl shadow-2xl text-center border border-white/30">
          <h1 className="text-4xl font-bold text-white mb-6 tracking-tight">
            Bookmark Manager
          </h1>
          <button
            onClick={() =>
              supabase.auth.signInWithOAuth({ provider: "google" })
            }
            className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:scale-105 transition duration-300 shadow-lg"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  // ================= MAIN UI =================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white p-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold">My Bookmarks</h1>
            <p className="text-gray-400 text-sm mt-1">
              Logged in as {session.user.email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500/80 px-5 py-2 rounded-full hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Add Section */}
        <div className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/10 mb-10">
          <div className="grid md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Website title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="p-4 rounded-xl bg-black/40 border border-gray-700 focus:ring-2 focus:ring-purple-600 outline-none"
            />
            <input
              type="text"
              placeholder="example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="p-4 rounded-xl bg-black/40 border border-gray-700 focus:ring-2 focus:ring-purple-600 outline-none"
            />
            <button
              onClick={handleAdd}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 rounded-xl font-semibold hover:opacity-90 transition shadow-lg"
            >
              Add Bookmark
            </button>
          </div>
        </div>

        {/* List */}
        <div className="grid gap-5">
          {bookmarks.length === 0 && (
            <div className="text-center text-gray-500 py-10">
              No bookmarks yet.
            </div>
          )}

          {bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 flex justify-between items-center hover:bg-white/10 transition"
            >
              <div>
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold text-purple-400 hover:underline"
                >
                  {bookmark.title}
                </a>
                <p className="text-gray-500 text-sm mt-1">
                  {bookmark.url}
                </p>
              </div>

              <button
                onClick={() => handleDelete(bookmark.id)}
                className="text-red-400 hover:text-red-600 text-xl transition"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
