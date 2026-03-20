'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createNewsArticle } from '../services/newsService';
import { Loader2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const AdminNewsCreate: React.FC = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        date: '',
        category: 'Business',
        image_url: '',
        summary: '',
        dbstore_url: '' // Changed from content_html to dbstore_url
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        // Basic validation
        if (!formData.title || !formData.date || !formData.image_url) {
            setMessage({ type: 'error', text: 'Please fill in all required fields (*)' });
            setLoading(false);
            return;
        }

        const result = await createNewsArticle({
            ...formData,
            slug: '' // Let service generate it
        });

        if (result.success) {
            setMessage({ type: 'success', text: 'Article published successfully!' });
            // Reset form
            setFormData({
                title: '',
                date: '',
                category: 'Business',
                image_url: '',
                summary: '',
                dbstore_url: ''
            });
            // Optional: Redirect after delay
            setTimeout(() => router.push('/news'), 2000);
        } else {
            setMessage({ type: 'error', text: 'Failed to publish. Check console for details.' });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-20 px-4">
            <div className="max-w-2xl mx-auto">
                <button onClick={() => router.push('/news')} className="flex items-center text-gray-400 hover:text-white mb-8">
                    <ArrowLeft size={20} className="mr-2" /> Back to News
                </button>

                <h1 className="text-3xl font-bold mb-8 text-[#E11D48]">Create New Article</h1>

                {message && (
                    <div className={`p-4 rounded-lg mb-6 flex items-center ${message.type === 'success' ? 'bg-green-900/50 text-green-200 border border-green-700' : 'bg-red-900/50 text-red-200 border border-red-700'}`}>
                        {message.type === 'success' ? <CheckCircle className="mr-2" /> : <AlertCircle className="mr-2" />}
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6 bg-zinc-900 p-8 rounded-xl border border-zinc-800">
                    
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-2">Title *</label>
                        <input 
                            type="text" 
                            name="title" 
                            value={formData.title} 
                            onChange={handleChange}
                            className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none"
                            placeholder="e.g. DKG Expands to Korea"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Date */}
                        <div>
                            <label className="block text-sm font-bold text-gray-400 mb-2">Date Display *</label>
                            <input 
                                type="text" 
                                name="date" 
                                value={formData.date} 
                                onChange={handleChange}
                                className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none"
                                placeholder="e.g. Feb 20, 2026"
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-bold text-gray-400 mb-2">Category *</label>
                            <select 
                                name="category" 
                                value={formData.category} 
                                onChange={handleChange}
                                className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none text-white"
                            >
                                <option value="Business">Business</option>
                                <option value="Event">Event</option>
                                <option value="Partner">Partner</option>
                                <option value="K-Pop">K-Pop</option>
                                <option value="Announcement">Announcement</option>
                            </select>
                        </div>
                    </div>

                    {/* Image URL */}
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-2">Thumbnail Image URL *</label>
                        <input 
                            type="text" 
                            name="image_url" 
                            value={formData.image_url} 
                            onChange={handleChange}
                            className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none"
                            placeholder="https://..."
                        />
                    </div>

                    {/* Summary */}
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-2">Summary (Preview Text)</label>
                        <textarea 
                            name="summary" 
                            value={formData.summary} 
                            onChange={handleChange}
                            rows={3}
                            className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none"
                            placeholder="Short description for the card view..."
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-2">HTML Content URL (dbstore_url)</label>
                        <input
                            type="text" 
                            name="dbstore_url" 
                            value={formData.dbstore_url} 
                            onChange={handleChange}
                            className="w-full bg-black border border-zinc-700 rounded p-3 focus:border-[#E11D48] focus:outline-none font-mono text-sm"
                            placeholder="Paste the Supabase Storage URL for the HTML file..."
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            This URL should point to a .html file uploaded to your Storage bucket.
                        </p>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-[#E11D48] hover:bg-[#be123c] text-white font-bold py-4 rounded-lg uppercase tracking-widest transition-colors flex items-center justify-center"
                    >
                        {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                        {loading ? 'Publishing...' : 'Publish Article'}
                    </button>

                </form>
            </div>
        </div>
    );
};

export default AdminNewsCreate;
