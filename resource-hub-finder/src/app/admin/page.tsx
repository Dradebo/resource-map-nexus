"use client";
import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminLogin from "@/components/admin-login";
import { LogOut } from "lucide-react";

interface ResourceHub {
  id: number;
  name: string;
  description: string;
  type: string;
  target_groups: string;
  address: string;
  latitude?: number;
  longitude?: number;
  website: string;
  email: string;
  phone: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  reviewed_by?: number;
  reviewed_at?: string;
  submitted_at: string;
  created_at: string;
  updated_at: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>(undefined);
  const [adminInfo, setAdminInfo] = useState<{ username: string } | null>(null);
  
  const [hubs, setHubs] = useState<ResourceHub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [selectedHubs, setSelectedHubs] = useState<Set<number>>(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('admin_token');
      const adminData = localStorage.getItem('admin_info');
      
      if (token && adminData) {
        try {
          // For now, skip server verification since we're using client-side auth
          // In production, you'd verify the token against the PHP backend
          setIsAuthenticated(true);
          setAdminInfo(JSON.parse(adminData));
          return;
        } catch (error) {
          console.error('Auth check failed:', error);
        }
        
        // Clear invalid tokens
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_info');
      }
    };
    
    checkAuth();
  }, []);

  const handleLogin = async (credentials: { username: string; password: string }) => {
    setAuthLoading(true);
    setAuthError(undefined);
    
    try {
      const response = await fetch('/admin_login.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();
      
      if (data.success) {
        // Store authentication info in localStorage
        localStorage.setItem('admin_token', data.token);
        localStorage.setItem('admin_info', JSON.stringify(data.user));
        
        setIsAuthenticated(true);
        setAdminInfo(data.user);
        setAuthError(undefined);
      } else {
        setAuthError(data.error || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      setAuthError('Login failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('admin_token');
    
    try {
      if (token) {
        // For PHP backend, just clear client-side storage
        // In production, you might want to invalidate the token server-side
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local state regardless of API success
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_info');
      setIsAuthenticated(false);
      setAdminInfo(null);
      setHubs([]);
    }
  };

  const fetchHubs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/get_pending_hubs.php?status=${filter}`);
      if (!res.ok) throw new Error("Failed to fetch hubs");
      const data = await res.json();
      if (data.success) {
        setHubs(data.data);
      } else {
        throw new Error(data.error || "Unknown error");
      }
    } catch (err: unknown) {
        setError((err as Error).message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [filter])

  useEffect(() => {
    if (isAuthenticated) {
      fetchHubs();
    }
  }, [filter, isAuthenticated, fetchHubs]);

  const handleAction = async (hubId: number, action: 'approve' | 'reject', rejectionReason?: string) => {
    setActionLoading(hubId);
    try {
      const payload: {
        hub_id: number;
        action: string;
        admin_id: number;
        rejection_reason?: string;
      } = {
        hub_id: hubId,
        action: action,
        admin_id: 1 // Default admin ID for now
      };
      
      if (action === 'reject' && rejectionReason) {
        payload.rejection_reason = rejectionReason;
      }

      const res = await fetch('/hub_admin_action.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to perform action");
      const data = await res.json();
      
      if (data.success) {
        // Send email notification
        await fetch('/email_notification.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            hub_id: hubId,
            email_type: action === 'approve' ? 'approval' : 'rejection',
            rejection_reason: rejectionReason || undefined
          })
        });

        // Refresh the list
        fetchHubs();
      } else {
        throw new Error(data.error || "Unknown error");
      }
    } catch (err: unknown) {
      setError((err as Error).message || 'An error occurred');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = (hubId: number) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (reason && reason.trim()) {
      handleAction(hubId, 'reject', reason.trim());
    }
  };

  const handleSelectHub = (hubId: number) => {
    const newSelected = new Set(selectedHubs);
    if (newSelected.has(hubId)) {
      newSelected.delete(hubId);
    } else {
      newSelected.add(hubId);
    }
    setSelectedHubs(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedHubs.size === hubs.length) {
      setSelectedHubs(new Set());
    } else {
      setSelectedHubs(new Set(hubs.map(hub => hub.id)));
    }
  };

  const handleBulkAction = async (action: 'approve' | 'reject') => {
    if (selectedHubs.size === 0) return;
    
    let reason = '';
    if (action === 'reject') {
      reason = prompt("Please provide a reason for bulk rejection:") || '';
      if (!reason.trim()) return;
    }

    setBulkActionLoading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const hubId of selectedHubs) {
        try {
          const payload: {
            hub_id: number;
            action: string;
            admin_id: number;
            rejection_reason?: string;
          } = {
            hub_id: hubId,
            action: action,
            admin_id: 1
          };
          
          if (action === 'reject' && reason) {
            payload.rejection_reason = reason;
          }

          const res = await fetch('/hub_admin_action.php', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
          });

          if (!res.ok) throw new Error("Failed to perform action");
          const data = await res.json();
          
          if (data.success) {
            // Send email notification
            await fetch('/email_notification.php', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                hub_id: hubId,
                email_type: action === 'approve' ? 'approval' : 'rejection',
                rejection_reason: reason || undefined
              })
            });
            successCount++;
          } else {
            errorCount++;
          }
        } catch {
          errorCount++;
        }
      }

      setSelectedHubs(new Set());
      fetchHubs();
      
      if (errorCount > 0) {
        setError(`Bulk action completed: ${successCount} successful, ${errorCount} failed`);
      } else {
        setError(`Successfully ${action}ed ${successCount} hubs`);
        setTimeout(() => setError(null), 3000);
      }
    } finally {
      setBulkActionLoading(false);
    }
  };

  const exportToCSV = () => {
    const csvData = hubs.map(hub => ({
      'ID': hub.id,
      'Name': hub.name,
      'Description': hub.description,
      'Type': hub.type,
      'Target Groups': hub.target_groups,
      'Address': hub.address,
      'Email': hub.email,
      'Phone': hub.phone,
      'Website': hub.website,
      'Status': hub.status,
      'Submitted At': hub.submitted_at,
      'Latitude': hub.latitude || '',
      'Longitude': hub.longitude || ''
    }));

    const csvHeaders = Object.keys(csvData[0] || {});
    const csvRows = csvData.map(row => 
      csvHeaders.map(header => `"${(row as Record<string, unknown>)[header] || ''}"`).join(',')
    );
    
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resource-hubs-${filter}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <AdminLogin 
        onLogin={handleLogin}
        error={authError}
        loading={authLoading}
      />
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back, {adminInfo?.username}</p>
          {hubs.length > 0 && (
            <p className="text-sm text-gray-500">
              {hubs.length} hubs • {selectedHubs.size} selected
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportToCSV}
            disabled={hubs.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md disabled:opacity-50"
          >
            📊 Export CSV
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
      
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-4 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
          <button
            key={status}
            onClick={() => {
              setFilter(status);
              setSelectedHubs(new Set());
            }}
            className={`px-4 py-2 rounded capitalize ${
              filter === status 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Bulk Actions Bar */}
      {selectedHubs.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-blue-800">
              {selectedHubs.size} hub{selectedHubs.size > 1 ? 's' : ''} selected
            </div>
            <div className="flex items-center gap-2">
              {filter === 'pending' && (
                <>
                  <button
                    onClick={() => handleBulkAction('approve')}
                    disabled={bulkActionLoading}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm disabled:opacity-50"
                  >
                    {bulkActionLoading ? 'Processing...' : 'Bulk Approve'}
                  </button>
                  <button
                    onClick={() => handleBulkAction('reject')}
                    disabled={bulkActionLoading}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm disabled:opacity-50"
                  >
                    {bulkActionLoading ? 'Processing...' : 'Bulk Reject'}
                  </button>
                </>
              )}
              <button
                onClick={() => setSelectedHubs(new Set())}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select All */}
      {hubs.length > 0 && (
        <div className="mb-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selectedHubs.size === hubs.length}
              onChange={handleSelectAll}
              className="rounded"
            />
            Select all {hubs.length} hubs
          </label>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid gap-6">
          {hubs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No {filter === 'all' ? '' : filter} hubs found.
            </div>
          ) : (
            hubs.map(hub => (
              <Card key={hub.id} className="w-full">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedHubs.has(hub.id)}
                        onChange={() => handleSelectHub(hub.id)}
                        className="mt-1 rounded"
                      />
                      <div className="flex-1">
                        <CardTitle className="text-xl">{hub.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(hub.status)}`}>
                            {hub.status}
                          </span>
                          <span className="text-sm text-gray-500">
                            Submitted: {new Date(hub.submitted_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {hub.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(hub.id, 'approve')}
                          disabled={actionLoading === hub.id}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          {actionLoading === hub.id ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleReject(hub.id)}
                          disabled={actionLoading === hub.id}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2">Details</h4>
                      <p className="text-sm text-gray-600 mb-3">{hub.description}</p>
                      
                      <div className="mb-3">
                        <p className="text-sm font-medium mb-1">Resource Types:</p>
                        <div className="flex flex-wrap gap-1">
                          {hub.type ? hub.type.split(",").map((type, idx) => (
                            <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                              {type.trim()}
                            </span>
                          )) : <span className="text-xs text-gray-500">Not specified</span>}
                        </div>
                      </div>

                      <div className="mb-2">
                        <p className="text-sm font-medium mb-1">Target Groups:</p>
                        <div className="flex flex-wrap gap-1">
                          {hub.target_groups ? hub.target_groups.split(",").map((group, idx) => (
                            <span key={idx} className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                              {group.trim()}
                            </span>
                          )) : <span className="text-xs text-gray-500">Not specified</span>}
                        </div>
                      </div>

                      <p className="text-sm"><strong>Address:</strong> {hub.address}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Contact</h4>
                      <p className="text-sm"><strong>Email:</strong> {hub.email}</p>
                      <p className="text-sm"><strong>Phone:</strong> {hub.phone || 'Not provided'}</p>
                      <p className="text-sm"><strong>Website:</strong> {hub.website || 'Not provided'}</p>
                      {hub.latitude && hub.longitude && (
                        <p className="text-sm"><strong>Coordinates:</strong> {hub.latitude}, {hub.longitude}</p>
                      )}
                    </div>
                  </div>
                  {hub.rejection_reason && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                      <strong className="text-red-800">Rejection Reason:</strong>
                      <p className="text-red-700 text-sm mt-1">{hub.rejection_reason}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
