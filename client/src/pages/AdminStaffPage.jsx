import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icons';
import * as adminService from '../services/adminService';
import * as userService from '../services/userService';

const ROLE_OPTIONS = ['employee', 'staff', 'admin'];

export function AdminStaffPage() {
  const [invitations, setInvitations] = useState([]);
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState('');
  const [expiry, setExpiry] = useState('48');
  const [createdLink, setCreatedLink] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingUser, setUpdatingUser] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [inviteResponse, usersResponse] = await Promise.all([
        adminService.listStaffInvitations(),
        userService.getUsersList(),
      ]);

      setInvitations(inviteResponse?.data?.invitations || []);
      setUsers(usersResponse?.data?.users || []);
    } catch (err) {
      setError(err?.message || 'Unable to load staff management data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const createInvitation = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreatedLink('');

    if (!email.trim()) {
      setError('Enter the staff email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await adminService.createStaffInvitation({
        email: email.trim(),
        expires_in_hours: Number(expiry),
      });

      const token = response?.data?.token;
      const path = response?.data?.registration_path;

      if (!response?.success || !token || !path) {
        throw new Error(response?.message || 'Unable to create invitation.');
      }

      const link = `${window.location.origin}${path}`;
      setCreatedLink(link);
      setEmail('');
      setSuccess('Staff invitation created successfully.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Unable to create staff invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(createdLink);
      setSuccess('Registration link copied.');
    } catch {
      setError('Unable to copy automatically. Select and copy the registration link manually.');
    }
  };

  const revokeInvitation = async (id) => {
    const confirmed = window.confirm('Are you sure you want to revoke this invitation?');
    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await adminService.revokeStaffInvitation(id);
      setSuccess('Invitation revoked successfully.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Unable to revoke invitation.');
    }
  };

  const changeRole = async (userId, role) => {
    setError('');
    setSuccess('');
    setUpdatingUser(userId);

    try {
      await adminService.updateUserRole(userId, role);
      setSuccess('User role updated. The user must sign in again.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Unable to update user role.');
    } finally {
      setUpdatingUser(null);
    }
  };

  const statusClass = (status) => {
    if (status === 'used') return 'bg-emerald-50 text-emerald-700';
    if (status === 'revoked') return 'bg-rose-50 text-rose-700';
    if (status === 'expired') return 'bg-slate-100 text-slate-600';
    return 'bg-amber-50 text-amber-700';
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Staff & User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage staff invitations and account permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <Icon name="refresh" className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Create invitation */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Invite a staff member</h2>
        <p className="mt-1 text-sm text-slate-500">
          An invitation is required before someone can register with the Staff role.
        </p>

        <form onSubmit={createInvitation} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="invite-email" className="block text-sm font-medium text-slate-700">
              Staff email address
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@company.com"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="invite-expiry" className="block text-sm font-medium text-slate-700">
              Expires in
            </label>
            <select
              id="invite-expiry"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="24">24 hours</option>
              <option value="48">48 hours</option>
              <option value="72">72 hours</option>
              <option value="168">7 days</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
            >
              <Icon name="plus" className="h-4 w-4" />
              {submitting ? 'Creating...' : 'Create invitation'}
            </button>
          </div>
        </form>

        {createdLink && (
          <div className="mt-5 rounded-lg border border-indigo-200 bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">Staff registration link</p>
            <p className="mt-2 break-all text-xs text-indigo-800">{createdLink}</p>
            <button
              type="button"
              onClick={copyLink}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Icon name="copy" className="h-3.5 w-3.5" />
              Copy registration link
            </button>
            <p className="mt-2 text-xs text-indigo-700">
              Share this link securely with the invited person. The token is only returned when the invitation is created.
            </p>
          </div>
        )}
      </section>

      {/* Invitations */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Staff invitations</h2>
          <p className="mt-1 text-xs text-slate-500">
            Invitations that have been created by administrators.
          </p>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading invitations...</div>
        ) : invitations.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No invitations found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Expires</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.map((invite) => (
                  <tr key={invite.id}>
                    <td className="px-5 py-3 font-medium text-slate-800">{invite.email}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(invite.status)}`}>
                        {invite.status || 'pending'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {invite.expires_at ? new Date(invite.expires_at).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-3">
                      {invite.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => revokeInvitation(invite.id)}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-800"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* User management */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Registered users</h2>
          <p className="mt-1 text-xs text-slate-500">
            Update the access role assigned to existing accounts.
          </p>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-3 font-medium text-slate-800">{user.name}</td>
                    <td className="px-5 py-3 text-slate-500">{user.email}</td>
                    <td className="px-5 py-3">
                      <select
                        value={user.role}
                        disabled={updatingUser === user.id}
                        onChange={(e) => changeRole(user.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 disabled:opacity-50"
                        aria-label={`Change role for ${user.name}`}
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}