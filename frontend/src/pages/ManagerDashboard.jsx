import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FolderGit, CheckSquare, Clock, XCircle, ArrowRight, ClipboardList, Loader } from 'lucide-react';

const ManagerDashboard = () => {
  const { apiCall } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAllRequests = async () => {
      try {
        setLoading(true);
        const data = await apiCall('/leave/all');
        setRequests(data);
      } catch (err) {
        setError(err.message || 'Failed to load manager dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllRequests();
  }, []);

  const getStats = () => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      rejected: requests.filter((r) => r.status === 'Rejected').length,
    };
  };

  const stats = getStats();
  const urgentPending = requests.filter((r) => r.status === 'Pending').slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <Loader className="h-8 w-8 text-indigo-600 animate-spin" />
          <span className="text-sm font-medium text-slate-500">Loading manager dashboard...</span>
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
            Manager Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of team leave requests, approvals, and employee records.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link
            to="/manage-requests"
            id="manage-requests-quick-btn"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors focus:outline-none"
          >
            <CheckSquare className="mr-2 h-4 w-4" />
            Manage Leave Requests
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
        {/* Total Requests Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="total-requests-display">
                {stats.total}
              </h3>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <ClipboardList className="h-6 w-6 text-slate-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            Total requests processed
          </div>
        </div>

        {/* Pending Requests Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pending Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="pending-requests-display">
                {stats.pending}
              </h3>
            </div>
            <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
              <Clock className="h-6 w-6 text-amber-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-amber-600 font-semibold">
            {stats.pending > 0 ? `${stats.pending} require review` : 'All caught up'}
          </div>
        </div>

        {/* Approved Requests Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Approved Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="approved-requests-display">
                {stats.approved}
              </h3>
            </div>
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
              <CheckSquare className="h-6 w-6 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            Granted applications
          </div>
        </div>

        {/* Rejected Requests Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Rejected Requests
              </p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800" id="rejected-requests-display">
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

      {/* Pending Reviews Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900">Pending Review Pipeline</h3>
          <Link
            to="/manage-requests"
            className="flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-wider"
          >
            <span>Go to Request Board</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>

        {urgentPending.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-xl">
            <CheckSquare className="mx-auto h-12 w-12 text-emerald-300 mb-3" />
            <p className="text-slate-500 text-sm font-semibold">Zero pending items.</p>
            <p className="text-slate-400 text-xs mt-1">Excellent work! You are up-to-date with all requests.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Employee Name
                  </th>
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
                    Reason
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Bal.
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {urgentPending.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-slate-800">
                      {request.employeeName}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-600">
                      {request.leaveType}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">
                      {request.startDate} to {request.endDate}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">
                      {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500 max-w-xs truncate">
                      {request.reason}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-indigo-600 font-bold">
                      {request.employeeLeaveBalance}d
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

export default ManagerDashboard;
