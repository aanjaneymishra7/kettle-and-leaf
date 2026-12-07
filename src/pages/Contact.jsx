import { useState } from 'react';
import { Field, useTitle } from '../components/ui.jsx';
import { validateContact } from '../lib/validate.js';

export default function Contact() {
  useTitle('Contact');
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  if (sent) return <div className="wrap section narrow"><h1>Message sent</h1><p className="notice ok" role="status">Thanks, {sent}. We reply within one working day.</p></div>;
  return (
    <div className="wrap section narrow">
      <h1>Get in touch</h1>
      <p className="lede">Questions about an order, wholesale for your café, or which tea to try first.</p>
      <form className="panel" noValidate onSubmit={e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        const er = validateContact(f);
        setErrors(er);
        if (Object.keys(er).length) { setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0); return; }
        setSent(String(f.name).trim().split(' ')[0]);
      }}>
        <div className="two"><Field label="Name" name="name" autoComplete="name" error={errors.name} /><Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} /></div>
        <Field label="Topic" name="topic" as="select" defaultValue="" error={errors.topic}>
          <option value="" disabled>Choose…</option><option value="order">An order</option><option value="wholesale">Wholesale</option><option value="other">Something else</option>
        </Field>
        <Field label="Message" name="message" as="textarea" rows={5} maxLength={2000} error={errors.message} />
        <button className="btn">Send message</button>
      </form>
    </div>
  );
}
