
export enum UserCadre {
  STAFF = 'STAFF',
  STUDENT = 'STUDENT',
  OUTSIDER = 'OTHERS',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'CHAPLAIN'
}

export enum PaymentType {
  TITHE = 'Tithe',
  THANKSGIVING = 'Special Thanksgiving',
  MASS_STIPEND = 'Mass Stipend'
}

export interface User {
  id: string;
  email: string;
  phoneNumber: string;
  fullName: string;
  cadre: UserCadre;
  password?: string;
  birthday?: string;
  societies?: string[];
  address?: string;
  profilePhoto?: string; // Base64 encoded string or URL
  // Cadre specific fields
  faculty?: string;
  department?: string;
  level?: string;
  unit?: string;
  programmeOfStudies?: string;
}

export interface MassIntention {
  id: string;
  userId: string;
  requestedDate: string;
  intention: string;
  stipendAmount: number;
  paymentReceiptUrl?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  isArchived?: boolean;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  type: PaymentType;
  date: string;
  receiptUrl?: string;
  purpose?: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  createdAt: string;
  isArchived?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isPublished: boolean;
  isArchived?: boolean; // New field for archiving
  date: string;
  eventTime?: string; // Added field for time
  createdAt: string;
  type: 'ANNOUNCEMENT' | 'EVENT';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'ANNOUNCEMENT' | 'PAYMENT' | 'BIRTHDAY' | 'EVENT' | 'SUGGESTION';
  timestamp: string;
  isRead: boolean;
  userPhoto?: string; // Photo associated with the notification (e.g., for Birthdays)
}

export interface Suggestion {
  id: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isArchived?: boolean;
}
