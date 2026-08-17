import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CalendarRange, CheckCircle2, XCircle, Clock, PlusCircle, ArrowRight, Loader } from 'lucide-react';

const EmployeeDashboard = () => {
  const { apiCall, updateLeaveBalance, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboardData, setDashboardData] = useState({
    leaveBalance: user?.leaveBalance || 15.0,
    requests: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const data = await apiCall('/leave/my-requests');
        setDashboardData(data);
        updateLeaveBalance(data.leaveBalance);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStats = () => {
    const { requests } = dashboardData;
    return {
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      rejected: requests.filter((r) => r.status === 'Rejected').length,
      total: requests.length
    };
  };

  const stats = getStats();
  const recentRequests = dashboardData.requests.slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <Loader className="h-8 w-8 text-indigo-600 animate-spin" />
          <span className="text-sm font-medium text-slate-500">Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-slate-900 sm:text-3xl sm:truncate">
            Employee Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user?.name}. Review your leave summary and manage your requests.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link
            to="/apply-leave"
            id="quick-apply-btn"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors focus:outline-none"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Apply For Leave
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm">
          {error}
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white rounded-2xl p-6 shadow-sm border border-indigo-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Available Leave Balance
              </p>
              <h3 className="mt-2 text-4xl font-extrabold tracking-tight" id="balance-display">
                {dashboardData.leaveBalance} <span className="text-lg font-medium text-indigo-200">Days</span>
              </h3>
            </div>
            <div className="bg-indigo-500/20 p-2.5 rounded-xl border border-indigo-500/10">
              <CalendarRange className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4 text-xs text-indigo-200 font-medium">
            Accumulated annual leave allowance
          </div>
        </div>

        {/* Pending Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pending Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="pending-display">
                {stats.pending}
              </h3>
            </div>
            <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
              <Clock className="h-6 w-6 text-amber-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            Awaiting manager response
          </div>
        </div>

        {/* Approved Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Approved Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="approved-display">
                {stats.approved}
              </h3>
            </div>
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            Approved and deducted
          </div>
        </div>

        {/* Rejected Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Rejected Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="rejected-display">
                {stats.rejected}
              </h3>
            </div>
            <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              <XCircle className="h-6 w-6 text-rose-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            Declined applications
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900">Recent Leave Requests</h3>
          <Link
            to="/leave-history"
            className="flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-wider"
          >
            <span>View All History</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-xl">
            <CalendarRange className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm">You haven't submitted any leave requests yet.</p>
            <Link
              to="/apply-leave"
              className="mt-4 inline-flex items-center px-4 py-2 border border-slate-200 text-sm font-semibold rounded-lg text-indigo-600 hover:bg-slate-50 transition-all"
            >
              Submit your first request
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Reason
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">
                      {request.leaveType}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">
                      {request.startDate} to {request.endDate}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                      {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold leading-5 ${
                          request.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : request.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border border-rose-100'
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500 max-w-xs truncate">
                      {request.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
