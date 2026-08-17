import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, AlertCircle, CheckSquare, Sparkles, ArrowLeft } from 'lucide-react';

const ApplyLeave = () => {
  const { apiCall, user } = useAuth();
  const navigate = useNavigate();

  const [leaveType, setLeaveType] = useState('Annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [dayType, setDayType] = useState('Full'); // NEW STATE
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-reset dayType to Full if date range is multi-day
  React.useEffect(() => {
    if (startDate !== endDate) {
      setDayType('Full');
    }
  }, [startDate, endDate]);

  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleValidation = () => {
    if (!leaveType) {
      return 'Invalid leave type selected.';
    }
    if (!startDate) {
      return 'Start date is required.';
    }
    if (!endDate) {
      return 'End date is required.';
    }
    if (!reason || reason.trim() === '') {
      return 'Reason is required.';
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return 'Invalid date formats selected.';
    }

    if (end < start) {
      return 'End date cannot be before start date.';
    }

    const todayStr = getTodayString();
    if (startDate < todayStr) {
      return 'Leave request cannot be for a past date.';
    }

    // Calculate duration
    const diffTime = end.getTime() - start.getTime();
    let totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    if (startDate === endDate && dayType === 'Half') {
      totalDays = 0.5;
    }

    // Check balance if not unpaid
    if (leaveType !== 'Unpaid' && user) {
      if (totalDays > user.leaveBalance) {
        return 'Leave duration exceeds available balance.';
      }
    }

    return null; // Passes validation
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = handleValidation();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await apiCall('/leave/apply', {
        method: 'POST',
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate,
          reason,
          dayType // NEW PARAMETER
        })
      });

      setSuccess('Leave request submitted successfully!');
      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');
      
      // Navigate to history after 1.5 seconds
      setTimeout(() => {
        navigate('/leave-history');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit leave request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back to Dashboard */}
      <Link
        to="/dashboard"
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors uppercase tracking-wider mb-6"
      >
        <ArrowLeft className="mr-1 h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-indigo-50 to-indigo-100/50 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Apply for Leave</h2>
            <p className="text-xs text-slate-500 mt-1">Submit a request to your manager for approval</p>
          </div>
          <div className="bg-white px-4 py-2 border border-indigo-100 rounded-xl text-center shadow-xs">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Available Balance</span>
            <span className="text-lg font-extrabold text-indigo-600" id="apply-balance-display">
              {user?.leaveBalance ?? 0} Days
            </span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-start space-x-2 text-sm rounded-r-lg" id="error-message">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 flex items-start space-x-2 text-sm rounded-r-lg" id="success-message">
              <CheckSquare className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Leave Type */}
              <div className="md:col-span-3">
                <label htmlFor="leaveType" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Leave Type
                </label>
                <select
                  id="leaveType"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all sm:text-sm"
                >
                  <option value="Annual">Annual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Maternity">Maternity Leave</option>
                  <option value="Paternity">Paternity Leave</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label htmlFor="startDate" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all sm:text-sm"
                  required
                />
              </div>

              {/* End Date */}
              <div>
                <label htmlFor="endDate" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  End Date
                </label>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all sm:text-sm"
                  required
                />
              </div>

              {/* Calculated Days Preview */}
              <div className="flex flex-col justify-end">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center space-x-2 text-slate-600 h-[46px]">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span className="text-xs font-medium">
                    {startDate && endDate ? (
                      (() => {
                        const start = new Date(startDate);
                        const end = new Date(endDate);
                        if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
                          return 'Invalid date range';
                        }
                        const diffTime = end.getTime() - start.getTime();
                        let days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                        if (startDate === endDate && dayType === 'Half') {
                          days = 0.5;
                        }
                        return `Calculated: ${days} ${days === 1 ? 'day' : 'days'}`;
                      })()
                    ) : (
                      'Choose dates to compute'
                    )}
                  </span>
                </div>
              </div>

              {/* Day Type Selector (Only show if single-day request) */}
              {startDate && endDate && startDate === endDate && (
                <div className="md:col-span-3 bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-2">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Day Type Option
                  </span>
                  <div className="flex space-x-6">
                    <label className="inline-flex items-center text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="dayType"
                        value="Full"
                        checked={dayType === 'Full'}
                        onChange={() => setDayType('Full')}
                        className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 mr-2"
                      />
                      Full Day Leave (1.0 day)
                    </label>
                    <label className="inline-flex items-center text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        id="half-day-radio"
                        name="dayType"
                        value="Half"
                        checked={dayType === 'Half'}
                        onChange={() => setDayType('Half')}
                        className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 mr-2"
                      />
                      Half Day Leave (0.5 days)
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Reason */}
            <div>
              <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Reason for Leave
              </label>
              <textarea
                id="reason"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please describe the reason for your leave request..."
                className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all sm:text-sm"
                required
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                id="submit-leave-btn"
                type="submit"
                disabled={loading}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  loading
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]'
                }`}
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplyLeave;
