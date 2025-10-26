// app/components/certificates/CertificateSearch.jsx - FIX: Data now imported from utils/mockData

"use client";

import React, { useState, useMemo } from 'react';
import { Search, Download, CheckCircle, Clock } from 'lucide-react';
// Import centralized mock data
import { mockCertificates } from './Mockdata';

// --- Sub Components ---

const CertificateCard = ({ cert }) => (
    <div className="flex justify-between items-center p-6 bg-white rounded-xl shadow-md transition duration-300 hover:shadow-lg border border-gray-100 mb-4">
        <div>
            <h3 className="text-xl font-bold text-gray-800">{cert.title}</h3>
            <p className="text-sm text-gray-600 mt-1">
                Issued: <span className="font-medium text-indigo-600">{cert.date}</span>
            </p>
            <p className="text-sm text-gray-500">ID: {cert.id}</p>
        </div>
        <button
            onClick={() => alert(`Simulating PDF download for: ${cert.title}`)}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-150 shadow-md"
        >
            <Download className="h-5 w-5 mr-2" />
            Download PDF
        </button>
    </div>
);

const StatCard = ({ title, value, icon: Icon, bgColor, textColor }) => (
    <div className={`flex flex-col items-center p-6 rounded-xl shadow-lg border ${bgColor} border-gray-100`}>
        <div className={`text-3xl mb-2 ${textColor}`}>
            <Icon className="h-8 w-8" />
        </div>
        <div className="text-sm font-semibold text-gray-600 uppercase tracking-wider">{title}</div>
        <div className="text-3xl font-extrabold text-gray-800 mt-1">{value}</div>
    </div>
);


// --- Main Component ---

// Note: This component expects the full list of certificates as a prop from the Server Component wrapper.
export default function CertificateSearch() {
    // FIX: Using centralized mock data directly for the client component state
    const [certificates, setCertificates] = useState(mockCertificates); 
    const [searchTerm, setSearchTerm] = useState('');

    const earnedCerts = certificates.filter(c => c.status === 'Earned');
    const inProgressCerts = certificates.filter(c => c.status === 'In Progress');
    const skillsMastered = 8; // Mock static data for skills

    // Filter certificates based on search term (title or ID)
    const filteredEarnedCerts = useMemo(() => {
        if (!searchTerm) return earnedCerts;
        const term = searchTerm.toLowerCase();
        return earnedCerts.filter(c => 
            c.title.toLowerCase().includes(term) || c.id.toLowerCase().includes(term)
        );
    }, [earnedCerts, searchTerm]);


    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto min-h-screen">
            <h1 className="text-3xl font-bold text-gray-800 mb-1">Certificates</h1>
            <p className="text-lg text-gray-500 mb-8">Track your achievements and showcase your skills.</p>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <StatCard
                    title="Certificates Earned"
                    value={earnedCerts.length}
                    icon={CheckCircle}
                    bgColor="bg-green-50"
                    textColor="text-green-600"
                />
                <StatCard
                    title="In Progress"
                    value={inProgressCerts.length}
                    icon={Clock}
                    bgColor="bg-yellow-50"
                    textColor="text-yellow-600"
                />
                <StatCard
                    title="Skills Mastered"
                    value={skillsMastered}
                    icon={CheckCircle}
                    bgColor="bg-blue-50"
                    textColor="text-blue-600"
                />
            </div>

            {/* Search Input */}
            <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by course name or certificate ID..."
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl shadow-inner focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Earned Certificates List */}
            <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">
                Earned Certificates ({filteredEarnedCerts.length})
            </h2>
            {filteredEarnedCerts.length > 0 ? (
                filteredEarnedCerts.map(cert => <CertificateCard key={cert.id} cert={cert} />)
            ) : (
                <p className="text-gray-500 p-4 bg-white rounded-xl shadow-sm">
                    No earned certificates match your search criteria.
                </p>
            )}

            {/* In Progress / Skills Mastered Placeholders */}
            <h2 className="text-2xl font-bold text-gray-700 mt-12 mb-4 border-b pb-2">
                Certificates in Progress
            </h2>
            <div className="p-4 bg-white rounded-xl shadow-sm text-gray-500">
                Start a certification track to see your progress here.
            </div>

            <h2 className="text-2xl font-bold text-gray-700 mt-12 mb-4 border-b pb-2">
                Skills Mastered
            </h2>
            <div className="p-4 bg-white rounded-xl shadow-sm text-gray-500">
                Skills will be displayed here once you enroll in courses.
            </div>
        </div>
    );
}