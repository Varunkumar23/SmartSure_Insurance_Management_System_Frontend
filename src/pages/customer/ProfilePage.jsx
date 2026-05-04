import React, { useState, useEffect, useRef } from 'react';
import { userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Mail, MapPin, Phone, Shield, Camera, Save, Loader2 } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

export default function ProfilePage() {
    const { user: authUser, setUser: setAuthUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phoneNumber: '',
        profileImageUrl: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await userAPI.getProfile();
            setProfile(res);
            setFormData({
                name: res.name || '',
                address: res.address || '',
                phoneNumber: res.phoneNumber || '',
                profileImageUrl: res.profileImageUrl || ''
            });
        } catch (error) {
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            setUpdating(true);
            const res = await userAPI.updateProfile(formData);
            setProfile(res);
            // Update AuthContext if name or image changed
            setAuthUser({ ...authUser, name: res.name, profileImageUrl: res.profileImageUrl });
            toast.success("Profile updated successfully");
        } catch (error) {
            toast.error(error.message || "Update failed");
        } finally {
            setUpdating(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Client-side validation
        if (!file.type.startsWith('image/')) {
            toast.error("Please upload an image file");
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.error("File size exceeds 2MB");
            return;
        }

        try {
            setUploading(true);
            const imageUrl = await userAPI.uploadImage(file);
            setFormData(prev => ({ ...prev, profileImageUrl: imageUrl }));
            
            // Also update the backend immediately for the image
            const updatedProfile = await userAPI.updateProfile({ ...formData, profileImageUrl: imageUrl });
            setProfile(updatedProfile);
            setAuthUser({ ...authUser, profileImageUrl: imageUrl });
            
            toast.success("Profile image updated");
        } catch (error) {
            toast.error(error.message || "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Spinner size="lg" />
            </div>
        );
    }

    const avatarUrl = formData.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
            <header>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Account Settings</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage your profile and account preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Avatar & Quick Info */}
                <div className="space-y-6">
                    <div className="card p-6 flex flex-col items-center text-center space-y-4">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl bg-slate-100 dark:bg-slate-700">
                                {uploading ? (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                        <Loader2 className="animate-spin text-white" size={32} />
                                    </div>
                                ) : null}
                                <img 
                                    src={avatarUrl} 
                                    alt={formData.name} 
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <button 
                                onClick={() => fileInputRef.current.click()}
                                disabled={uploading}
                                className="absolute bottom-1 right-1 p-2 bg-brand-600 text-white rounded-full hover:bg-brand-700 shadow-lg transition-all"
                                title="Change avatar"
                            >
                                <Camera size={16} />
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleImageUpload} 
                                className="hidden" 
                                accept="image/*"
                            />
                        </div>
                        
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{profile?.name}</h2>
                            <p className="text-sm text-slate-500">{profile?.email}</p>
                            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-400">
                                <Shield size={12} />
                                {profile?.role?.replace('ROLE_', '')}
                            </div>
                        </div>
                    </div>

                    <div className="card p-5 space-y-4">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Account Details</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm">
                                <Mail size={16} className="text-slate-400" />
                                <span className="text-slate-600 dark:text-slate-300 truncate">{profile?.email}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Edit Form */}
                <div className="lg:col-span-2">
                    <form onSubmit={handleUpdateProfile} className="card p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Personal Information</h3>
                            <button 
                                type="submit" 
                                disabled={updating}
                                className="btn-primary"
                            >
                                {updating ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Save Changes
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Full Name</label>
                                <div className="relative">
                                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="input pl-10"
                                        placeholder="Enter your name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Phone Number</label>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="tel"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        className="input pl-10"
                                        placeholder="Enter phone number"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Residential Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-slate-400" />
                                    <textarea 
                                        name="address"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        className="input pl-10 min-h-[100px] py-2.5"
                                        placeholder="Enter your full address"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-lg p-4 flex gap-3">
                                <Shield className="text-amber-600 shrink-0" size={20} />
                                <div className="text-xs text-amber-800 dark:text-amber-400">
                                    <p className="font-bold mb-1">Security Note</p>
                                    <p>Your email address and user role are managed by system administrators and cannot be changed directly.</p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
