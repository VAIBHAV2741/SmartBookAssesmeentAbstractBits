"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [bookmarks, setBookmarks] = useState<any[]>([]);

  // 1. Handle Authentication State
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const fetchBookmarks = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) console.error("Error fetching bookmarks:", error);
    setBookmarks(data || []);
  }, []);

  // 2. Handle Bookmarks and Realtime Subscription
  useEffect(() => {
    if (!user) {
      setBookmarks([]);
      return;
    }

    fetchBookmarks(user.id);

    const channel = supabase
      .channel('db-changes')
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
        },
        (payload) => {
          if ((payload.new && (payload.new as any).user_id === user.id) ||
            (payload.old && payload.eventType === 'DELETE')) {
            fetchBookmarks(user.id);
          }
        }
      )
      .subscribe(undefined, 30000);

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchBookmarks]);

  const handleAdd = async () => {
    if (!title || !url || !user) return;

    const { error } = await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id,
      },
    ]);

    if (!error) {
      setTitle("");
      setUrl("");
      fetchBookmarks(user.id);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("bookmarks").delete().eq("id", id);
    if (!error) fetchBookmarks(user.id);
  };

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 selection:bg-[#4e95ff]/30">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-[#4e95ff]/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-[#8ab4f8]/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <main className="w-full max-w-2xl relative">
        <header className="mb-12 text-center">
          <h1 className="text-5xl md:text-6xl font-display font-medium tracking-tight mb-4 text-white">
            Smart<span className="text-[#4e95ff]">Book</span>
          </h1>
          <p className="text-[#9aa0a6] text-lg font-sans">
            Your intelligence-backed digital library.
          </p>
        </header>

        {user ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Action Bar */}
            <div className="gemini-glass p-6 rounded-[2rem] shadow-2xl space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  placeholder="What's the title?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="gemini-input"
                />
                <input
                  type="text"
                  placeholder="Paste URL here..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="gemini-input"
                />
                <button
                  onClick={handleAdd}
                  className="gemini-button gemini-button-primary md:w-auto w-full flex-shrink-0"
                >
                  Add Now
                </button>
              </div>
              <div className="flex justify-between items-center px-2">
                <p className="text-sm text-[#9aa0a6]">
                  Signed in as <span className="text-[#e3e3e3]">{user.email}</span>
                </p>
                <button
                  onClick={handleLogout}
                  className="text-sm text-[#7bb1ff] hover:underline"
                >
                  Switch Account
                </button>
              </div>
            </div>

            {/* Bookmark List */}
            <div className="space-y-3">
              {bookmarks.length > 0 ? (
                bookmarks.map((bookmark) => (
                  <div
                    key={bookmark.id}
                    className="gemini-card p-4 flex justify-between items-center group"
                  >
                    <div className="min-w-0 flex-1 pr-4">
                      <h3 className="text-[#e3e3e3] font-medium truncate group-hover:text-[#4e95ff] transition-colors">
                        {bookmark.title}
                      </h3>
                      <p className="text-sm text-[#9aa0a6] truncate mt-0.5">
                        {bookmark.url.replace(/^https?:\/\//, '')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gemini-button gemini-button-secondary py-1.5 px-4 text-xs"
                      >
                        Visit
                      </a>
                      <button
                        onClick={() => handleDelete(bookmark.id)}
                        className="text-[#9aa0a6] hover:text-[#ea4335] p-2 transition-colors rounded-full hover:bg-[#ea4335]/10"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 opacity-40">
                  <div className="w-16 h-16 mx-auto mb-4 border-2 border-dashed border-[#9aa0a6] rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-[#9aa0a6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <p className="font-sans">No bookmarks yet. Add your first one above.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <div className="gemini-glass p-12 rounded-[3rem] shadow-2xl relative overflow-hidden group">
              {/* Abstract decorative element in card */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#4e95ff]/10 blur-[50px] rounded-full group-hover:bg-[#4e95ff]/20 transition-all duration-700" />

              <div className="relative z-10">
                <p className="text-[#9aa0a6] mb-8 max-w-md mx-auto">
                  A modern, secure, and realtime space for all your favorite web destinations.
                  Synchronized across all your devices instantly.
                </p>
                <button
                  onClick={handleLogin}
                  className="gemini-button gemini-button-primary scale-110 !font-display !font-semibold tracking-wide flex items-center gap-2 mx-auto"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.92 3.32-2.08 4.44-1.12 1.12-2.8 2.32-5.76 2.32-4.8 0-8.72-3.88-8.72-8.68s3.92-8.68 8.72-8.68c2.6 0 4.56 1.04 5.96 2.32l2.32-2.32C18.6 1.64 15.84 0 12.48 0 6.48 0 1.6 4.88 1.6 10.8s4.88 10.8 10.88 10.8c3.24 0 5.68-1.08 7.64-3.12 2-2 2.64-4.8 2.64-7.12 0-.44-.04-.88-.12-1.32H12.48z" />
                  </svg>
                  Sign in with Google
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 text-[#444746] text-sm font-sans">
        &copy; {new Date().getFullYear()} SmartBook &bull; Powered by Supabase
      </footer>
    </div>
  );
}
