import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const ContactView: React.FC = () => {
  const { showToast } = useShop();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Message sent successfully! Our support team will contact you shortly.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl font-bold text-[#3A3A3A]">Get in Touch</h1>
        <p className="text-sm text-[#666666]">
          Have questions about our products, orders, or joining as a vendor? Our customer support team is here to help 24/7.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-lg p-8 shadow-xs border border-gray-100 text-center space-y-4">
          <div className="w-14 h-14 bg-[#F9F1E7] text-[#B88E2F] rounded-md flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-[#3A3A3A]">Email Us</h3>
          <p className="text-sm text-[#666666]">support@shopverse.com</p>
        </div>

        <div className="bg-white rounded-lg p-8 shadow-xs border border-gray-100 text-center space-y-4">
          <div className="w-14 h-14 bg-[#F9F1E7] text-[#B88E2F] rounded-md flex items-center justify-center mx-auto">
            <Phone className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-[#3A3A3A]">Call Us</h3>
          <p className="text-sm text-[#666666]">+1 (800) 555-SHOP</p>
        </div>

        <div className="bg-white rounded-lg p-8 shadow-xs border border-gray-100 text-center space-y-4">
          <div className="w-14 h-14 bg-[#F9F1E7] text-[#B88E2F] rounded-md flex items-center justify-center mx-auto">
            <MapPin className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-[#3A3A3A]">Visit Headquarters</h3>
          <p className="text-sm text-[#666666]">400 University Drive Suite 200, Coral Gables, FL</p>
        </div>
      </div>

      <div className="bg-white rounded-lg p-8 sm:p-12 shadow-xs border border-gray-100 max-w-3xl mx-auto">
        {submitted ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-16 h-16 bg-green-50 text-[#16A34A] rounded-full flex items-center justify-center mx-auto font-bold text-xl">
              ✓
            </div>
            <h3 className="text-xl font-bold text-[#3A3A3A]">Message Received!</h3>
            <p className="text-sm text-[#666666]">Thank you for reaching out. We will get back to you within 24 hours.</p>
            <button
              onClick={() => setSubmitted(false)}
              className="px-6 py-2.5 bg-[#B88E2F] text-white rounded-sm text-xs font-semibold cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-xl font-bold text-[#3A3A3A]">Send Us a Message</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Your Name</label>
                <input type="text" required placeholder="John Doe" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Email Address</label>
                <input type="email" required placeholder="you@example.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#666666] mb-1">Subject</label>
              <input type="text" required placeholder="Order inquiry or partnership" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#666666] mb-1">Message</label>
              <textarea rows={4} required placeholder="How can we help you today?" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-sm" />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-sm text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
