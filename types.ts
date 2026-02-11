export type Language = 'en' | 'uz' | 'ru' | 'tr' | 'ar' | 'fr' | 'es' | 'zh';

export type VerificationStatus = 'verified' | 'expired';

export interface VerifiedMetadata {
  source_name: string;
  official_source_url: string;
  last_verified_date: string; // YYYY-MM-DD
  verification_status: VerificationStatus;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Medical Student';
  yearOfStudy: number;
  interests: string[];
  savedItems: string[];
  notes: Record<string, string>; // itemID -> note content
  gpa: number;
  ielts: number;
  sat: boolean;
  toefl: boolean;
  otherCerts: boolean;
  fieldOfStudy: string;
  educationLevel: string;
  preferredCountries: string[];
  appliedItems: string[];
}

export interface Opportunity extends VerifiedMetadata {
  id: string;
  name: string;
  provider: string;
  country: string;
  degree: string;
  deadline: string;
  benefits: string;
  image: string;
  type: 'Scholarship' | 'Summer School' | 'Research' | 'Travel Grant';
  minGpa?: number;
  minIelts?: number;
  requiresSat?: boolean;
  requiresToefl?: boolean;
}

export interface Internship extends VerifiedMetadata {
  id: string;
  institution: string;
  country: string;
  specialty: string;
  duration: string;
  image: string;
  minGpa?: number;
}

export interface Job extends VerifiedMetadata {
  id: string;
  position: string;
  country: string;
  specialty: string;
  deadline: string;
  image: string;
}

export interface AttributeItem {
  id: string;
  name?: string;
  position?: string;
  institution?: string;
  country: string;
  image: string;
  official_source_url: string;
}

export interface Certificate extends VerifiedMetadata {
  id: string;
  name: string;
  provider: string;
  image: string;
}

export type ModuleType = 'Home' | 'Scholarships' | 'Internships' | 'Jobs' | 'Certificates' | 'Comparison' | 'Profile' | 'Chat';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  suggestions?: AttributeItem[];
  sources?: { uri: string; title: string }[];
}