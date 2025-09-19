// File Path: src/app/dashboard/page.tsx

'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Question, Product } from '@/lib/types';
import { useRouter } from 'next/navigation';

const CHECKLIST_ITEMS = [
    "normal", "dry", "oily", "combination", "acne", "sensitive", "fine lines", 
    "wrinkles", "redness", "dull", "pore", "pigmentation", "blackheads", 
    "whiteheads", "blemishes", "dark circles", "eye bags", "dark spots"
];

export default function UserDashboardPage() {
    const { user, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();
    const [view, setView] = useState<'upload' | 'questionnaire' | 'recommendations'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [submissionId, setSubmissionId] = useState<string | null>(null);
    const [dynamicQuestions, setDynamicQuestions] = useState<Question[]>([]);
    const [checklistAnswers, setChecklistAnswers] = useState<Record<string, number>>({});
    const [dynamicAnswers, setDynamicAnswers] = useState<Record<string, string>>({});
    const [userPriorities, setUserPriorities] = useState<string[]>([]);
    const [recommendations, setRecommendations] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Protect the page: redirect if not authenticated
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/auth');
    }
  }, [user, isAuthLoading, router]);
    const handlePhotoSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user || !file) return;
        setIsLoading(true);
        setMessage('');

        const formData = new FormData();
        formData.append('photo', file);
        formData.append('user_id', user.id);

        try {
            const response = await fetch('/api/submissions', { method: 'POST', body: formData });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            
            setSubmissionId(data.submissionId);
            setDynamicQuestions(data.dynamicQuestions);
            setView('questionnaire');
        } catch (error: any) {
            setMessage(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFinalSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!submissionId) return;
        setIsLoading(true);
        setMessage('');

        const payload = { dynamicAnswers, checklistAnswers, userPriorities };

        try {
            const response = await fetch(`/api/submissions/${submissionId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            
            setRecommendations(data.recommendations);
            setView('recommendations');
        } catch (error: any) {
            setMessage(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isAuthLoading || !user) {
        console.log(user?.id)
        return <p className="flex min-h-screen items-center justify-center">Loading session...</p>;
    }

    return (
        <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 bg-gray-50">
            <div className="w-full max-w-2xl p-6 sm:p-8 space-y-6 bg-white rounded-lg shadow-xl">
                
                {view === 'upload' && (
                    <div>
                        <h1 className="text-2xl font-bold text-center">Hello, {user.email}!</h1>
                        <p className="text-center text-gray-600 mb-6">Step 1: Upload your photo for analysis.</p>
                        <form onSubmit={handlePhotoSubmit} className="space-y-4">
                            <input type="file" accept="image/png, image/jpeg" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"/>
                            <button type="submit" disabled={isLoading || !file} className="w-full px-4 py-2 text-white bg-violet-600 rounded-md hover:bg-violet-700 disabled:bg-gray-400">
                                {isLoading ? 'Analyzing...' : 'Upload & Continue'}
                            </button>
                        </form>
                    </div>
                )}

                {view === 'questionnaire' && (
                    <form onSubmit={handleFinalSubmit}>
                        <h1 className="text-2xl font-bold text-center">Step 2: Tell Us More</h1>
                        
                        {dynamicQuestions.length > 0 && <div className="mt-6">
                            <h2 className="text-lg font-semibold text-gray-800">A Few Questions...</h2>
                            {dynamicQuestions.map((q) => (
                                <div key={q.id} className="mt-4">
                                    <p className="font-medium text-gray-700">{q.text}</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {q.answers.map((opt) => (
                                            <label key={opt.id} className={`block px-3 py-2 border rounded-lg text-sm cursor-pointer ${dynamicAnswers[q.id] === opt.id ? 'bg-violet-600 text-white border-violet-600' : 'bg-white'}`}>
                                                <input type="radio" name={q.id} value={opt.id} onChange={(e) => setDynamicAnswers(p => ({...p, [q.id]: e.target.value}))} className="sr-only" required/>
                                                {opt.text}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>}

                        <div className="mt-8">
                           <h2 className="text-lg font-semibold text-gray-800">What are your skin types & concerns?</h2>
                           <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                               {CHECKLIST_ITEMS.map(item => (
                                   <label key={item} className={`flex items-center px-3 py-2 border rounded-lg text-sm cursor-pointer ${checklistAnswers[item] ? 'bg-violet-600 text-white border-violet-600' : 'bg-white'}`}>
                                       <input type="checkbox" checked={!!checklistAnswers[item]} onChange={(e) => setChecklistAnswers(p => ({...p, [item]: e.target.checked ? 1 : 0}))} className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"/>
                                       <span className="ml-2 capitalize">{item}</span>
                                   </label>
                               ))}
                           </div>
                        </div>

                        <div className="mt-8">
                           <h2 className="text-lg font-semibold text-gray-800">What are your top 3 priorities?</h2>
                           <p className="text-xs text-gray-500">Select from the concerns you checked above.</p>
                           <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                               {CHECKLIST_ITEMS.filter(item => checklistAnswers[item]).map(item => (
                                   <label key={item} className={`flex items-center px-3 py-2 border rounded-lg text-sm cursor-pointer ${userPriorities.includes(item) ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white'}`}>
                                       <input type="checkbox" checked={userPriorities.includes(item)} onChange={(e) => {
                                           const newPrio = [...userPriorities];
                                           if (e.target.checked) {
                                               if (newPrio.length < 3) newPrio.push(item);
                                           } else {
                                               const index = newPrio.indexOf(item);
                                               if (index > -1) newPrio.splice(index, 1);
                                           }
                                           setUserPriorities(newPrio);
                                       }} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"/>
                                       <span className="ml-2 capitalize">{item}</span>
                                   </label>
                               ))}
                           </div>
                        </div>
                        
                        <button type="submit" disabled={isLoading} className="w-full mt-8 px-4 py-2 text-white bg-violet-600 rounded-md hover:bg-violet-700 disabled:bg-gray-400">
                            {isLoading ? 'Getting Recommendations...' : 'Submit & See Products'}
                        </button>
                    </form>
                )}

                {view === 'recommendations' && (
                    <div>
                        <h1 className="text-2xl font-bold text-center text-green-600">Your Personalized Recommendations</h1>
                        <div className="mt-6 space-y-4">
                            {recommendations.map(prod => (
                                <div key={prod.id} className="p-4 border rounded-lg">
                                    <h3 className="font-bold text-lg text-gray-800">{prod.name} <span className="text-sm font-normal text-gray-500">by {prod.brand}</span></h3>
                                    <p className="text-sm text-gray-600 mt-1">{prod.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {message && <p className="mt-4 text-center text-sm font-bold text-red-600">{message}</p>}
            </div>
        </main>
    );
}