import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
    Shield, FileText, Lock, ArrowRight, CheckCircle, 
    Star, Users, Activity, Heart, Car, Home, PhoneCall,
    Search, Filter, ExternalLink, Globe
} from 'lucide-react';
import { policiesAPI } from '../services/api';
import Spinner from '../components/common/Spinner';

export default function LandingPage() {
    const navigate = useNavigate();

    const dummyPolicies = [
        {
            id: 1,
            policyName: "LIC Jeevan Anand Plus",
            category: "Life",
            premiumAmount: 1250,
            coverageAmount: 1000000,
            tenure: 180,
            description: "A combination of protection and savings. Provides financial support for the family of the deceased and a lump sum for the surviving policyholder."
        },
        {
            id: 2,
            policyName: "HDFC ERGO Optima Restore",
            category: "Health",
            premiumAmount: 850,
            coverageAmount: 500000,
            tenure: 12,
            description: "Comprehensive health cover with restore benefits. Covers COVID-19, pre & post hospitalization, and 500+ day care procedures."
        },
        {
            id: 3,
            policyName: "ICICI Lombard Car Secure",
            category: "Auto",
            premiumAmount: 3500,
            coverageAmount: 800000,
            tenure: 12,
            description: "Zero depreciation cover for your vehicle with 24x7 roadside assistance and quick cashless claim settlement across India."
        },
        {
            id: 4,
            policyName: "SBI General Home Insurance",
            category: "Home",
            premiumAmount: 2100,
            coverageAmount: 5000000,
            tenure: 36,
            description: "Protect your dream home against fire, earthquakes, and theft. Includes coverage for household appliances and jewelry."
        },
        {
            id: 5,
            policyName: "Star Health Family Red Carpet",
            category: "Health",
            premiumAmount: 1100,
            coverageAmount: 1000000,
            tenure: 12,
            description: "Tailored health insurance for senior citizens and families. No pre-medical screening required for members up to 75 years."
        },
        {
            id: 6,
            policyName: "Tata AIG Travel Guard",
            category: "Travel",
            premiumAmount: 499,
            coverageAmount: 50000,
            tenure: 1,
            description: "Secure your international trips from India. Covers medical emergencies, trip delays, and loss of passport."
        }
    ];

    const getIcon = (category) => {
        switch (category?.toLowerCase()) {
            case 'health': return <Heart className="text-red-500" />;
            case 'life': return <Activity className="text-blue-500" />;
            case 'auto': return <Car className="text-amber-500" />;
            case 'home': return <Home className="text-emerald-500" />;
            default: return <Shield className="text-brand-600" />;
        }
    };

    const [liveUsers, setLiveUsers] = useState(12430);

    useEffect(() => {
        const interval = setInterval(() => {
            setLiveUsers(prev => prev + Math.floor(Math.random() * 5));
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
            {/* AIAssistant is now global, no need to add here */}
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl z-50 border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-600 shadow-glow flex items-center justify-center">
                            <Shield size={22} className="text-white" />
                        </div>
                        <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">SmartSure</span>
                    </div>
                    
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#policies" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors">Explore Policies</a>
                        <a href="#features" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors">Why Us</a>
                        <a href="#how-it-works" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors">How it Works</a>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link to="/login" className="hidden sm:block text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600 transition-colors">Log in</Link>
                        <Link to="/register" className="btn-primary px-6 py-2.5 rounded-full shadow-lg shadow-brand-600/20">
                            Join Now
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-24 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-400/20 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-400/20 rounded-full blur-[120px] animate-pulse delay-700" />
                </div>

                <div className="max-w-7xl mx-auto px-6 text-center space-y-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-900/30 text-brand-700 dark:text-brand-400 text-xs font-bold uppercase tracking-widest animate-bounce">
                        <Star size={14} className="fill-brand-600" />
                        Trusted by {liveUsers.toLocaleString()}+ Customers
                    </div>
                    
                    <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight">
                        Protecting your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-blue-500">tomorrow, today.</span>
                    </h1>
                    
                    <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
                        Experience a new era of insurance management. Smart, secure, and fully digital. 
                        No paperwork, no wait times, just complete peace of mind.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-6">
                        <Link to="/register" className="btn-primary py-5 px-10 text-lg rounded-2xl w-full sm:w-auto shadow-2xl shadow-brand-600/40 transform hover:-translate-y-1 transition-all">
                            Secure My Future <ArrowRight size={22} className="ml-2" />
                        </Link>
                        <a href="#policies" className="btn-secondary py-5 px-10 text-lg rounded-2xl w-full sm:w-auto bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-xl transform hover:-translate-y-1 transition-all">
                            Browse All Policies
                        </a>
                    </div>

                    <div className="pt-16 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                        <div className="flex items-center justify-center gap-2 font-black text-2xl text-slate-400">IRDAI</div>
                        <div className="flex items-center justify-center gap-2 font-black text-2xl text-slate-400">NSE</div>
                        <div className="flex items-center justify-center gap-2 font-black text-2xl text-slate-400">SECURE</div>
                        <div className="flex items-center justify-center gap-2 font-black text-2xl text-brand-600">TRUSTED</div>
                    </div>
                </div>
            </section>

            {/* Explore Policies Section */}
            <section id="policies" className="py-24 bg-white dark:bg-slate-900">
                <div className="max-w-7xl mx-auto px-6 space-y-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-4">
                            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Explore Popular Policies</h2>
                            <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                                Discover a wide range of insurance products tailored to your specific needs and lifestyle.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Link to="/register" className="text-sm font-bold text-brand-600 flex items-center gap-1 hover:underline">
                                View all 100+ policies <ExternalLink size={14} />
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {dummyPolicies.map((policy) => (
                            <div key={policy.id} className="group card p-8 hover:border-brand-500/50 hover:shadow-2xl hover:shadow-brand-500/10 transition-all duration-500 cursor-pointer border-slate-100 dark:border-slate-800 rounded-[2.5rem]">
                                <div className="flex items-start justify-between mb-8">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-brand-50 dark:group-hover:bg-brand-900/30 transition-colors">
                                        {getIcon(policy.category)}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">{policy.category}</div>
                                        <div className="text-2xl font-black text-brand-600">₹{policy.premiumAmount}<span className="text-xs text-slate-400">/mo</span></div>
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-brand-600 transition-colors">{policy.policyName}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8 line-clamp-2">
                                    {policy.description}
                                </p>
                                <div className="flex items-center gap-6 py-4 border-t border-slate-100 dark:border-slate-800">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Coverage</span>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">₹{policy.coverageAmount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tenure</span>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{policy.tenure} Months</span>
                                    </div>
                                </div>
                                <Link to="/login" className="mt-6 w-full py-4 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm flex items-center justify-center gap-2 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-all">
                                    Get Started <ArrowRight size={16} />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Us Section */}
            <section id="features" className="py-24 px-6 overflow-hidden relative">
                 <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <h2 className="text-5xl font-black text-slate-900 dark:text-white leading-tight">The smart way to <br />stay protected.</h2>
                            <p className="text-lg text-slate-600 dark:text-slate-400">
                                We've rebuilt insurance from the ground up to be faster, more transparent, and entirely focused on you.
                            </p>
                        </div>
                        
                        <div className="space-y-6">
                            {[
                                { title: 'AI-Driven Approvals', desc: 'Get your claims approved up to 3x faster with our smart processing.', icon: Activity },
                                { title: 'Zero Paperwork', desc: 'Manage everything from your phone. No physical forms, ever.', icon: FileText },
                                { title: 'Transparent Pricing', desc: 'No hidden fees. You pay exactly what you see on the screen.', icon: Shield }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-5 group">
                                    <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 shrink-0 group-hover:scale-110 transition-transform">
                                        <item.icon size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h4>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="relative">
                        <div className="absolute inset-0 bg-brand-600/10 rounded-[40px] rotate-3 -z-10" />
                        <div className="bg-slate-900 rounded-[40px] p-10 shadow-2xl border border-slate-800 animate-float overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-600/20 blur-3xl rounded-full -mr-16 -mt-16" />
                            <div className="flex items-center justify-between mb-10 relative z-10">
                                <div className="text-white">
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Live Activity Monitor</div>
                                    <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                                        <span className="w-3 h-3 bg-emerald-500 rounded-full animate-ping" />
                                        System Status: Secure
                                    </div>
                                </div>
                                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                                    <Users size={20} />
                                </div>
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <span>User Load</span>
                                        <span className="text-brand-400">High Efficiency</span>
                                    </div>
                                    <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                        <div className="h-full w-3/4 bg-brand-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <span>Security Shield</span>
                                        <span className="text-emerald-400">99.9% Active</span>
                                    </div>
                                    <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                        <div className="h-full w-[90%] bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                                    </div>
                                </div>
                                <div className="pt-6 grid grid-cols-3 gap-4">
                                    <div className="h-24 bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center border border-slate-700 hover:bg-slate-800 transition-colors">
                                        <div className="text-2xl font-black text-white">{(liveUsers/1000).toFixed(1)}k</div>
                                        <div className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Active Users</div>
                                    </div>
                                    <div className="h-24 bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center border border-slate-700 hover:bg-slate-800 transition-colors">
                                        <div className="text-2xl font-black text-emerald-400">98%</div>
                                        <div className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Payout Rate</div>
                                    </div>
                                    <div className="h-24 bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center border border-slate-700 hover:bg-slate-800 transition-colors">
                                        <div className="text-2xl font-black text-white">2min</div>
                                        <div className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Fast Support</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                 </div>
            </section>

            {/* CTA Section */}
            <section className="py-32 px-6">
                <div className="max-w-6xl mx-auto rounded-[3rem] bg-gradient-to-br from-brand-600 to-indigo-700 p-12 md:p-24 text-center text-white relative overflow-hidden shadow-3xl">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
                    
                    <div className="relative z-10 space-y-8">
                        <h2 className="text-4xl md:text-6xl font-black tracking-tight">Ready to join the future?</h2>
                        <p className="text-xl text-brand-100 max-w-2xl mx-auto">
                            It takes less than 2 minutes to secure your account and start exploring policies tailored for you.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                            <Link to="/register" className="btn-primary bg-white text-brand-600 hover:bg-brand-50 border-none py-5 px-12 text-lg rounded-2xl shadow-xl">
                                Create Account
                            </Link>
                            <Link to="/login" className="btn-secondary bg-transparent border-white/30 text-white hover:bg-white/10 py-5 px-12 text-lg rounded-2xl">
                                Back to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 dark:border-slate-800 py-20 bg-white dark:bg-slate-900">
                <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
                    <div className="col-span-2 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
                                <Shield size={18} className="text-white" />
                            </div>
                            <span className="text-xl font-black text-slate-900 dark:text-white">SmartSure</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                            SmartSure is a leading digital insurance platform providing comprehensive coverage solutions for individuals and businesses.
                        </p>
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-brand-600 hover:text-white cursor-pointer transition-all"><Globe size={18} /></div>
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-brand-600 hover:text-white cursor-pointer transition-all"><PhoneCall size={18} /></div>
                        </div>
                    </div>
                    
                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-900 dark:text-white">Products</h4>
                        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><a href="#" className="hover:text-brand-600">Health Insurance</a></li>
                            <li><a href="#" className="hover:text-brand-600">Life Insurance</a></li>
                            <li><a href="#" className="hover:text-brand-600">Auto Insurance</a></li>
                            <li><a href="#" className="hover:text-brand-600">Home Insurance</a></li>
                        </ul>
                    </div>
                    
                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-900 dark:text-white">Company</h4>
                        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><a href="#" className="hover:text-brand-600">About Us</a></li>
                            <li><a href="#" className="hover:text-brand-600">Contact</a></li>
                            <li><a href="#" className="hover:text-brand-600">Privacy Policy</a></li>
                            <li><a href="#" className="hover:text-brand-600">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                
                <div className="max-w-7xl mx-auto px-6 pt-20 flex flex-col md:flex-row items-center justify-between border-t border-slate-100 dark:border-slate-800 mt-20 gap-4">
                    <p className="text-slate-400 text-xs">
                        © {new Date().getFullYear()} SmartSure Insurance Management System. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Powered by Advanced AI</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
