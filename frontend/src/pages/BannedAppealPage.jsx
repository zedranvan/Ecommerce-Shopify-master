import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/Layout/Header";
import axios from "axios";
import { server } from "../server";
import { toast } from "react-toastify";

const BannedAppealPage = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "user";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const isSeller = type === "seller";
  const endpoint = isSeller ? `${server}/shop/banned-submit-unban-request` : `${server}/user/banned-submit-unban-request`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter email and password");
      return;
    }
    setLoading(true);
    try {
      await axios.post(endpoint, { email: email.trim(), password, reason: reason.trim() });
      toast.success("Your unban request has been submitted. We will review it shortly.");
      setDone(true);
      setEmail("");
      setPassword("");
      setReason("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header />
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-[24px] font-[800] text-slate-900">Account Suspended</h1>
            <p className="text-slate-500 text-[14px] mt-2">
              Your {isSeller ? "shop" : "account"} has been suspended for violating platform rules. You may submit one request for review.
            </p>
          </div>
          {done ? (
            <div className="text-center py-6">
              <p className="text-green-600 font-[600]">Request submitted. You will be notified once reviewed.</p>
              <Link to={isSeller ? "/shop-login" : "/login"} className="inline-block mt-4 text-indigo-600 font-[700] hover:underline">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-[48px] px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" placeholder="Your email" required />
              </div>
              <div>
                <label className="block text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-1">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-[48px] px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" placeholder="Your password" required />
              </div>
              <div>
                <label className="block text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-1">Reason for appeal (optional)</label>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="w-full min-h-[80px] px-4 py-3 rounded-xl border border-slate-200 resize-none outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" placeholder="Explain why you believe the suspension should be lifted..." />
              </div>
              <button type="submit" disabled={loading} className="w-full h-[50px] bg-slate-900 text-white font-[700] rounded-xl hover:bg-indigo-600 disabled:opacity-60">
                {loading ? "Submitting..." : "Submit Unban Request"}
              </button>
            </form>
          )}
          <p className="text-center text-slate-400 text-[12px] mt-6">
            <Link to="/" className="hover:text-slate-600">Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default BannedAppealPage;
