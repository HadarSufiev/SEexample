export enum UserRole {
  BRIDE = 'bride',
  INSTRUCTOR = 'instructor'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  instructorId?: string; // If bride has selected an instructor
}

export interface InstructorProfile {
  userId: string;
  displayName: string;
  bio: string;
  location: string;
  experienceYears: number;
  learningPaths: string[]; // e.g., "Ashkenazi", "Sefardi", "Religious"
  imageUrl: string;
  certificateUrl: string;
  phoneNumber: string;
}

export interface Meeting {
  id: string;
  brideId: string;
  instructorId: string;
  date: string;
  time: string;
  topic: string;
  status: 'pending' | 'confirmed' | 'completed';
}

export interface Message {
  id: string;
  brideId: string;
  instructorId: string;
  senderId: string; // can be brideId or instructorId
  content: string;
  timestamp: number;
}

// Mock data helper types
export interface AppState {
  users: User[];
  profiles: InstructorProfile[];
  currentUser: User | null;
}