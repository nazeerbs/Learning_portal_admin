// utils/mockData.js - Centralized application mock data

// --- ASSIGNMENTS MOCK DATA ---
export const mockSubmissions = [
    { 
        id: 'A-101', 
        course: 'AI Foundations', 
        assignment: 'Project 1: Data Preprocessing', 
        status: 'Submitted', 
        date: '2025-10-01', 
        grade: 'N/A' 
    },
    { 
        id: 'A-102', 
        course: 'Next.js Development', 
        assignment: 'Midterm Portfolio Site', 
        status: 'Graded', 
        date: '2025-09-25', 
        grade: '92.5/100' 
    },
    { 
        id: 'A-103', 
        course: 'Tailwind Mastery', 
        assignment: 'Component Library', 
        status: 'Overdue', 
        date: '2025-10-05', 
        grade: '0/100' 
    },
    { 
        id: 'A-104', 
        course: 'Machine Learning', 
        assignment: 'Final Capstone Project', 
        status: 'Not Started', 
        date: '2025-11-15', 
        grade: 'N/A' 
    },
];

// --- LEADERBOARD MOCK DATA ---
export const mockRankings = [
    { rank: 1, student: 'Ava M.', points: 15400, badges: 15 },
    { rank: 2, student: 'Liam J.', points: 14920, badges: 14 },
    { rank: 3, student: 'Sophia B.', points: 12550, badges: 12 },
    { rank: 4, student: 'Noah R.', points: 11800, badges: 11 },
];

// --- CERTIFICATES MOCK DATA (for search/validation) ---
export const mockCertificates = [
    { id: 'G99-2025-A1001', name: 'AI Foundations Masterclass', student: 'N. Learner', date: '2025-06-15' },
    { id: 'G99-2025-P2004', name: 'Advanced Python for Data Science', student: 'N. Learner', date: '2025-07-22' },
    { id: 'G99-2025-W1011', name: 'Web Development Fundamentals', student: 'N. Learner', date: '2025-08-01' },
    { id: 'G99-2025-M3005', name: 'Machine Learning with Keras', student: 'N. Learner', date: '2025-10-10' },
];

// --- ADMIN INBOX MOCK DATA (Pending Manual Review) ---
export const mockPendingSubmissions = [
    { id: 'sub-123', course: 'Next.js Dev', student: 'A. Smith', flag: 'Plagiarism Flag', date: '2025-09-20' },
    { id: 'sub-456', course: 'Tailwind Mastery', student: 'B. Johnson', flag: 'AI Auto-Grade Failed', date: '2025-09-22' },
    { id: 'sub-789', course: 'AI Foundations', student: 'C. Doe', flag: 'Needs Final Review', date: '2025-09-23' }, 
];
