import React from 'react';
import { Shield, Users, Store, ShoppingBag, DollarSign, Settings, CheckCircle2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const AdminDashboard: React.FC = () => {
  const { user } = useShop();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="bg-[#111827] text-white rounded-3xl p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-bold text-2xl shadow-md">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">Admin Control Panel</h1>
              <span className="px-2.5 py-0.5 bg-blue-600 text-white text-xs font-bold rounded-full uppercase">
                Super Admin
              </span>
            </div>
            <p className="text-sm text-gray-400">Oversee users, vendors, global catalog, and marketplace revenue.</p>
          </div>
        </div>
      </div>

      {/* Platform Analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Total Users</p>
            <p className="text-2xl font-bold text-[#111827]">1,428</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Active Vendors</p>
            <p className="text-2xl font-bold text-[#111827]">24</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-[#16A34A] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Platform GMV</p>
            <p className="text-2xl font-bold text-[#111827]">$48,250.00</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Total Orders</p>
            <p className="text-2xl font-bold text-[#111827]">384</p>
          </div>
        </div>
      </div>

      {/* Vendors Management Table */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-6">
        <h3 className="text-lg font-bold text-[#111827]">Marketplace Vendors</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-[#6B7280] font-semibold uppercase">
                <th className="pb-3 px-4">Store Name</th>
                <th className="pb-3 px-4">Owner Email</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              <tr className="hover:bg-gray-50">
                <td className="py-4 px-4 font-semibold text-[#111827]">TechPro Official Store</td>
                <td className="py-4 px-4 text-[#6B7280]">vendor@techpro.com</td>
                <td className="py-4 px-4">
                  <span className="px-2.5 py-1 bg-green-50 text-[#16A34A] text-xs font-bold rounded-lg uppercase">
                    Active
                  </span>
                </td>
                <td className="py-4 px-4">
                  <button className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer">
                    Manage
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-4 px-4 font-semibold text-[#111827]">Urban Lifestyle Co</td>
                <td className="py-4 px-4 text-[#6B7280]">urban@lifestyle.com</td>
                <td className="py-4 px-4">
                  <span className="px-2.5 py-1 bg-green-50 text-[#16A34A] text-xs font-bold rounded-lg uppercase">
                    Active
                  </span>
                </td>
                <td className="py-4 px-4">
                  <button className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer">
                    Manage
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
