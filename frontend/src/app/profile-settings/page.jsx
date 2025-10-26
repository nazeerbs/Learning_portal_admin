'use client';
import React from 'react';
import ProfileSettings from '../components/ProfileSettings'; // ← relative path fix

export default function Page() {
  return (
    <main>
      <ProfileSettings />
    </main>
  );
}
