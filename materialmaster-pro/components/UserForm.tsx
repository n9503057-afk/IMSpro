
import React, { useState, useMemo } from 'react';
import { User, Department, UserRole, UserStatus } from '../types';
import { DEPARTMENTS, USER_ROLES, USER_STATUSES } from '../constants';

interface Props {
  initialData?: User;
  users: User[];
  onSave: (user: User) => void;
  onCancel: () => void;
}

const UserForm: React.FC<Props> = ({ initialData, users, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<User>>(
    initialData || {
      status: UserStatus.ACTIVE,
      department: Department.PURCHASE,
      // Fix: Changed UserRole.OPERATOR (which doesn't exist) to UserRole.VIEWER
      role: UserRole.VIEWER,
      password: '',
    }
  );

  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length > 8) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[^A-Za-z0-9]/.test(password)) score += 25;
    return score;
  }, [password]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.userId) newErrors.userId = "User ID is required";
    if (!formData.name) newErrors.name = "Full Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    
    if (!initialData) {
      if (!password) newErrors.password = "Password is required";
      if (passwordStrength < 75) newErrors.password = "Password is too weak";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        password: password || initialData?.password,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as User);
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength <= 25) return 'bg-red-500';
    if (passwordStrength <= 50) return 'bg-orange-500';
    if (passwordStrength <= 75) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-800">
          {initialData ? 'Update User Details' : 'Register New User'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">User ID (Unique)</label>
            <input 
              type="text" 
              value={formData.userId || ''} 
              onChange={e => setFormData({ ...formData, userId: e.target.value.toLowerCase().replace(/\s/g, '') })}
              className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${errors.userId ? 'border-red-500' : 'border-slate-300'}`}
              placeholder="e.g. jdoe01"
              disabled={!!initialData}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input 
              type="text" 
              value={formData.name || ''} 
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input 
                type="email" 
                value={formData.email || ''} 
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg"
                placeholder="email@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input 
                type="text" 
                value={formData.phone || ''} 
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg"
                placeholder="+1 234..."
              />
            </div>
          </div>
        </div>

        {/* Organization Info */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
              <select 
                value={formData.department} 
                onChange={e => setFormData({ ...formData, department: e.target.value as Department })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
              <select 
                value={formData.role} 
                onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {USER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reporting Manager</label>
            <select 
              value={formData.reportingToId || ''} 
              onChange={e => setFormData({ ...formData, reportingToId: e.target.value || undefined })}
              className="w-full p-2 border border-slate-300 rounded-lg"
            >
              <option value="">None (Top Level)</option>
              {users.filter(u => u.id !== initialData?.id).map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <div className="flex gap-4">
              {USER_STATUSES.map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="status" 
                    checked={formData.status === s} 
                    onChange={() => setFormData({ ...formData, status: s as UserStatus })}
                  />
                  <span className="text-sm">{s}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Password Section */}
      <div className="pt-6 border-t border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase">Credentials</h3>
        <div className="max-w-md">
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {initialData ? 'New Password (leave blank to keep current)' : 'Set Password'}
          </label>
          <input 
            type="password" 
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Min 8 chars, 1 number, 1 symbol"
          />
          {password && (
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-500">
                <span>Password Strength</span>
                <span>{passwordStrength}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-500 ${getStrengthColor()}`} style={{ width: `${passwordStrength}%` }}></div>
              </div>
              {passwordStrength < 75 && <p className="text-[10px] text-orange-600">Include uppercase, numbers and symbols for better security.</p>}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-8 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 font-bold"
        >
          {initialData ? 'Update User' : 'Register User'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
