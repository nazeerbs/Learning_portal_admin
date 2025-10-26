
import React from 'react';

export const CHAT_MESSAGES = [
    {
        id: 1,
        sender: 'ai',
        text: "Hello! I'm your AI Mentor. I'm here to help you with any questions you have about your courses. What's on your mind today?",
        timestamp: '10:30 AM'
    },
    {
        id: 2,
        sender: 'user',
        text: "Hi, I'm having some trouble understanding async/await in JavaScript. It feels a bit magical.",
        timestamp: '10:31 AM'
    },
    {
        id: 3,
        sender: 'ai',
        text: "That's a very common feeling! Think of it like ordering a coffee. You place your order (`await`), and instead of just standing there waiting, you can do other things. When the coffee is ready, the barista calls your name, and you pick it up. `async/await` is a way to write asynchronous code that looks and behaves a little more like synchronous code, which can make it easier to read and understand.",
        timestamp: '10:32 AM'
    },
    {
        id: 4,
        sender: 'ai',
        text: "Let's look at a classic example with Promises first. Imagine we have a function that fetches user data after a delay:",
        code: `const fetchUserData = (userId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (userId === 1) {
        resolve({ id: 1, name: 'Ada Lovelace', username: 'ada' });
      } else {
        reject('User not found');
      }
    }, 1500);
  });
};`,
        language: 'js',
        timestamp: '10:33 AM'
    },
     {
        id: 5,
        sender: 'ai',
        text: "Now, here's how you'd call it using `async/await`:",
        code: `const displayUser = async () => {
  console.log('Fetching user...');
  const userData = await fetchUserData(1);
  console.log('User found:', userData.name);
};

displayUser();`,
        language: 'js',
        timestamp: '10:34 AM'
    },
    {
        id: 6,
        sender: 'user',
        text: "Okay, that makes sense. But what about errors? What if the user is not found?",
        timestamp: '10:35 AM'
    },
    {
        id: 7,
        sender: 'ai',
        text: "Great question! That's where `try...catch` blocks come in. They work with `async/await` just like they do with regular synchronous code. You wrap the `await` call in a `try` block, and handle any potential rejections in the `catch` block.",
        code: `const displayUserSafe = async () => {
  try {
    console.log('Fetching user...');
    // Using an ID that will fail to show error handling
    const userData = await fetchUserData(2); 
    console.log('User found:', userData.name);
  } catch (error) {
    console.error('Oh no, an error occurred:', error);
  }
};

displayUserSafe();`,
        language: 'js',
        timestamp: '10:36 AM'
    },
    {
        id: 8,
        sender: 'ai',
        text: "This way, you can gracefully handle errors without crashing your application. Does that clear things up?",
        timestamp: '10:37 AM'
    },
    {
        id: 9,
        sender: 'user',
        text: "Yes, that helps a lot. So, an `async` function always returns a Promise, right?",
        timestamp: '10:38 AM'
    },
    {
        id: 10,
        sender: 'ai',
        text: "Exactly! You've got it. An `async` function implicitly returns a Promise. If the function returns a value, the Promise will resolve with that value. If it throws an error, the Promise will be rejected with that error. This is what allows the `await` keyword to work.",
        timestamp: '10:39 AM'
    },
    {
        id: 11,
        sender: 'user',
        text: "What about running multiple async operations at the same time?",
        timestamp: '10:40 AM'
    },
    {
        id: 12,
        sender: 'ai',
        text: "Another excellent question. If you `await` multiple promises one after another, they will run sequentially. If you want them to run in parallel, you can use `Promise.all()`.",
        code: `const showUsers = async () => {
  try {
    const [user1, user2] = await Promise.all([
      fetchUserData(1),
      fetchUserData(2) // assuming this function exists
    ]);
    console.log('Users found:', user1.name, user2.name);
  } catch (error) {
    console.error('Error fetching users:', error);
  }
};

showUsers();`,
        language: 'js',
        timestamp: '10:41 AM'
    },
    {
        id: 13,
        sender: 'ai',
        text: "`Promise.all()` takes an array of promises and returns a single Promise that resolves when all of the input promises have resolved. It's very efficient for concurrent tasks!",
        timestamp: '10:42 AM'
    }
];

export const RECENT_QUERIES = [
  { id: 1, title: 'Understanding React Context API', course: 'React & AI Development', time: '7 hours ago', status: 'resolved' },
  { id: 2, title: 'Help with ML model accuracy', course: 'Machine Learning Fundamentals', time: '30 minutes ago', status: 'pending' },
  { id: 3, title: 'CSS Grid layout issues', course: 'UI/UX Design', time: '1 hour ago', status: 'in-progress' },
];

export const FORUMS_POSTS = [
  { id: 1, title: 'Best practices for state management in large React apps?', author: 'Jane Doe', category: 'React & AI', time: '2h ago', replies: 12, views: 88 },
  { id: 2, title: 'How to properly center a div? The eternal question.', author: 'John Smith', category: 'UI/UX Design', time: '5h ago', replies: 42, views: 210 },
  { id: 3, title: 'Deploying a Python/Flask backend on Vercel', author: 'AI Enthusiast', category: 'Machine Learning', time: '1d ago', replies: 5, views: 54 },
];


export const QUICK_ACTIONS = [
  { id: 1, text: 'Ask about assignment', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  { id: 2, text: 'Get code review', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> },
  { id: 3, text: 'Schedule mentoring', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
];
