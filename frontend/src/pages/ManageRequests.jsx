import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Check, X, MessageSquare, Loader, AlertCircle, FileSpreadsheet, Search } from 'lucide-react';

const ManageRequests = () => {
  const { apiCall } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [activeModal, setActiveModal] = useState(null); // { type: 'approve'|'reject', request: {...} }
  const [feedback, setFeedback] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/leave/all');
      setRequests(data);
    } catch (err) {
      setError(err.message || 'Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Filter requests
  useEffect(() => {
    let result = [...requests];

    if (statusFilter !== 'All') {
      result = result.filter((r) => r.status === statusFilter);
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.employeeName.toLowerCase().includes(query) ||
          r.leaveType.toLowerCase().includes(query) ||
          r.reason.toLowerCase().includes(query)
      );
    }

    setFilteredRequests(result);
  }, [statusFilter, searchQuery, requests]);

  const openActionModal = (type, request) => {
    setActiveModal({ type, request });
    setFeedback('');
    setModalError('');
  };

  const closeActionModal = () => {
    setActiveModal(null);
    setFeedback('');
    setModalError('');
  };

  const handleAction = async () => {
    if (!activeModal) return;
    const { type, request } = activeModal;
    setModalError('');

    if (type === 'reject' && (!feedback || feedback.trim() === '')) {
      setModalError('Manager feedback is required to reject a leave request.');
      return;
    }

    setActionLoading(true);
    try {
      const endpoint = `/leave/${type}/${request.id}`;
      await apiCall(endpoint, {
        method: 'PUT',
        body: JSON.stringify({ managerResponse: feedback })
      });

      closeActionModal();
      // Re-fetch requests to refresh table
      await fetchRequests();
    } catch (err) {
      setModalError(err.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <Loader className="h-8 w-8 text-indigo-600 animate-spin" />
          <span className="text-sm font-medium text-slate-500">Loading requests pipeline...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold leading-7 text-slate-900 sm:text-3xl">
          Leave Request Management
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review, approve, or reject employee leave applications.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm">
          {error}
        </div>
      )}

      {/* Filters and search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search by employee, type or reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-4 pr-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
          />
        </div>

        {/* Filter selection buttons */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          {['Pending', 'Approved', 'Rejected', 'All'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                statusFilter === status
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16">
            <FileSpreadsheet className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm font-semibold">No leave requests found.</p>
            <p className="text-slate-400 text-xs mt-1">There are no requests matching the current status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Leave Bal.
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-800 text-sm">{request.employeeName}</div>
                      <div className="text-slate-400 text-xs">{request.employeeEmail}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-700">
                      {request.leaveType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {request.startDate} to {request.endDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-semibold">
                      {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                      {request.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-600">
                      {request.employeeLeaveBalance} Days
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      {request.status === 'Pending' ? (
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => openActionModal('approve', request)}
                            className="approve-btn inline-flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors border border-emerald-100 focus:outline-none"
                            title="Approve Leave"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openActionModal('reject', request)}
                            className="reject-btn inline-flex items-center justify-center h-8 w-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors border border-rose-100 focus:outline-none"
                            title="Reject Leave"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-slate-400 text-xs italic">
                          {request.managerResponse ? `"${request.managerResponse}"` : 'No response comment'}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-950 capitalize flex items-center space-x-2">
                <span>{activeModal.type === 'approve' ? 'Approve' : 'Reject'} Leave Request</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                For {activeModal.request.employeeName} ({activeModal.request.leaveType} Leave)
              </p>
            </div>

            <div className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs rounded-r-lg flex items-start space-x-1.5" id="modal-error-message">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="text-sm text-slate-600">
                <span className="font-semibold text-slate-800">Request details:</span> {activeModal.request.startDate} to {activeModal.request.endDate} ({activeModal.request.totalDays} {activeModal.request.totalDays === 1 ? 'day' : 'days'})
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Manager Feedback {activeModal.type === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  id="manager-feedback-input"
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={
                    activeModal.type === 'reject'
                      ? 'Please provide a reason for rejection (required)...'
                      : 'Add comment/remarks (optional)...'
                  }
                  className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white text-sm transition-all"
                  required={activeModal.type === 'reject'}
                ></textarea>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end space-x-3">
              <button
                type="button"
                onClick={closeActionModal}
                disabled={actionLoading}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-semibold transition-colors focus:outline-none"
              >
                Cancel
              </button>
              <button
                id="modal-confirm-btn"
                type="button"
                onClick={handleAction}
                disabled={actionLoading}
                className={`px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-xs focus:outline-none ${
                  activeModal.type === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                } ${actionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {actionLoading ? 'Processing...' : activeModal.type === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRequests;
