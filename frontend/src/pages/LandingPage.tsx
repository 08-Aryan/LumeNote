import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Zap, Layout } from 'lucide-react';
import { useIsAuthenticated } from '@/store';

const LandingPage = () => {
    const isAuthenticated = useIsAuthenticated();
    const navigate = useNavigate();
    console.log('Rendering LandingPage component');

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            {/* Hero Section */}
            <main className="flex-1">
                <section className="relative pt-32 pb-20 px-4 overflow-hidden">
                    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]" />
                    <div className="absolute inset-0 flex items-center justify-center bg-background [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />

                    <div className="relative max-w-5xl mx-auto text-center z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            v1.0 is now live
                        </div>

                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            Write smarter. <br />
                            <span className="text-primary">Think clearer.</span>
                        </h1>

                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-100">
                            A distraction-free, markdown-first note-taking app designed for developers and thinkers.
                            Capture ideas instantly with our powerful editor.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-16 duration-700 delay-200">
                            {isAuthenticated ? (
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="px-8 py-4 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all flex items-center gap-2 text-lg shadow-lg shadow-primary/25"
                                >
                                    Open Notes
                                    <ArrowRight size={20} />
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="px-8 py-4 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all flex items-center gap-2 text-lg shadow-lg shadow-primary/25"
                                    >
                                        Get Started
                                        <ArrowRight size={20} />
                                    </button>
                                    <a
                                        href="#features"
                                        className="px-8 py-4 rounded-full bg-muted text-foreground font-semibold hover:bg-muted/80 transition-all"
                                    >
                                        Learn more
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-24 bg-card/30 border-t border-border/50">
                    <div className="max-w-6xl mx-auto px-4">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl font-bold mb-4">Built for flow state</h2>
                            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                                Everything you need to write effectively, nothing you don't.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard
                                icon={<FileText className="h-8 w-8 text-blue-500" />}
                                title="Markdown First"
                                description="Write naturally with standard Markdown. WYSIWYG preview included via MDX Editor."
                            />
                            <FeatureCard
                                icon={<Zap className="h-8 w-8 text-yellow-500" />}
                                title="Lightning Fast"
                                description="Instant load times and real-time saving. Your thoughts, captured immediately."
                            />
                            <FeatureCard
                                icon={<Layout className="h-8 w-8 text-purple-500" />}
                                title="Clean Interface"
                                description="Minimalist design that stays out of your way. Focus on your content, not the UI."
                            />
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-12 border-t border-border/50 bg-background">
                <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
                            <span className="font-bold text-primary">L</span>
                        </div>
                        <span className="font-bold text-lg">LumeNotes</span>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
                        <a href="#" className="hover:text-foreground transition-colors">About</a>
                        <a href="#" className="hover:text-foreground transition-colors">Contact</a>
                    </div>

                    <div className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} LumeNotes. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="p-6 rounded-2xl bg-background border border-border/50 hover:border-primary/50 transition-colors group">
        <div className="mb-4 p-3 rounded-xl bg-card w-fit group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">
            {description}
        </p>
    </div>
);

export default LandingPage;
