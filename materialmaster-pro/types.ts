
export enum Category {
  RAW_MATERIAL = 'Raw Material',
  FINISHED_GOODS = 'Finished Goods',
  CONSUMABLES = 'Consumables'
}

export enum MaterialType {
  SCRAP_TYRES = 'Scrap Tyres',
  RECYCLED_RUBBER = 'Recycled Rubber',
  MESH_PRODUCTS = 'Mesh Products'
}

export enum Status {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive'
}

export enum StorageLocation {
  RM_STORES = 'RM Stores',
  FG_WAREHOUSE = 'FG Warehouse',
  CONSUMABLE_STORE = 'Consumable Store'
}

export interface HSNRecord {
  code: string;
  description: string;
}

export interface UOMDefinition {
  id: string;
  name: string;
  symbol: string;
  precision: number;
}

export interface UOMConversion {
  id: string;
  fromUomId: string;
  toUomId: string;
  factor: number;
}

export interface Material {
  id: string;
  code: string;
  name: string;
  hsnCode: string;
  category: Category;
  uomId: string;
  reorderLevel: number;
  maxStock: number;
  minStock: number;
  type: MaterialType;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface AIRecommendation {
  hsnCode: string;
  category: Category;
  type: MaterialType;
  justification: string;
}

export enum VendorType {
  TYRE_SUPPLIER = 'Tyre Supplier',
  SERVICE_PROVIDER = 'Service Provider',
  MESH_SUPPLIER = 'Mesh Supplier',
  CONSUMABLE_VENDOR = 'Consumable Vendor'
}

export enum VendorStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  BLOCKED = 'Blocked'
}

export interface Address {
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ContactPerson {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
}

export interface BankDetails {
  accountNo: string;
  ifsc: string;
  bankName: string;
  branch: string;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  type: VendorType;
  status: VendorStatus;
  billingAddress: Address;
  shippingAddress: Address;
  gstNumber: string;
  panNumber: string;
  paymentTerms: number;
  creditLimit: number;
  contacts: ContactPerson[];
  bankDetails: BankDetails;
  rating: number;
  mappedMaterialIds: string[];
  createdAt: string;
  updatedAt: string;
}

export enum CustomerStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive'
}

export enum PriceList {
  STANDARD = 'Standard Price List',
  PREMIUM = 'Premium Price List',
  DISTRIBUTOR = 'Distributor Price List'
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  status: CustomerStatus;
  billingAddress: Address;
  shippingAddress: Address;
  contactPerson: string;
  phone: string;
  email: string;
  gstNumber: string;
  panNumber: string;
  creditDays: number;
  creditLimit: number;
  priceList: PriceList;
  createdAt: string;
  updatedAt: string;
}

// User Management Types
export enum Department {
  PURCHASE = 'Purchase',
  STORE = 'Store',
  PRODUCTION = 'Production',
  QUALITY = 'Quality',
  SALES = 'Sales',
  ADMIN = 'Admin',
  ACCOUNTS = 'Accounts',
  SECURITY = 'Security'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  PURCHASE_MANAGER = 'PURCHASE MANAGER',
  STORE_KEEPER = 'STORE KEEPER',
  QUALITY_INSPECTOR = 'QUALITY INSPECTOR',
  PRODUCTION_MANAGER = 'PRODUCTION MANAGER',
  SALES_DISPATCH = 'SALES/DISPATCH',
  ACCOUNTS = 'ACCOUNTS',
  VIEWER = 'VIEWER',
  SECURITY_GUARD = 'SECURITY GUARD'
}

export enum UserStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive'
}

export enum PermissionAction {
  CREATE = 'CREATE',
  EDIT = 'EDIT',
  DELETE = 'DELETE',
  VIEW = 'VIEW',
  APPROVE = 'APPROVE'
}

export enum PermissionResource {
  REQUISITION = 'REQUISITION',
  PO = 'PO',
  VENDOR = 'VENDOR',
  CUSTOMER = 'CUSTOMER',
  GATE_ENTRY = 'GATE_ENTRY',
  INSPECTION = 'INSPECTION',
  GRN = 'GRN',
  INVENTORY = 'INVENTORY',
  PRODUCTION_ORDER = 'PRODUCTION_ORDER',
  SALES_ORDER = 'SALES_ORDER',
  DISPATCH = 'DISPATCH',
  USER = 'USER',
  MASTER_DATA = 'MASTER_DATA',
  REPORT = 'REPORT',
  FINANCE = 'FINANCE'
}

export interface User {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  department: Department;
  role: UserRole;
  reportingToId?: string;
  status: UserStatus;
  password?: string;
  createdAt: string;
  updatedAt: string;
}

// Purchase Requisition Types
export enum PRStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  PO_CREATED = 'PO Created'
}

export interface PRLineItem {
  id: string;
  materialId: string;
  quantity: number;
  estimatedPrice: number;
  remarks?: string;
}

export interface PurchaseRequisition {
  id: string;
  prNumber: string;
  prDate: string;
  department: Department;
  requiredDate: string;
  requesterId: string;
  status: PRStatus;
  lineItems: PRLineItem[];
  totalEstimatedValue: number;
  approverId?: string;
  approvalDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Purchase Order Types
export enum POStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  APPROVED = 'Approved',
  OPEN = 'Open',
  PARTIALLY_RECEIVED = 'Partially Received',
  PENDING = 'Pending', // Complete material not received, awaiting remaining
  FULLY_RECEIVED = 'Fully Received',
  CLOSED = 'Closed',
  CANCELLED = 'Cancelled'
}

export interface POLineItem {
  id: string;
  materialId: string;
  materialCode: string; // Manual Entry
  materialName: string; // Auto-fetch
  hsnCode: string; // Auto-fetch
  quantity: number;
  receivedQuantity: number; // For tracking receipt
  uom: string;
  rate: number;
  taxPercent: number;
  amount: number; // Qty * Rate
  deliverySchedule: string;
}

export interface POAmendment {
  revision: number;
  date: string;
  reason: string;
  userId: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  poDate: string;
  vendorId: string;
  vendorName: string;
  vendorAddress: Address;
  prReference?: string;
  deliveryDate: string;
  paymentTerms: string;
  lineItems: POLineItem[];
  grossAmount: number;
  taxAmount: number;
  totalValue: number;
  terms: string;
  instructions: string;
  status: POStatus;
  revision: number;
  amendmentHistory: POAmendment[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Gate Entry Types
export enum GateEntryStatus {
  PENDING_QC = 'Pending QC',
  QC_DONE = 'QC Done',
  REJECTED = 'Rejected'
}

export interface GateEntry {
  id: string;
  gateEntryNumber: string;
  entryDate: string;
  entryTime: string;
  poId: string;
  poNumber: string;
  vendorName: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  materialDescription: string;
  packagesCount: number;
  challanNumber: string;
  challanDate: string;
  grossWeight: number;
  tareWeight: number;
  netWeight: number;
  remarks: string;
  status: GateEntryStatus;
  registeredBy: string;
  createdAt: string;
  updatedAt: string;
}

// QC Inspection Types
export enum QCStatus {
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  HOLD = 'Hold',
  PARTIAL_APPROVAL = 'Partial Approval'
}

export interface QCParameter {
  id: string;
  name: string;
  expectedValue: string;
  actualValue: string;
  isPassed: boolean;
}

export interface QCInspection {
  id: string;
  qcNumber: string;
  gateEntryId: string;
  gateEntryNumber: string;
  poNumber: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  inspectionDate: string;
  inspectorId: string;
  inspectorName: string;
  quantityReceived: number;
  quantityInspected: number;
  quantityAccepted: number;
  quantityRejected: number;
  rejectionReason?: string;
  parameters: QCParameter[];
  status: QCStatus;
  remarks: string;
  attachments: string[]; // Placeholder for file paths/base64
  createdAt: string;
  updatedAt: string;
}

// GRN Types
export enum GRNStatus {
  SAVED = 'Saved',
  POSTED = 'Posted to Inventory'
}

export enum ReceiptType {
  FULL_RECEIPT = 'FULL RECEIPT',
  PARTIAL_RECEIPT = 'PARTIAL RECEIPT',
  SHORT_RECEIPT = 'SHORT RECEIPT'
}

export interface GRN {
  id: string;
  grnNumber: string;
  grnDate: string;
  poId: string;
  poNumber: string;
  gateEntryId: string;
  gateEntryNumber: string;
  qcId: string;
  qcNumber: string;
  vendorId: string;
  vendorName: string;
  invoiceNumber: string;
  invoiceDate: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  uom: string;
  rate: number;
  amount: number;
  batchNumber: string;
  receiptType: ReceiptType;
  storageLocation: string;
  binLocation: string;
  receivedBy: string;
  status: GRNStatus;
  createdAt: string;
  updatedAt: string;
}

// Inventory Types
export enum ValuationMethod {
  FIFO = 'FIFO',
  WEIGHTED_AVERAGE = 'Weighted Average'
}

export interface InventoryItem {
  materialId: string;
  materialCode: string;
  materialName: string;
  category: Category;
  uom: string;
  openingStock: number;
  inwardQty: number;
  issuedQty: number;
  closingStock: number;
  averageRate: number;
  totalValue: number;
  lastReceiptDate: string;
  lastIssueDate: string;
  storageLocation: string;
}

export interface MaterialIssue {
  id: string;
  issueNumber: string;
  issueDate: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  quantity: number;
  availableStock: number;
  balanceStock: number;
  uom: string;
  productionOrderNumber: string;
  issuedTo: string; // Department/Cost Center
  purpose: string;
  issuedBy: string;
  approvedBy: string;
  createdAt: string;
}

export enum TransactionType {
  INWARD = 'Inward',
  ISSUE = 'Issue',
  ADJUSTMENT = 'Adjustment',
  DISPATCH = 'Dispatch'
}

export interface InventoryTransaction {
  id: string;
  materialId: string;
  materialCode: string;
  date: string;
  type: TransactionType;
  referenceId: string; // GRN ID or Issue ID or Batch#
  referenceNumber: string;
  batchNumber?: string;
  quantity: number;
  rate: number;
  balanceAfter: number;
}

// Production Order Types
export enum ProductionStatus {
  IN_PROGRESS = 'In-Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface ProductionOrder {
  id: string;
  productionOrderNumber: string;
  productionDate: string;
  inputMaterialId: string;
  inputMaterialCode: string;
  inputMaterialName: string;
  inputQty: number;
  inputUom: string;
  outputMaterialId: string;
  outputMaterialCode: string;
  outputMaterialName: string;
  outputQtyProduced: number;
  outputUom: string;
  batchNumber: string;
  wastageQty: number;
  yieldPercent: number;
  status: ProductionStatus;
  createdAt: string;
  updatedAt: string;
}

// Sales & Dispatch Types
export enum SOStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  PARTIALLY_DISPATCHED = 'Partially Dispatched',
  FULLY_DISPATCHED = 'Fully Dispatched',
  CANCELLED = 'Cancelled'
}

export interface SOLineItem {
  id: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  quantity: number;
  dispatchedQuantity: number;
  uom: string;
  rate: number;
  amount: number;
}

export interface SalesOrder {
  id: string;
  soNumber: string;
  soDate: string;
  customerId: string;
  customerName: string;
  deliveryAddress: Address;
  deliveryDate: string;
  status: SOStatus;
  lineItems: SOLineItem[];
  totalValue: number;
  createdAt: string;
  updatedAt: string;
}

export enum DispatchStatus {
  SAVED = 'Saved',
  POSTED = 'Posted'
}

export interface DispatchNote {
  id: string;
  dispatchNumber: string;
  dispatchDate: string;
  soId: string;
  soNumber: string;
  customerId: string;
  customerName: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  dispatchQuantity: number;
  uom: string;
  vehicleNumber: string;
  ewayBillNumber?: string;
  invoiceNumber: string;
  invoiceDate: string;
  status: DispatchStatus;
  createdAt: string;
  updatedAt: string;
}
