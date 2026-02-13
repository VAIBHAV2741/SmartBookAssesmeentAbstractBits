"use client";

import { supabase } from "@/lib/supabase";

export default function LoginPage() {
    const handleLogin = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: window.location.origin,
            },
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center">
            <button
                onClick={handleLogin}
                className="px-6 py-3 bg-black text-white rounded-lg"
            >
                Sign in with Google
            </button>
        </div>
    );
}
