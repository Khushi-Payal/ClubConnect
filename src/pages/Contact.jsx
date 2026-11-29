import { useState } from "react";
import { Mail, Phone, MapPin, Send, Facebook, Instagram, Twitter, Linkedin, Youtube, Clock, CheckCircle2 } from "lucide-react";
import { db } from "../services/db.js";
import { useToast } from "../context/ToastContext.jsx";
import { isValidEmail } from "../services/helpers.js";
import { PageHeader, Field, inputCls } from "../components/ui.jsx";

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required.";
    if (!isValidEmail(form.email)) err.email = "Enter a valid email address.";
    if (!form.subject.trim()) err.subject = "Subject is required.";
    if (form.message.trim().length < 10) err.message = "Message must be at least 10 characters.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const contacts = db.getContacts();
    contacts.push({ ...form, at: new Date().toISOString() });
    db.saveContacts(contacts);
    setSent(true);
    toast.success("Message sent! We'll get back to you within 24 hours.");
    setForm({ name: "", email: "", subject: "", message: "" });
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Contact Us" subtitle="Questions, feedback or partnership ideas? We'd love to hear from you." />

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <div className="animate-fade-up rounded-3xl bg-gradient-to-br from-violet-600 to-blue-600 p-7 text-white">
            <h2 className="font-display text-xl font-bold">Get in Touch</h2>
            <p className="mt-1 text-sm text-white/80">Reach us through any of these channels.</p>
            <ul className="mt-6 space-y-4 text-sm">
              <li className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><Mail className="h-5 w-5" /></span><div><p className="font-bold">Email</p><p className="text-white/80">support@clubconnect.edu</p></div></li>
              <li className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><Phone className="h-5 w-5" /></span><div><p className="font-bold">Phone</p><p className="text-white/80">+91 98765 43210</p></div></li>
              <li className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><MapPin className="h-5 w-5" /></span><div><p className="font-bold">Address</p><p className="text-white/80">Student Activity Center, University Campus, Ludhiana, Punjab 141001</p></div></li>
              <li className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><Clock className="h-5 w-5" /></span><div><p className="font-bold">Office Hours</p><p className="text-white/80">Mon–Fri, 9:00 AM – 5:00 PM</p></div></li>
            </ul>
            <div className="mt-7 flex gap-2">
              {[Facebook, Instagram, Twitter, Linkedin, Youtube].map((Icon, i) => (
                <a key={i} href="#" onClick={(e) => e.preventDefault()} aria-label="Social link" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition hover:bg-white hover:text-violet-700">
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>
          <div className="animate-fade-up overflow-hidden rounded-3xl">
            <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&q=80" alt="University campus" loading="lazy" className="h-52 w-full object-cover" />
          </div>
        </div>

        <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-xl font-bold">Send a Message</h2>
          {sent && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" /> Message sent successfully. Thank you for reaching out!
            </div>
          )}
          <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Your Name" error={errors.name}>
              <input value={form.name} onChange={set("name")} placeholder="Full name" className={inputCls} />
            </Field>
            <Field label="Email Address" error={errors.email}>
              <input type="email" value={form.email} onChange={set("email")} placeholder="you@university.edu" className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Subject" error={errors.subject}>
                <input value={form.subject} onChange={set("subject")} placeholder="How can we help?" className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Message" error={errors.message}>
                <textarea value={form.message} onChange={set("message")} rows={5} placeholder="Write your message here..." className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <button className="grad-bg flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:opacity-90">
                <Send className="h-4 w-4" /> Send Message
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
