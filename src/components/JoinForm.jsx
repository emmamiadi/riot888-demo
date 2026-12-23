import { useState } from 'react';

// Email signup. Demo only: nothing is sent or stored.
export default function JoinForm({ id = 'join' }) {
  const [msg, setMsg] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(new FormData(e.target).get('email'));
    setMsg(ok ? 'Demo only: your email was not saved.' : 'Enter an email address like name@example.com.');
  };
  return (
    <>
      <form className="inline" onSubmit={submit} noValidate>
        <input id={id} name="email" type="email" aria-label="Email address" placeholder="Your email address" />
        <button>Subscribe</button>
      </form>
      <p role="status" className="muted">{msg}</p>
    </>
  );
}
