'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  const [messageText, setMessageText] = useState('');
  const [messageStatus, setMessageStatus] = useState('');
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    fetch('/api/user', { credentials: 'include' })
      .then(res => {
        if (!res.ok) {
          router.replace('/login');
          return null;
        }
        return res.json();
      })
      .then(json => {
        if (json) setUser(json.data);
      });
  }, []);

  function logout() {
    document.cookie = 'auth=; max-age=0; path=/';
    router.replace('/login');
  }

  async function sendMessage(event){
    event.preventDefault();

    setMessageStatus('');
    setMessageError('');

    if (!messageText.trim()) {
        setMessageError('Enter a message.');
        return;
    }

    const response = await fetch('/api/sendMessage', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            userName: user.userName,
            text: messageText,
        }),
    });

    const result = await response.json();

    if (result.status) {
        setMessageText('');
        setMessageStatus('Message sent.');
    } else {
        setMessageError(result.error || 'Message failed to send...');
    }
  }

  if (!user) {
    return (
      <div className="center-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-logo">App</div>
        <div className="navbar-right">
          <span className="navbar-user">{user.userName}</span>
          <button className="btn-ghost" onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="main">
        <div className="user-card">
          <h2>Welcome, {user.userName}!</h2>
          <p>You are logged in. This is your dashboard.</p>

          // poop

          <pre className="user-json">{JSON.stringify(user, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
