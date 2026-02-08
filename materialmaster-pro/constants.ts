
import { 
  HSNRecord, Category, MaterialType, Status, 
  VendorType, VendorStatus, CustomerStatus, 
  PriceList, UOMDefinition, UOMConversion,
  Department, UserRole, UserStatus, PermissionAction, PermissionResource, PRStatus, POStatus, GateEntryStatus, QCStatus, GRNStatus, ReceiptType, ProductionStatus, SOStatus, DispatchStatus
} from './types';

export const INITIAL_HSN_CODES: HSNRecord[] = [
  { code: '40040000', description: 'Waste, parings and scrap of rubber' },
  { code: '40121100', description: 'Retreaded tyres' },
  { code: '40030000', description: 'Reclaimed rubber' },
  { code: '73140000', description: 'Cloth, grill, netting and fencing, of iron or steel wire' },
  { code: '40010000', description: 'Natural rubber' }
];

export const INITIAL_UOMS: UOMDefinition[] = [
  { id: 'u1', name: 'Kilograms', symbol: 'KG', precision: 2 },
  { id: 'u2', name: 'Metric Ton', symbol: 'MT', precision: 3 },
  { id: 'u3', name: 'Pieces', symbol: 'PCS', precision: 0 },
  { id: 'u4', name: 'Rolls', symbol: 'Rolls', precision: 0 },
  { id: 'u5', name: 'Bags', symbol: 'Bags', precision: 0 }
];

export const INITIAL_UOM_CONVERSIONS: UOMConversion[] = [
  { id: 'conv1', fromUomId: 'u2', toUomId: 'u1', factor: 1000 },
  { id: 'conv2', fromUomId: 'u4', toUomId: 'u3', factor: 50 }
];

export const CATEGORIES = Object.values(Category);
export const MATERIAL_TYPES = Object.values(MaterialType);
export const STATUSES = Object.values(Status);

export const VENDOR_TYPES = Object.values(VendorType);
export const VENDOR_STATUSES = Object.values(VendorStatus);

export const CUSTOMER_STATUSES = Object.values(CustomerStatus);
export const PRICE_LISTS = Object.values(PriceList);

export const DEPARTMENTS = Object.values(Department);
export const USER_ROLES = Object.values(UserRole);
export const USER_STATUSES = Object.values(UserStatus);

export const PR_STATUSES = Object.values(PRStatus);
export const PO_STATUSES = Object.values(POStatus);
export const GE_STATUSES = Object.values(GateEntryStatus);
export const QC_STATUSES = Object.values(QCStatus);
export const GRN_STATUSES = Object.values(GRNStatus);
export const RECEIPT_TYPES = Object.values(ReceiptType);
export const PRODUCTION_STATUSES = Object.values(ProductionStatus);
export const SO_STATUSES = Object.values(SOStatus);
export const DISPATCH_STATUSES = Object.values(DispatchStatus);

export const REJECTION_REASONS = [
  'Dimensional Deviation',
  'Visual Defect/Damage',
  'Contamination Found',
  'Weight Mismatch',
  'Incorrect Specification',
  'Substandard Material',
  'Moisture Content High',
  'Expired Material'
];

export const DEFAULT_QC_PARAMS: Record<MaterialType, string[]> = {
  [MaterialType.SCRAP_TYRES]: ['Surface Cuts/Damages', 'Bead Condition', 'Contamination Check', 'Ply Rating Match'],
  [MaterialType.MESH_PRODUCTS]: ['Mesh Size Verification', 'Wire Diameter Check', 'Galvanization/Coating', 'Edge Finishing'],
  [MaterialType.RECYCLED_RUBBER]: ['Moisture Content', 'Ash Content', 'Tensile Strength', 'Elongation']
};

type RolePermissionMap = {
  [key in UserRole]: {
    [res in PermissionResource]?: PermissionAction[];
  }
};

export const ROLE_PERMISSIONS: RolePermissionMap = {
  [UserRole.ADMIN]: Object.values(PermissionResource).reduce((acc, res) => ({
    ...acc,
    [res]: Object.values(PermissionAction)
  }), {}),
  
  [UserRole.PURCHASE_MANAGER]: {
    [PermissionResource.REQUISITION]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.DELETE, PermissionAction.APPROVE],
    [PermissionResource.PO]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.DELETE, PermissionAction.APPROVE],
    [PermissionResource.VENDOR]: [PermissionAction.VIEW],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.MASTER_DATA]: [PermissionAction.VIEW],
    [PermissionResource.INSPECTION]: [PermissionAction.VIEW],
    [PermissionResource.GRN]: [PermissionAction.VIEW],
  },
  
  [UserRole.STORE_KEEPER]: {
    [PermissionResource.PO]: [PermissionAction.VIEW],
    [PermissionResource.GATE_ENTRY]: [PermissionAction.VIEW, PermissionAction.CREATE],
    [PermissionResource.INSPECTION]: [PermissionAction.VIEW],
    [PermissionResource.GRN]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT],
    [PermissionResource.INVENTORY]: [PermissionAction.VIEW, PermissionAction.CREATE],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.MASTER_DATA]: [PermissionAction.VIEW],
    [PermissionResource.REQUISITION]: [PermissionAction.VIEW, PermissionAction.CREATE],
    [PermissionResource.PRODUCTION_ORDER]: [PermissionAction.VIEW],
    [PermissionResource.DISPATCH]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT],
  },
  
  [UserRole.QUALITY_INSPECTOR]: {
    [PermissionResource.GATE_ENTRY]: [PermissionAction.VIEW],
    [PermissionResource.INSPECTION]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.APPROVE],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.GRN]: [PermissionAction.VIEW],
  },
  
  [UserRole.PRODUCTION_MANAGER]: {
    [PermissionResource.INVENTORY]: [PermissionAction.VIEW],
    [PermissionResource.PRODUCTION_ORDER]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.APPROVE],
    [PermissionResource.MASTER_DATA]: [PermissionAction.VIEW],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.REQUISITION]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT],
  },
  
  [UserRole.SALES_DISPATCH]: {
    [PermissionResource.SALES_ORDER]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.APPROVE],
    [PermissionResource.DISPATCH]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT, PermissionAction.APPROVE],
    [PermissionResource.INVENTORY]: [PermissionAction.VIEW],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.CUSTOMER]: [PermissionAction.VIEW],
    [PermissionResource.REQUISITION]: [PermissionAction.VIEW, PermissionAction.CREATE],
  },
  
  [UserRole.ACCOUNTS]: {
    [PermissionResource.PO]: [PermissionAction.VIEW],
    [PermissionResource.GRN]: [PermissionAction.VIEW],
    [PermissionResource.FINANCE]: [PermissionAction.VIEW, PermissionAction.CREATE, PermissionAction.EDIT],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.VENDOR]: [PermissionAction.VIEW],
    [PermissionResource.PRODUCTION_ORDER]: [PermissionAction.VIEW],
    [PermissionResource.SALES_ORDER]: [PermissionAction.VIEW],
    [PermissionResource.DISPATCH]: [PermissionAction.VIEW],
  },
  
  [UserRole.VIEWER]: {
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
    [PermissionResource.INVENTORY]: [PermissionAction.VIEW],
    [PermissionResource.MASTER_DATA]: [PermissionAction.VIEW],
  },

  [UserRole.SECURITY_GUARD]: {
    [PermissionResource.GATE_ENTRY]: [PermissionAction.VIEW, PermissionAction.CREATE],
    [PermissionResource.REPORT]: [PermissionAction.VIEW],
  }
};

export const DEFAULT_PO_TERMS = `
1. Quality: Goods must match samples provided.
2. Delivery: On or before the scheduled date.
3. Payment: As per the agreed credit period.
4. Inspection: Right to reject damaged/substandard goods.
`.trim();
