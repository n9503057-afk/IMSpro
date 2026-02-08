
import React from 'react';
import { UserRole, PermissionResource, PermissionAction } from '../types';
import { USER_ROLES, ROLE_PERMISSIONS } from '../constants';

const PermissionMatrix: React.FC = () => {
  const resources = Object.values(PermissionResource);
  const actions = Object.values(PermissionAction);

  const getActionAbbreviation = (action: PermissionAction) => {
    switch (action) {
      case PermissionAction.CREATE: return 'C';
      case PermissionAction.EDIT: return 'E';
      case PermissionAction.DELETE: return 'D';
      case PermissionAction.VIEW: return 'V';
      case PermissionAction.APPROVE: return 'A';
      default: return '';
    }
  };

  const getActionColor = (action: PermissionAction) => {
    switch (action) {
      case PermissionAction.CREATE: return 'bg-blue-100 text-blue-700 border-blue-200';
      case PermissionAction.EDIT: return 'bg-amber-100 text-amber-700 border-amber-200';
      case PermissionAction.DELETE: return 'bg-rose-100 text-rose-700 border-rose-200';
      case PermissionAction.VIEW: return 'bg-slate-100 text-slate-700 border-slate-200';
      case PermissionAction.APPROVE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-lg font-bold text-slate-800">Module-Wise Access Matrix</h3>
        <p className="text-sm text-slate-500 mt-1">Audit granular permissions for each role across system modules.</p>
        
        <div className="flex flex-wrap gap-4 mt-4">
          {actions.map(action => (
            <div key={action} className="flex items-center gap-2">
              <span className={`w-6 h-6 flex items-center justify-center rounded border text-[10px] font-bold ${getActionColor(action)}`}>
                {getActionAbbreviation(action)}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400">{action}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className="sticky left-0 z-20 bg-slate-50 px-6 py-4 text-xs font-bold text-slate-500 uppercase border-b border-r border-slate-200 min-w-[200px]">
                Role / Module
              </th>
              {resources.map(res => (
                <th key={res} className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-200 text-center whitespace-nowrap min-w-[100px]">
                  {res.replace('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {USER_ROLES.map((role) => (
              <tr key={role} className="hover:bg-slate-50 transition-colors group">
                <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 px-6 py-4 text-xs font-bold text-slate-700 border-b border-r border-slate-200 whitespace-nowrap">
                  {role}
                </td>
                {resources.map(res => {
                  const allowedActions = ROLE_PERMISSIONS[role]?.[res] || [];
                  return (
                    <td key={res} className="px-2 py-4 border-b border-slate-100 text-center">
                      <div className="flex justify-center gap-1">
                        {actions.map(action => (
                          <div
                            key={action}
                            className={`w-5 h-5 flex items-center justify-center rounded border text-[9px] font-bold transition-opacity ${
                              allowedActions.includes(action) 
                                ? getActionColor(action)
                                : 'bg-slate-50 text-slate-200 border-transparent opacity-30'
                            }`}
                          >
                            {getActionAbbreviation(action)}
                          </div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PermissionMatrix;
