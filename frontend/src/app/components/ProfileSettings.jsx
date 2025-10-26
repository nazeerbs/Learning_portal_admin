'use client';

import React, { useEffect, useState } from 'react';
import { applyTheme, getStoredTheme } from "../../lib/theme";

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) ||
  process.env.NEXT_PUBLIC_API_BASE ||
  'http://127.0.0.1:8000/api/v1';

export default function ProfileSettings() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    avatar: '',
    theme: 'system',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      const theme = getStoredTheme();
      if (raw) {
        const u = JSON.parse(raw);
        setForm((f) => ({
          ...f,
          full_name: u.full_name || u.name || u.username || '',
          email: u.email || '',
          phone: u.phone || '',
          avatar:
            u.avatar ||
            `https://ui-avatars.com/api/?background=07c&color=fff&name=${encodeURIComponent(
              u.full_name || u.name || u.username || 'U'
            )}`,
          theme,
        }));
      } else {
        setForm((f) => ({ ...f, theme }));
      }
      applyTheme(theme);
    } catch {}
  }, []);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const onThemeChange = (next) => {
    setField('theme', next);
    applyTheme(next);
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const raw = localStorage.getItem('user');
      const u = raw ? JSON.parse(raw) : {};
      const updated = {
        ...u,
        full_name: form.full_name,
        name: form.full_name || u.name,
        username: u.username,
        email: form.email || u.email,
        phone: form.phone || u.phone,
        avatar: form.avatar || u.avatar,
      };
      localStorage.setItem('user', JSON.stringify(updated));

      const id = localStorage.getItem('user_id') || '';
      const payload = {
        id: Number(id || 0),
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        avatar: form.avatar,
      };

      let ok = false;
      try {
        const r1 = await fetch(`${API_BASE}/profile/cud`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ action: 'update', data: payload }),
        });
        ok = r1.ok;
      } catch {}

      if (!ok) {
        await fetch(`${API_BASE}/profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        }).catch(() => {});
      }

      setMsg('✅ Profile saved successfully.');
    } catch {
      setMsg('❌ Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  /* ------------------ INLINE STYLES ------------------ */
  const s = {
    wrap: {
      maxWidth: 860,
      margin: '24px auto',
      background: 'var(--panel)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
      overflow: 'hidden',
      color: 'var(--foreground)',
      transition: 'all 0.3s ease',
    },
    header: {
      padding: 18,
      borderBottom: '1px solid var(--border)',
      fontWeight: 800,
      fontSize: 20,
    },
    inner: {
      padding: 18,
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 18,
    },
    full: { gridColumn: '1 / -1' },
    label: {
      fontSize: 13,
      fontWeight: 700,
      color: 'var(--foreground)',
      marginBottom: 6,
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      borderRadius: 8,
      border: '1px solid var(--border)',
      outline: 'none',
      background: 'transparent',
      color: 'var(--foreground)',
      transition: 'border 0.2s ease, background 0.2s ease',
    },
    row: { display: 'flex', alignItems: 'center', gap: 12 },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid var(--border)',
    },
    radios: { display: 'flex', gap: 16, alignItems: 'center' },
    saveBar: {
      padding: 16,
      borderTop: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'var(--panel)',
      backdropFilter: 'blur(8px)',
      boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
    },
    btn: {
      padding: '10px 16px',
      borderRadius: 8,
      border: 'none',
      background: 'var(--primary)',
      color: 'white',
      fontWeight: 700,
      cursor: 'pointer',
      transition: 'all 0.25s ease',
    },
    btnHover: {
      filter: 'brightness(0.9)',
    },
    btnDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
    msg: { fontSize: 13 },
  };

  return (
    <section style={s.wrap}>
      <div style={s.header}>Profile Settings</div>

      <form onSubmit={onSave} style={s.inner}>
        <div>
          <div style={s.label}>Full Name</div>
          <input
            style={s.input}
            value={form.full_name}
            onChange={(e) => setField('full_name', e.target.value)}
            placeholder="Your name"
          />
        </div>

        <div>
          <div style={s.label}>Email</div>
          <input
            style={s.input}
            type="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <div style={s.label}>Phone (optional)</div>
          <input
            style={s.input}
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            placeholder="+91 00000 00000"
          />
        </div>

        <div>
          <div style={s.label}>Avatar URL</div>
          <div style={s.row}>
            <input
              style={{ ...s.input, flex: 1 }}
              value={form.avatar}
              onChange={(e) => setField('avatar', e.target.value)}
              placeholder="https://…"
            />
          </div>
        </div>

        <div style={s.full}>
          <div style={s.label}>Theme</div>
          <div style={s.radios}>
            <label>
              <input
                type="radio"
                name="theme"
                checked={form.theme === 'light'}
                onChange={() => onThemeChange('light')}
              />{' '}
              Light
            </label>
            <label>
              <input
                type="radio"
                name="theme"
                checked={form.theme === 'dark'}
                onChange={() => onThemeChange('dark')}
              />{' '}
              Dark
            </label>
            <label>
              <input
                type="radio"
                name="theme"
                checked={form.theme === 'system'}
                onChange={() => onThemeChange('system')}
              />{' '}
              Default (System)
            </label>
          </div>
        </div>
      </form>

      <div style={s.saveBar}>
        <div style={s.msg}>{msg}</div>
        <button
          type="submit"
          onClick={onSave}
          disabled={saving}
          style={{
            ...s.btn,
            ...(saving ? s.btnDisabled : {}),
          }}
          onMouseEnter={(e) => !saving && Object.assign(e.currentTarget.style, s.btnHover)}
          onMouseLeave={(e) => !saving && (e.currentTarget.style.filter = '')}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </section>
  );
}
