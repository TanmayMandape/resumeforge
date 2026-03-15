import React, { useState } from 'react';
import { auth } from '../firebase';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { LogIn, UserPlus, Mail, Lock, Loader2 } from 'lucide-react';
import { syncUserRecord } from '../services/userService';
import HeroSection from './HeroSection';
import ATSResearchPanel from './ATSResearchPanel';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (isLogin) {
                const { user } = await signInWithEmailAndPassword(auth, email, password);
                console.log("Email Login Successful, syncing user record for:", user.uid);
                await syncUserRecord(user.uid, user.email);
            } else {
                const { user } = await createUserWithEmailAndPassword(auth, email, password);
                console.log("Email Signup Successful, syncing user record for:", user.uid);
                await syncUserRecord(user.uid, user.email);
            }
        } catch (err: any) {
            console.error("Authentication Error:", err);
            setError(err.message || 'An authentication error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError(null);
        setLoading(true);
        const provider = new GoogleAuthProvider();
        try {
            const { user } = await signInWithPopup(auth, provider);
            console.log("Google Login Successful, syncing user record for:", user.uid);
            await syncUserRecord(user.uid, user.email);
        } catch (err: any) {
            console.error("Google Sign-In Error:", err);
            setError(err.message || 'Google Sign-In failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <HeroSection />

            <div className="bg-gray-50 border-t border-gray-100">
                <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-80px)]">
                    {/* LEFT COLUMN: Login Form */}
                    <div className="flex items-center justify-center py-16 px-6 lg:border-r lg:border-gray-100">
                        <div className="w-full max-w-md animate-fadeInUp">
                            <div className="glass rounded-2xl p-10 border border-blue-100 shadow-lg mb-8">
                                <div className="mb-10">
                                    <h1 className="text-4xl font-bold text-gray-900 mb-3">
                                        {isLogin ? 'Welcome Back' : 'Create Account'}
                                    </h1>
                                    <p className="text-xl text-gray-600">
                                        {isLogin ? 'Sign in to generate your ATS resume' : 'Start your journey with ResumeForge'}
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-3">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    placeholder="alex@example.com"
                                                    required
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-3">Password</label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                    placeholder="••••••••"
                                                    required
                                                    disabled={loading}
                                                />
                                            </div>
                                            {error && (
                                                <p className="mt-2 text-sm text-red-500 font-medium flex items-center gap-1">
                                                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                                    {error}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full btn-premium flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-bold text-lg rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                        >
                                            {loading ? <Loader2 className="animate-spin" size={20} /> : isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                                            <span>{isLogin ? 'Sign In to Dashboard' : 'Create My Account'}</span>
                                        </button>

                                        <button
                                            onClick={handleGoogleSignIn}
                                            type="button"
                                            disabled={loading}
                                            className="w-full flex items-center justify-center gap-3 py-4 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-semibold text-gray-700 disabled:opacity-50"
                                        >
                                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                                            Continue with Google
                                        </button>
                                    </div>
                                </form>

                                <div className="mt-10 pt-10 border-t border-gray-100 text-center">
                                    <p className="text-gray-600">
                                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                                        <button
                                            onClick={() => setIsLogin(!isLogin)}
                                            className="text-blue-600 font-bold hover:underline ml-1"
                                        >
                                            {isLogin ? 'Sign Up' : 'Sign In'}
                                        </button>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Research Panel */}
                    <div className="hidden lg:block bg-white">
                        <ATSResearchPanel />
                    </div>

                    {/* Mobile: Research Panel below form */}
                    <div className="lg:hidden bg-white border-t border-gray-100">
                        <ATSResearchPanel />
                    </div>
                </div>
            </div>
        </div>
    );
}
