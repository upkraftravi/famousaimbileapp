// Types matching existing MongoDB/Mongoose models

export interface User {
  _id: string;
  username: string;
  email: string;
  category: 'Student' | 'Tutor' | 'Admin';
  instructorId?: string[];
  courses?: string[];
  classes?: string[];
  assignment?: string[];
  academyId?: string;
  teachingMode?: string;
  bio?: string;
  avatar?: string;
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClassEvaluation {
  joinLink?: string;
  location?: string;
  audioFeedbackUrl?: string;
  recordings?: string[];
  notes?: string;
}

export interface ClassSession {
  _id: string;
  title: string;
  course?: string;
  instructor: string | User;
  startTime: string;
  endTime: string;
  recurrenceType?: string;
  recordingUrl?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  evaluation?: ClassEvaluation;
  students?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Submission {
  studentId: string;
  fileUrl: string;
  submittedAt: string;
  fileName?: string;
}

export interface Assignment {
  _id: string;
  title: string;
  classId: string | ClassSession;
  userId: string[];
  currentAssignmentStatus: 'PENDING' | 'SUBMITTED' | 'APPROVED';
  submissions: Submission[];
  fileUrl?: string;
  dueDate?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Feedback {
  _id: string;
  userId: string;
  classId: string;
  attendance?: boolean;
  feedbackRating?: number;
  feedbackText?: string;
  audioUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalClasses: number;
  completedClasses: number;
  upcomingClasses: number;
  totalAssignments: number;
  approvedAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  completionRate: number;
  weeklyData: { week: string; classes: number; assignments: number }[];
  recentFeedback: Feedback[];
}

export type UserRole = 'Student' | 'Tutor';

export type ViewType = 'calendar' | 'assignments' | 'dashboard' | 'profile';

export type CalendarViewMode = 'day' | 'week';
