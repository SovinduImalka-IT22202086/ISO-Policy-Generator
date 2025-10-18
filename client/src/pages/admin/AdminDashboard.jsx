import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import documentService from '../../services/documentService';
import toast from 'react-hot-toast';
import UserModal from '../../components/admin/UserModal';
import {
  Users,
  Building2,
  FileText,
  Activity,
  Settings,
  Shield,
  TrendingUp,
  AlertCircle,
  Clock,
  
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [stats, setStats] = useState([
    { label: 'Total Users', value: '—', icon: Users, color: '#3B82F6', change: '' },
    { label: 'Organizations', value: '—', icon: Building2, color: '#10B981', change: '' },
    { label: 'Documents Generated', value: '—', icon: FileText, color: '#F59E0B', change: '' },
    { label: 'Active Sessions', value: '—', icon: Activity, color: '#8B5CF6', change: '' }
  ]);

  const [recentActivity, setRecentActivity] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const fetchOverview = async () => {
    setLoadingOverview(true);
    try {
      const ds = await adminService.getDashboardStats();
      const statsObj = ds && ds.data ? ds.data : ds || {};
      setStats([
        { label: 'Total Users', value: statsObj.totalUsers ?? stats[0].value, icon: Users, color: '#3B82F6', change: statsObj.userChange || '' },
        { label: 'Organizations', value: statsObj.totalOrgs ?? stats[1].value, icon: Building2, color: '#10B981', change: statsObj.orgChange || '' },
        { label: 'Documents Generated', value: statsObj.totalDocs ?? stats[2].value, icon: FileText, color: '#F59E0B', change: statsObj.docChange || '' },
        { label: 'Active Sessions', value: statsObj.activeSessions ?? stats[3].value, icon: Activity, color: '#8B5CF6', change: statsObj.sessionChange || '' }
      ]);

      const activityResp = await adminService.getRecentActivity(10);
      const list = Array.isArray(activityResp) ? activityResp : (activityResp.data || activityResp.activity || []);
      // normalize items to { user, action, time, status }
      const normalized = (list || []).map(a => ({
        user: (a.actor && (a.actor.email || a.actor)) || a.user || (a.actorId && a.actorId.email) || a.details || '-',
        action: a.action || a.type || a.message || '-',
        time: a.timestamp || a.time || a.createdAt || '-',
        status: a.status || 'info'
      }));
      setRecentActivity(normalized);
    } catch (err) {
      console.error('Failed to fetch overview', err, err?.response?.data);
      // Try fallbacks: fetch users, orgs, docs individually to compute counts
      try {
        const [usersResp, orgsResp, docsResp, activityResp] = await Promise.all([
          adminService.getAllUsers(1, 1000).catch(() => []),
          adminService.getAllOrganizations(1, 1000).catch(() => []),
          documentService.getDocumentHistory().catch(() => ({ success: true, data: [] })),
          adminService.getRecentActivity(10).catch(() => [])
        ]);

        const usersList = Array.isArray(usersResp) ? usersResp : (usersResp.users || usersResp.data || []);
        const orgsList = Array.isArray(orgsResp) ? orgsResp : (orgsResp.organizations || orgsResp.data || []);
        const docsList = (docsResp && docsResp.data) ? docsResp.data : (Array.isArray(docsResp) ? docsResp : []);
        const activityList = Array.isArray(activityResp) ? activityResp : (activityResp.data || activityResp.activity || []);

        setStats([
          { label: 'Total Users', value: usersList.length ?? 0, icon: Users, color: '#3B82F6', change: '' },
          { label: 'Organizations', value: orgsList.length ?? 0, icon: Building2, color: '#10B981', change: '' },
          { label: 'Documents Generated', value: docsList.length ?? 0, icon: FileText, color: '#F59E0B', change: '' },
          { label: 'Active Sessions', value: 0, icon: Activity, color: '#8B5CF6', change: '' }
        ]);

        const normalized = (activityList || []).map(a => ({
          user: (a.actor && (a.actor.email || a.actor)) || a.user || (a.actorId && a.actorId.email) || a.details || '-',
          action: a.action || a.type || a.message || '-',
          time: a.timestamp || a.time || a.createdAt || '-',
          status: a.status || 'info'
        }));
        setRecentActivity(normalized);
        toast.error('Overview loaded from fallback endpoints');
      } catch (fbErr) {
        console.error('Fallback fetch for overview failed', fbErr);
        toast.error(err?.response?.data?.message || 'Failed to load admin overview');
      }
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => { fetchOverview(); }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #E5E7EB',
        padding: '1.5rem 2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: '#111827', margin: 0 }}>
              Admin Control Panel
            </h1>
            <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
              System administration and monitoring
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3B82F6',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Dashboard
            </button>

            <button
              onClick={() => { logout(); navigate('/auth/login'); }}
              style={{
                padding: '0.5rem 0.9rem',
                backgroundColor: 'transparent',
                color: '#374151',
                border: '1px solid #E5E7EB',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #E5E7EB',
        padding: '0 2rem'
      }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'organizations', label: 'Organizations', icon: Building2 },
            { id: 'templates', label: 'Templates', icon: FileText },
            { id: 'audit', label: 'Audit Logs', icon: Shield },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '1rem 0',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderBottom: `2px solid ${isActive ? '#3B82F6' : 'transparent'}`,
                  color: isActive ? '#3B82F6' : '#6B7280',
                  cursor: 'pointer',
                  fontWeight: isActive ? '600' : '400',
                  fontSize: '0.875rem'
                }}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <main style={{ padding: '2rem' }}>
        {activeTab === 'overview' && (
          <div>
            {/* Stats Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '0.75rem',
                    border: '1px solid #E5E7EB'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                          {stat.label}
                        </p>
                        <p style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                          {stat.value}
                        </p>
                        <p style={{ 
                          fontSize: '0.75rem', 
                          color: stat.change.startsWith('+') ? '#10B981' : '#EF4444',
                          marginTop: '0.5rem',
                          margin: '0.5rem 0 0 0'
                        }}>
                          {stat.change} from last month
                        </p>
                      </div>
                      <div style={{
                        width: '3rem',
                        height: '3rem',
                        backgroundColor: `${stat.color}20`,
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Icon size={24} color={stat.color} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Activity */}
            <div style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                Recent Activity
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recentActivity.map((activity, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '0.5rem'
                  }}>
                    <div>
                      <p style={{ fontWeight: '500', color: '#111827', margin: '0 0 0.25rem 0' }}>
                        {activity.user}
                      </p>
                      <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: 0 }}>
                        {activity.action}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '0.75rem', color: '#9CA3AF', margin: 0 }}>
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'organizations' && <OrganizationManagement />}
        {activeTab === 'templates' && <TemplateManagement />}
        {activeTab === 'audit' && <AuditLogs />}
  {activeTab === 'settings' && <SystemSettings />}
      </main>
    </div>
  );
};
// ============================================
// 2. UserManagement Component
// ============================================
const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllUsers(1, 200);
      // adminService may return an array or an object { data: [], total }
      const list = Array.isArray(data) ? data : (data.users || data.data || []);
      setUsers(list);
    } catch (err) {
      console.error('Failed fetching users', err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleSave = async (formData) => {
    try {
      if (selectedUser && (selectedUser.id || selectedUser._id)) {
        const id = selectedUser.id || selectedUser._id;
        await adminService.updateUser(id, formData);
        toast.success('User updated');
      } else {
        await adminService.createUser(formData);
        toast.success('User created');
      }
      setShowModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Save user failed', err);
      toast.error(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleCreateClick = () => {
    setSelectedUser(null);
    setShowModal(true);
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
          User Management
        </h2>
        <button
          onClick={handleCreateClick}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#3B82F6',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + Add User
        </button>
      </div>

      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        border: '1px solid #E5E7EB',
        overflow: 'hidden'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#F9FAFB' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Name</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Last Login</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>No users found</td></tr>
            ) : (
              users.map(user => (
                <tr key={user._id || user.id || user.email} style={{ borderTop: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{user.name}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{user.email}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: '#EFF6FF',
                      color: '#3B82F6',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {Array.isArray(user.roles) ? user.roles.join(', ') : user.role || 'viewer'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: user.status === 'active' ? '#D1FAE5' : '#FEE2E2',
                      color: user.status === 'active' ? '#065F46' : '#991B1B',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {user.status || 'active'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#6B7280' }}>{user.lastLogin || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <button
                      onClick={() => handleEditUser(user)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: 'white',
                        color: '#3B82F6',
                        border: '1px solid #3B82F6',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        marginRight: '0.5rem'
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm(`Delete user ${user.email || user.name}? This cannot be undone.`)) return;
                        try {
                          const id = user._id || user.id || user.email;
                          await adminService.deleteUser(id);
                          toast.success('User deleted');
                          fetchUsers();
                        } catch (err) {
                          console.error('Delete failed', err);
                          toast.error(err.response?.data?.message || 'Failed to delete user');
                        }
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: 'white',
                        color: '#EF4444',
                        border: '1px solid #EF4444',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <UserModal
          user={selectedUser}
          onClose={() => { setShowModal(false); setSelectedUser(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

// ============================================
// 3. OrganizationManagement Component (connected to backend)
// ============================================
const OrganizationManagement = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchOrganizations = async () => {
    setLoadingOrgs(true);
    try {
      const resp = await adminService.getAllOrganizations(1, 200);
      // normalize possible response shapes
      let list = Array.isArray(resp) ? resp : (resp.data || resp.organizations || []);
      // Deduplicate entries by id/_id or organizationName/name (client-side safety)
      const seen = new Set();
      const unique = [];
      for (const o of list) {
        const key = String((o.id || o._id || o.organizationName || o.name || '')).toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(o);
        }
      }
      setOrganizations(unique);
    } catch (err) {
      console.error('Failed to load organizations', err);
      toast.error('Failed to load organizations');
    } finally {
      setLoadingOrgs(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleViewDetails = async (org) => {
    try {
      const id = org.id || org._id;
      const resp = await adminService.getOrganizationById(id);
      const details = resp && resp.data ? resp.data : resp;
      setSelectedOrg(details);
      setShowOrgModal(true);
    } catch (err) {
      console.error('Failed to fetch organization details', err);
      toast.error('Failed to fetch organization details');
    }
  };

  const handleDelete = async (orgId) => {
    if (!confirm('Delete this organization? This cannot be undone.')) return;
    try {
      await adminService.deleteOrganization(orgId);
      toast.success('Organization deleted');
      setOrganizations(prev => prev.filter(o => (o.id || o._id) !== orgId));
    } catch (err) {
      console.error('Delete failed', err);
      toast.error('Failed to delete organization');
    }
  };

  const handleSaveOrg = async (updates) => {
    if (!selectedOrg) return;
    setSaving(true);
    try {
      const id = selectedOrg.id || selectedOrg._id;
      const payload = { ...selectedOrg, ...updates };
      await adminService.updateOrganization(id, payload);
      toast.success('Organization updated');
      setShowOrgModal(false);
      fetchOrganizations();
    } catch (err) {
      console.error('Update failed', err);
      toast.error('Failed to update organization');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
          Organization Management
        </h2>
        <div>
          <button onClick={fetchOrganizations} style={{ padding: '0.5rem 1rem', marginRight: '0.5rem', borderRadius: '0.5rem', border: '1px solid #E5E7EB' }}>Refresh</button>
        </div>
      </div>

      {loadingOrgs ? (
        <div>Loading organizations...</div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '1.5rem'
        }}>
          {organizations.map(org => (
            <div key={org.id || org._id} style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                  {org.name}
                </h3>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  backgroundColor: org.plan === 'Premium' ? '#EFF6FF' : '#F3F4F6',
                  color: org.plan === 'Premium' ? '#3B82F6' : '#6B7280',
                  borderRadius: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: '600'
                }}>
                  {org.plan || '—'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: '#6B7280' }}>Users:</span>
                  <span style={{ fontWeight: '600', color: '#111827' }}>{org.userCount || org.users || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: '#6B7280' }}>Policies:</span>
                  <span style={{ fontWeight: '600', color: '#111827' }}>{org.policies || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: '#6B7280' }}>Status:</span>
                  <span style={{
                    padding: '0.125rem 0.5rem',
                    backgroundColor: org.status === 'active' ? '#D1FAE5' : '#FEF3C7',
                    color: org.status === 'active' ? '#065F46' : '#92400E',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {org.status || '—'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => handleViewDetails(org)} style={{ flex: 1, padding: '0.5rem', backgroundColor: '#3B82F6', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>View</button>
                <button onClick={() => handleDelete(org.id || org._id)} style={{ padding: '0.5rem', backgroundColor: 'white', color: '#EF4444', border: '1px solid #EF4444', borderRadius: '0.375rem', cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Organization Details Modal */}
      {showOrgModal && selectedOrg && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }} onClick={() => setShowOrgModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(90%, 800px)', backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{selectedOrg.name}</h3>
              <div>
                <button onClick={() => setShowOrgModal(false)} style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer' }}>Close</button>
              </div>
            </div>

            <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Name</label>
                <input value={selectedOrg.name || ''} onChange={(e) => setSelectedOrg(prev => ({ ...prev, name: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Plan</label>
                <select value={selectedOrg.plan || ''} onChange={(e) => setSelectedOrg(prev => ({ ...prev, plan: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }}>
                  <option value="">Select plan</option>
                  <option value="Free">Free</option>
                  <option value="Premium">Premium</option>
                  <option value="Trial">Trial</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Status</label>
                <select value={selectedOrg.status || ''} onChange={(e) => setSelectedOrg(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }}>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="trial">Trial</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Users</label>
                <input value={selectedOrg.userCount || selectedOrg.users || 0} onChange={(e) => setSelectedOrg(prev => ({ ...prev, userCount: Number(e.target.value) }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={() => setShowOrgModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', background: 'white' }}>Cancel</button>
              <button onClick={() => handleSaveOrg(selectedOrg)} disabled={saving} style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', background: '#3B82F6', color: 'white', border: 'none' }}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// 4. TemplateManagement Component
// ============================================
const TemplateManagement = () => {
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  

  const fetchTemplates = async (retryCount = 0) => {
    setLoadingTemplates(true);
    try {
      const resp = await adminService.getAllTemplates();
      const list = Array.isArray(resp) ? resp : (resp.data || []);
      setTemplates(list);
    } catch (err) {
      console.error('Failed to load templates', err);
      // Retry once after a short delay (server may be restarting)
      if (retryCount < 2) {
        console.log(`Retrying template load (attempt ${retryCount + 1})...`);
        setTimeout(() => fetchTemplates(retryCount + 1), 1000);
      } else {
        toast.error('Failed to load templates');
      }
    } finally {
      if (retryCount >= 2 || retryCount === 0) {
        setLoadingTemplates(false);
      }
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  const handleAdd = () => { setEditingTemplate({ title: '', control: '', version: 'v1.0', usage: 0, content: '' }); setShowTemplateModal(true); };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
  const validTypes = ['.md', '.txt', '.docx', '.pdf', '.xlsx', '.xls'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validTypes.includes(fileExtension)) {
  toast.error('Invalid file type. Please upload .md, .txt, .docx, .pdf, .xlsx, or .xls files');
      return;
    }

    // Helper: infer title from file name
    const inferTitle = (name) => {
      const base = name.replace(/\.[^.]+$/, '');
      const cleaned = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      // Title case
      return cleaned.replace(/\b\w/g, (m) => m.toUpperCase());
    };

    // Helper: infer control from file name (Procedure vs Policy Annex A number)
    const inferControl = (name) => {
      const base = name.toLowerCase();
      // If it's a procedure, label as 'Procedure'
      if (/(\bprocedures?\b|\bsop\b|work\s*instruction)/i.test(base)) return 'Procedure';

      // If the name already contains A.x or A.x.y, use it
      const ctrlMatch = base.match(/\b(a)[\s._-]?(\d{1,2})(?:[\s._-]?(\d{1,2}))?\b/i);
      if (ctrlMatch) {
        const a = ctrlMatch[2];
        const b = ctrlMatch[3];
        return b ? `A.${a}.${b}` : `A.${a}`;
      }

      // Keyword-based mapping (default generic 'policy' to A.5)
      if (/(information\s*security\s*policy|\bpolicy\b)/i.test(base)) return 'A.5';
      if (/(access\s*control|account\s*management|identity\s*and\s*access)/i.test(base)) return 'A.9';
      if (/(backup|business\s*continuity|disaster\s*recovery)/i.test(base)) return 'A.12';
      if (/(incident\s*response|incident\s*management|breach)/i.test(base)) return 'A.16';
      if (/(asset\s*inventory|asset\s*management)/i.test(base)) return 'A.5.9';
      if (/(acceptable\s*use)/i.test(base)) return 'A.5.10';
      if (/(log\s*review|event\s*logging)/i.test(base)) return 'A.8.4';

      // Fallback
      return 'A.0.0';
    };

    setUploadingFile(true);
    try {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          let contentText = '';
          let base64Payload = null;
          if (fileExtension === '.md' || fileExtension === '.txt') {
            contentText = e.target.result;
          } else {
            // Convert to base64 then ask server to extract text (no persistence)
            const base64 = btoa(
              new Uint8Array(e.target.result).reduce((data, byte) => data + String.fromCharCode(byte), '')
            );
            base64Payload = base64;
            const resp = await adminService.extractTextOnly({ fileName: file.name, fileType: fileExtension, content: base64 });
            if (!resp?.success) throw new Error(resp?.message || 'Extraction failed');
            contentText = resp.data?.text || '';
          }

          const autoTitle = inferTitle(file.name);
          const autoControl = inferControl(file.name);

          setEditingTemplate((prev) => ({
            ...(prev || {}),
            title: autoTitle,
            control: autoControl,
            content: contentText,
            version: (prev && prev.version) || 'v1.0',
            usage: (prev && prev.usage) || 0,
            fileName: file.name,
            fileType: fileExtension,
            // Keep base64 for binary uploads so backend can save the original file on Save
            fileContentBase64: base64Payload || undefined
          }));

          toast.success('File content loaded');
        } catch (error) {
          console.error('Error loading file content:', error);
          toast.error('Failed to load file content');
        } finally {
          setUploadingFile(false);
          // Reset file input to allow re-uploading same file if needed
          event.target.value = '';
        }
      };

      reader.onerror = () => {
        toast.error('Failed to read file');
        setUploadingFile(false);
      };

      if (fileExtension === '.md' || fileExtension === '.txt') {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    } catch (err) {
      console.error('File handling failed:', err);
      toast.error('Failed to process file');
      setUploadingFile(false);
    }
  };

  const handleEdit = async (tpl) => { 
    try {
      // Fetch full template with complete content
      const fullTemplate = await adminService.getTemplateById(tpl.id);
      setEditingTemplate(fullTemplate); 
      setShowTemplateModal(true); 
    } catch (err) {
      console.error('Failed to load full template', err);
      // Fallback to the preview data if fetch fails
      setEditingTemplate(tpl); 
      setShowTemplateModal(true);
      toast.error('Could not load full content, showing preview only');
    }
  };

  // Removed handleLoadExtractedText: content is auto-loaded on file selection

  const handleDelete = async (tplId) => {
    if (!confirm('Delete template?')) return;
    try {
      await adminService.deleteTemplate(tplId);
      toast.success('Template deleted');
      setTemplates(prev => prev.filter(t => String(t.id) !== String(tplId)));
    } catch (err) {
      console.error('Delete template failed', err);
      toast.error('Failed to delete template');
    }
  };

  const handleSaveTemplate = async (tpl) => {
    try {
      if (tpl.id) {
        await adminService.updateTemplate(tpl.id, tpl);
        toast.success('Template updated');
      } else {
        // If a file was selected, use the upload endpoint so the original file and extracted text are persisted
        if (tpl.fileName && tpl.fileType) {
          const isText = tpl.fileType === '.md' || tpl.fileType === '.txt';
          const payload = {
            title: tpl.title,
            control: tpl.control,
            version: tpl.version,
            content: isText ? tpl.content : tpl.fileContentBase64,
            fileName: tpl.fileName,
            fileType: tpl.fileType
          };

          if (!payload.content) {
            throw new Error('Missing file content. Please re-select the file and try again.');
          }

          const created = await adminService.uploadTemplate(payload);
          toast.success(created?.message || 'Template uploaded');
          // Use returned lightweight template if present
          tpl = created?.data || tpl;
        } else {
          // Manual creation without file
          const created = await adminService.createTemplate(tpl);
          toast.success('Template created');
          tpl = created;
        }
      }
      setShowTemplateModal(false);
      fetchTemplates();
    } catch (err) {
      console.error('Save template failed', err);
      toast.error('Failed to save template');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
          Template Management
        </h2>
        <button 
          onClick={handleAdd} 
          style={{ 
            padding: '0.75rem 1.5rem', 
            backgroundColor: '#3B82F6', 
            color: 'white', 
            border: 'none', 
            borderRadius: '0.5rem', 
            cursor: 'pointer', 
            fontWeight: '500',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          + Add Template
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loadingTemplates ? <div>Loading templates...</div> : (
          templates.map(template => (
            <div key={template.id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>{template.title}</h3>
                  {template.fileName && (
                    <span style={{ 
                      backgroundColor: '#10B981', 
                      color: 'white', 
                      fontSize: '0.75rem', 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.25rem',
                      fontWeight: '500'
                    }}>
                      📤 Uploaded
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6B7280', flexWrap: 'wrap' }}>
                  <span>Control: {template.control}</span>
                  <span>•</span>
                  <span>Version: {template.version}</span>
                  <span>•</span>
                  <span>Used {template.usage} times</span>
                  {template.fileName && (
                    <>
                      <span>•</span>
                      <span>File: {template.fileName}</span>
                    </>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => handleEdit(template)} style={{ padding: '0.5rem 1rem', backgroundColor: 'white', color: '#3B82F6', border: '1px solid #3B82F6', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem' }}>Edit</button>
                <button onClick={() => handleDelete(String(template.id || template._id))} style={{ padding: '0.5rem 1rem', backgroundColor: 'white', color: '#EF4444', border: '1px solid #EF4444', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem' }}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {showTemplateModal && editingTemplate && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }} onClick={() => setShowTemplateModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(90%, 800px)', backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', maxHeight: '90vh', overflow: 'auto' }}>
            <h3 style={{ margin: 0 }}>{editingTemplate.id ? 'Edit Template' : 'Add Template'}</h3>
            
            {/* Upload option for new templates */}
            {!editingTemplate.id && (
              <div style={{ 
                marginTop: '1rem', 
                padding: '1rem', 
                backgroundColor: '#F9FAFB', 
                border: '2px dashed #D1D5DB', 
                borderRadius: '0.5rem',
                textAlign: 'center'
              }}>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', color: '#6B7280' }}>
                  Upload a file or enter manually below
                </p>
                <label style={{ 
                  padding: '0.5rem 1rem', 
                  backgroundColor: '#3B82F6', 
                  color: 'white', 
                  borderRadius: '0.375rem', 
                  cursor: uploadingFile ? 'not-allowed' : 'pointer',
                  opacity: uploadingFile ? 0.6 : 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  <FileText size={16} />
                  {uploadingFile ? 'Processing...' : 'Choose File (.md, .txt, .docx, .pdf, .xlsx, .xls)'}
                  <input 
                    type="file" 
                    accept=".md,.txt,.docx,.pdf,.xlsx,.xls"
                    onChange={handleFileUpload}
                    disabled={uploadingFile}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            )}
            
            {/* File Info Banner (if uploaded) */}
            {editingTemplate.fileName && (
              <div style={{ 
                marginTop: '1rem', 
                padding: '0.75rem', 
                backgroundColor: '#D1FAE5', 
                border: '1px solid #10B981', 
                borderRadius: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <FileText size={16} color="#059669" />
                <span style={{ fontSize: '0.875rem', color: '#065F46' }}>
                  <strong>Uploaded File:</strong> {editingTemplate.fileName}
                  {editingTemplate.fileType && ` (${editingTemplate.fileType})`}
                </span>
              </div>
            )}
            
            <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>Title</label>
                <input value={editingTemplate.title} onChange={(e) => setEditingTemplate(prev => ({ ...prev, title: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>Control</label>
                <input value={editingTemplate.control} onChange={(e) => setEditingTemplate(prev => ({ ...prev, control: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} placeholder="e.g., A.5.1" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>Version</label>
                <input value={editingTemplate.version} onChange={(e) => setEditingTemplate(prev => ({ ...prev, version: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} placeholder="e.g., v1.0" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>Usage Count</label>
                <input type="number" value={editingTemplate.usage} onChange={(e) => setEditingTemplate(prev => ({ ...prev, usage: Number(e.target.value) }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    Content
                    {editingTemplate.fileName && (
                      <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#6B7280', fontWeight: 'normal' }}>
                        (from uploaded file)
                      </span>
                    )}
                  </label>
                  
                  {/* Removed 'Load from file' and 'Load extracted text' buttons; file selection above auto-populates fields */}
                </div>
                <textarea 
                  value={editingTemplate.content} 
                  onChange={(e) => setEditingTemplate(prev => ({ ...prev, content: e.target.value }))} 
                  rows={10} 
                  style={{ 
                    width: '100%', 
                    padding: '0.5rem', 
                    border: '1px solid #D1D5DB', 
                    borderRadius: '0.375rem',
                    fontFamily: 'monospace',
                    fontSize: '0.875rem'
                  }} 
                  placeholder="Enter template content or upload a file..."
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={() => setShowTemplateModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', background: 'white', cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleSaveTemplate(editingTemplate)} style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', background: '#3B82F6', color: 'white', border: 'none', cursor: 'pointer' }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// 5. AuditLogs Component (connected)
// ============================================
const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(200);
  const [filterUser, setFilterUser] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (filterUser) filters.user = filterUser;
      if (limit) filters.limit = limit;
      const resp = await adminService.getAuditLogs(filters);
      const list = Array.isArray(resp) ? resp : (resp.data || resp.logs || []);
      setLogs(list);
    } catch (err) {
      console.error('Failed to load audit logs', err);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const handleRefresh = () => fetchLogs();

  const handleExport = async () => {
    try {
      const filters = {};
      if (filterUser) filters.user = filterUser;
      const blob = await adminService.exportAuditLogs(filters);
      // export blob as CSV/JSON depending on server
      const url = window.URL.createObjectURL(new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Export started');
    } catch (err) {
      console.error('Export failed', err);
      toast.error('Export failed');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>Audit Logs</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input placeholder="Filter by user email" value={filterUser} onChange={(e) => setFilterUser(e.target.value)} style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }}>
            <option value={50}>50</option>
            <option value={100}>100</option>
            <option value={200}>200</option>
          </select>
          <button onClick={handleRefresh} style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', border: '1px solid #E5E7EB', background: 'white' }}>{loading ? 'Refreshing...' : 'Refresh'}</button>
          <button onClick={handleExport} style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', background: '#10B981', color: 'white', border: 'none' }}>Export</button>
          <button onClick={async () => {
            if (!confirm('Clear all audit activity? This cannot be undone.')) return;
            try {
              await adminService.clearActivity();
              toast.success('Audit activity cleared');
              fetchLogs();
            } catch (err) {
              console.error('Clear activity failed', err);
              toast.error('Failed to clear activity');
            }
          }} style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', background: '#EF4444', color: 'white', border: 'none' }}>Clear</button>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#F9FAFB' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Timestamp</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>User</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Action</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Entity</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '1rem', textAlign: 'center' }}>Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '1rem', textAlign: 'center' }}>No audit logs found</td></tr>
            ) : (
              logs.map((log, idx) => (
                <tr key={log._id || log.id || idx} style={{ borderTop: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#6B7280' }}>{log.timestamp || log.createdAt || log.time}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{(log.actor && (log.actor.email || log.actor)) || log.user || log.actorId?.email || '-'}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{log.action}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{log.entity || log.target || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ padding: '0.25rem 0.75rem', backgroundColor: log.status === 'success' ? '#D1FAE5' : '#FEE2E2', color: log.status === 'success' ? '#065F46' : '#991B1B', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>{log.status || 'info'}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================
// 6. SystemSettings Component
// ============================================
const SystemSettings = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [security, setSecurity] = useState({ requireMFA: false, auditLogging: true, sessionTimeoutMinutes: 30 });
  const [pwd, setPwd] = useState({ oldPassword: '', newPassword: '', confirm: '' });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const resp = await adminService.getSystemSettings();
      const data = resp?.data || resp || {};
      if (data.security) setSecurity(data.security);
    } catch (err) {
      console.error('Failed to load settings', err);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSettings(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { security };
      const saved = await adminService.updateSystemSettings(payload);
      const data = saved?.data || saved || {};
      setSecurity(data.security || security);
      toast.success('Settings saved');
    } catch (err) {
      console.error('Save settings failed', err);
      toast.error(err?.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!pwd.newPassword || pwd.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (pwd.newPassword !== pwd.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await adminService.resetPassword({ oldPassword: pwd.oldPassword, newPassword: pwd.newPassword });
      toast.success('Password updated');
      setPwd({ oldPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      console.error('Password reset failed', err);
      toast.error(err?.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1.5rem' }}>
        System Settings
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid #E5E7EB'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            Security Settings
          </h3>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!security.requireMFA} onChange={(e) => setSecurity(s => ({ ...s, requireMFA: e.target.checked }))} style={{ width: '1.25rem', height: '1.25rem' }} />
                <span style={{ fontSize: '0.875rem' }}>Require MFA for admin users</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!security.auditLogging} onChange={(e) => setSecurity(s => ({ ...s, auditLogging: e.target.checked }))} style={{ width: '1.25rem', height: '1.25rem' }} />
                <span style={{ fontSize: '0.875rem' }}>Enable audit logging</span>
              </label>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Session timeout (minutes)</label>
                <input type="number" min={5} max={480} value={security.sessionTimeoutMinutes} onChange={(e) => setSecurity(s => ({ ...s, sessionTimeoutMinutes: Number(e.target.value) }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
              </div>
            </div>
          )}

          <div style={{ marginTop: '1rem' }}>
            <button onClick={handleSave} disabled={saving} style={{
              padding: '0.75rem 1.5rem', backgroundColor: '#3B82F6', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '500'
            }}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid #E5E7EB'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            Admin Password Reset
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Current password</label>
              <input type="password" value={pwd.oldPassword} onChange={(e) => setPwd(p => ({ ...p, oldPassword: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
            </div>
            <div></div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>New password</label>
              <input type="password" value={pwd.newPassword} onChange={(e) => setPwd(p => ({ ...p, newPassword: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Confirm new password</label>
              <input type="password" value={pwd.confirm} onChange={(e) => setPwd(p => ({ ...p, confirm: e.target.value }))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem' }} />
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button onClick={handlePasswordReset} style={{ padding: '0.6rem 1rem', background: '#10B981', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Update Password</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;