'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('login');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Auth State
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);

    // 3D Parallax State
    const containerRef = useRef(null);
    const cardRef = useRef(null);
    const [mouse, setMouse] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const user = localStorage.getItem('nexus_user');
        if (user) router.push('/');
    }, [router]);

    // Handle Mouse/Touch Move for Parallax
    const handleMove = (e) => {
        if (!containerRef.current) return;

        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        const { innerWidth, innerHeight } = window;

        // Normalize position (-1 to 1)
        const x = (clientX / innerWidth) * 2 - 1;
        const y = (clientY / innerHeight) * 2 - 1;

        setMouse({ x, y });

        // Apply Tilt to Card
        if (cardRef.current) {
            const rotX = y * -10;
            const rotY = x * 10;
            cardRef.current.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;
        }
    };

    const handleMouseLeave = () => {
        setMouse({ x: 0, y: 0 });
        if (cardRef.current) {
            cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        }
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const endpoint = activeTab === 'login' ? '/api/signin' : '/api/register';
        const payload = activeTab === 'login'
            ? { email: formData.email, password: formData.password }
            : { username: formData.username, email: formData.email, password: formData.password };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (data.success) {
                localStorage.setItem('nexus_user', JSON.stringify(data.user));
                router.push('/');
            } else {
                setError(data.error || 'Authentication failed');
            }
        } catch (err) {
            setError('Connection failed. Please check your network.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMove}
            onTouchMove={handleMove}
            onMouseLeave={handleMouseLeave}
            className="min-h-screen w-full flex items-center justify-center bg-[#020617] relative overflow-hidden perspective-1000"
        >
            {/* --- 3D Background Elements --- */}

            {/* Floating Orb 1 (Cyan) */}
            <div
                className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-40 pointer-events-none transition-transform duration-100 ease-out"
                style={{
                    background: 'radial-gradient(circle at 30% 30%, #22d3ee, transparent 70%)',
                    top: '-10%',
                    left: '-10%',
                    transform: `translate(${mouse.x * -50}px, ${mouse.y * -50}px)`
                }}
            />

            {/* Floating Orb 2 (Purple) */}
            <div
                className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-30 pointer-events-none transition-transform duration-100 ease-out"
                style={{
                    background: 'radial-gradient(circle at 70% 70%, #a855f7, transparent 70%)',
                    bottom: '-10%',
                    right: '-10%',
                    transform: `translate(${mouse.x * 40}px, ${mouse.y * 40}px)`
                }}
            />

            {/* Depth Grid (Floor) */}
            <div
                className="absolute bottom-0 w-[200%] h-[50%] opacity-20 pointer-events-none"
                style={{
                    background: 'linear-gradient(transparent 0%, #3b82f6 100%)',
                    transform: 'rotateX(70deg) translateY(20%)',
                    maskImage: 'linear-gradient(to top, black, transparent)'
                }}
            >
                <div className="w-full h-full bg-[size:50px_50px] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)]"></div>
            </div>

            {/* --- Floating Music Icons --- */}
            {[
                { icon: 'fa-music', top: '20%', left: '15%', delay: '0s', speed: 20 },
                { icon: 'fa-headphones', top: '15%', right: '20%', delay: '1s', speed: -15 },
                { icon: 'fa-guitar', bottom: '25%', left: '25%', delay: '2s', speed: 10 },
                { icon: 'fa-compact-disc', bottom: '30%', right: '15%', delay: '0.5s', speed: -25 },
                { icon: 'fa-sliders-h', top: '40%', right: '10%', delay: '1.5s', speed: 15 },
                { icon: 'fa-microphone-alt', top: '60%', left: '10%', delay: '2.5s', speed: -10 },
            ].map((item, index) => (
                <div
                    key={index}
                    className="absolute text-white/5 pointer-events-none animate-float"
                    style={{
                        top: item.top,
                        bottom: item.bottom,
                        left: item.left,
                        right: item.right,
                        fontSize: 'clamp(3rem, 5vw, 6rem)',
                        animationDelay: item.delay,
                        transform: `translate(${mouse.x * item.speed}px, ${mouse.y * item.speed}px) rotate(${mouse.x * 10}deg)`,
                        transition: 'transform 0.1s ease-out',
                        zIndex: 0
                    }}
                >
                    <i className={`fas ${item.icon}`}></i>
                </div>
            ))}


            {/* --- Main 3D Card --- */}
            <div
                ref={cardRef}
                className="relative z-10 w-[90%] max-w-[420px] transition-transform duration-200 ease-out"
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* 3D Floating Avatar/Logo */}
                <div
                    className="absolute -top-20 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-20 animate-float"
                    style={{
                        transform: `translateZ(50px) translateX(-50%)`, // Push out in Z space
                        background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #a855f7 50%, #3b82f6 100%)'
                    }}
                >
                    <div className="absolute inset-2 rounded-full border border-white/30"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fas fa-cube text-white text-4xl drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]"></i>
                    </div>
                </div>


                {/* Glass Panel */}
                <div className="bg-slate-900/60 backdrop-blur-2xl border border-white/10 p-8 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)]">

                    {/* Header space for Avatar */}
                    <div className="h-12"></div>

                    <div className="text-center mb-8 relative" style={{ transform: 'translateZ(20px)' }}>
                        <h1 className="text-4xl font-bold text-white tracking-tight mb-2 drop-shadow-lg">NEXUS</h1>
                        <p className="text-slate-400 font-medium">Enter the Soundscape</p>
                    </div>

                    {/* 3D Segmented Control */}
                    <div className="flex p-1 bg-black/40 rounded-2xl mb-8 relative border border-white/5" style={{ transform: 'translateZ(30px)' }}>
                        <div
                            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white/10 rounded-xl transition-all duration-300 ease-out border border-white/10 shadow-lg ${activeTab === 'signup' ? 'left-[calc(50%+2px)]' : 'left-1'}`}
                        ></div>
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-3 text-sm font-bold relative z-10 transition-colors ${activeTab === 'login' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            LOGIN
                        </button>
                        <button
                            onClick={() => setActiveTab('signup')}
                            className={`flex-1 py-3 text-sm font-bold relative z-10 transition-colors ${activeTab === 'signup' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            SIGN UP
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleAuth} className="space-y-5" style={{ transform: 'translateZ(20px)' }}>
                        {activeTab === 'signup' && (
                            <div className="group relative">
                                <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors"></i>
                                <input
                                    type="text"
                                    placeholder="Username"
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 focus:bg-black/60 transition-all font-medium"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    required
                                />
                            </div>
                        )}

                        <div className="group relative">
                            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors"></i>
                            <input
                                type="email"
                                placeholder="Email Address"
                                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 focus:bg-black/60 transition-all font-medium text-base"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                autoCapitalize="none"
                                autoCorrect="off"
                            />
                        </div>

                        <div className="group relative">
                            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors"></i>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 focus:bg-black/60 transition-all font-medium"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                autoCapitalize="none"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 mt-4 bg-gradient-to-r from-primary to-accent rounded-2xl text-white font-bold text-lg shadow-[0_10px_30px_rgba(59,130,246,0.4)] hover:shadow-[0_15px_40px_rgba(59,130,246,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ transform: 'translateZ(10px)' }}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-circle-notch fa-spin"></i> Processing
                                </span>
                            ) : (
                                activeTab === 'login' ? 'Access Terminal' : 'Initialize Identity'
                            )}
                        </button>
                    </form>

                    {error && (
                        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm text-center font-medium animate-pulse" style={{ transform: 'translateZ(10px)' }}>
                            <i className="fas fa-exclamation-circle mr-2"></i> {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
