import type { User, ClassSession, Assignment, Feedback } from './types';
import { addDays, addHours, subDays, setHours, setMinutes, format } from 'date-fns';

const now = new Date();
const today = setMinutes(setHours(now, 0), 0);

// Mock Users
export const mockTutor: User = {
  _id: 'tutor-001',
  username: 'Sarah Mitchell',
  email: 'sarah@musicacademy.com',
  category: 'Tutor',
  courses: ['Piano', 'Music Theory'],
  teachingMode: 'Online & In-Person',
  bio: 'Professional pianist with 12 years of teaching experience. Specializing in classical and jazz piano for all skill levels.',
  avatar: '',
  phone: '+1 (555) 234-5678',
};

export const mockStudent: User = {
  _id: 'student-001',
  username: 'Alex Rivera',
  email: 'alex@student.com',
  category: 'Student',
  instructorId: ['tutor-001'],
  courses: ['Piano'],
  classes: ['class-001', 'class-002', 'class-003', 'class-004', 'class-005'],
  avatar: '',
};

export const mockStudents: User[] = [
  mockStudent,
  { _id: 'student-002', username: 'Jamie Chen', email: 'jamie@student.com', category: 'Student', instructorId: ['tutor-001'], courses: ['Piano'] },
  { _id: 'student-003', username: 'Morgan Lee', email: 'morgan@student.com', category: 'Student', instructorId: ['tutor-001'], courses: ['Music Theory'] },
  { _id: 'student-004', username: 'Taylor Brooks', email: 'taylor@student.com', category: 'Student', instructorId: ['tutor-001'], courses: ['Piano'] },
];

// Helper to create class times
function classTime(dayOffset: number, hour: number, durationHours: number = 1): { start: string; end: string } {
  const start = setMinutes(setHours(addDays(today, dayOffset), hour), 0);
  const end = addHours(start, durationHours);
  return { start: start.toISOString(), end: end.toISOString() };
}

// Mock Classes - spread across this week and next
export const mockClasses: ClassSession[] = [
  {
    _id: 'class-001',
    title: 'Piano Fundamentals',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(0, 10); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/123456', location: '123 Music Lane, Studio 4B' },
    students: ['student-001', 'student-002'],
  },
  {
    _id: 'class-002',
    title: 'Jazz Improvisation',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(0, 14); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/234567', location: '123 Music Lane, Studio 2A' },
    students: ['student-001'],
  },
  {
    _id: 'class-003',
    title: 'Music Theory Basics',
    course: 'Music Theory',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(1, 9); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/345678' },
    students: ['student-003', 'student-001'],
  },
  {
    _id: 'class-004',
    title: 'Advanced Scales',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(1, 15); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/456789', location: '456 Harmony Ave, Room 3' },
    students: ['student-004'],
  },
  {
    _id: 'class-005',
    title: 'Sight Reading Practice',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(2, 11); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: {},
    students: ['student-001', 'student-002'],
  },
  {
    _id: 'class-006',
    title: 'Chord Progressions',
    course: 'Music Theory',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(3, 10); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/567890' },
    students: ['student-003'],
  },
  {
    _id: 'class-007',
    title: 'Classical Repertoire',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(4, 13); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { location: '123 Music Lane, Studio 4B' },
    students: ['student-001', 'student-004'],
  },
  {
    _id: 'class-008',
    title: 'Ear Training',
    course: 'Music Theory',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(5, 10); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: {},
    students: ['student-001', 'student-002', 'student-003'],
  },
  // Past classes
  {
    _id: 'class-009',
    title: 'Piano Basics Review',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(-1, 10); return { startTime: t.start, endTime: t.end }; })(),
    status: 'completed',
    recordingUrl: 'https://storage.example.com/recordings/class-009.mp4',
    evaluation: { recordings: ['https://storage.example.com/recordings/class-009.mp4'] },
    students: ['student-001', 'student-002'],
  },
  {
    _id: 'class-010',
    title: 'Rhythm & Timing',
    course: 'Music Theory',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(-2, 14); return { startTime: t.start, endTime: t.end }; })(),
    status: 'completed',
    recordingUrl: 'https://storage.example.com/recordings/class-010.mp4',
    evaluation: { recordings: ['https://storage.example.com/recordings/class-010.mp4'] },
    students: ['student-001', 'student-003'],
  },
  {
    _id: 'class-011',
    title: 'Finger Exercises',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(-3, 11); return { startTime: t.start, endTime: t.end }; })(),
    status: 'completed',
    evaluation: {},
    students: ['student-001'],
  },
  {
    _id: 'class-012',
    title: 'Composition Intro',
    course: 'Music Theory',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(-5, 9); return { startTime: t.start, endTime: t.end }; })(),
    status: 'completed',
    evaluation: {},
    students: ['student-002', 'student-003'],
  },
  {
    _id: 'class-013',
    title: 'Pedal Techniques',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(6, 14); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: { joinLink: 'https://zoom.us/j/678901', location: '123 Music Lane, Studio 4B' },
    students: ['student-001', 'student-004'],
  },
  {
    _id: 'class-014',
    title: 'Duet Practice',
    course: 'Piano',
    instructor: 'tutor-001',
    ...(() => { const t = classTime(7, 10); return { startTime: t.start, endTime: t.end }; })(),
    status: 'scheduled',
    evaluation: {},
    students: ['student-001', 'student-002'],
  },
];

// Mock Assignments
export const mockAssignments: Assignment[] = [
  {
    _id: 'assign-001',
    title: 'Practice Scales - C Major & G Major',
    classId: 'class-009',
    userId: ['student-001', 'student-002'],
    currentAssignmentStatus: 'PENDING',
    submissions: [],
    fileUrl: 'https://storage.example.com/assignments/scales-guide.pdf',
    dueDate: addDays(now, 2).toISOString(),
    description: 'Practice C Major and G Major scales, 3 octaves, hands together. Record yourself and submit.',
  },
  {
    _id: 'assign-002',
    title: 'Rhythm Exercise Sheet',
    classId: 'class-010',
    userId: ['student-001', 'student-003'],
    currentAssignmentStatus: 'SUBMITTED',
    submissions: [
      { studentId: 'student-001', fileUrl: 'https://storage.example.com/submissions/alex-rhythm.pdf', submittedAt: subDays(now, 1).toISOString(), fileName: 'alex-rhythm.pdf' },
    ],
    fileUrl: 'https://storage.example.com/assignments/rhythm-exercises.pdf',
    dueDate: subDays(now, 1).toISOString(),
    description: 'Complete all rhythm exercises on the sheet. Pay attention to dotted notes.',
  },
  {
    _id: 'assign-003',
    title: 'Memorize Für Elise (First Page)',
    classId: 'class-011',
    userId: ['student-001'],
    currentAssignmentStatus: 'APPROVED',
    submissions: [
      { studentId: 'student-001', fileUrl: 'https://storage.example.com/submissions/alex-fur-elise.mp4', submittedAt: subDays(now, 3).toISOString(), fileName: 'alex-fur-elise.mp4' },
    ],
    fileUrl: '',
    dueDate: subDays(now, 2).toISOString(),
    description: 'Memorize and perform the first page of Für Elise. Submit a video recording.',
  },
  {
    _id: 'assign-004',
    title: 'Chord Identification Quiz',
    classId: 'class-010',
    userId: ['student-001', 'student-002', 'student-003'],
    currentAssignmentStatus: 'PENDING',
    submissions: [],
    fileUrl: 'https://storage.example.com/assignments/chord-quiz.pdf',
    dueDate: addDays(now, 5).toISOString(),
    description: 'Identify all chords in the provided sheet. Write your answers clearly.',
  },
  {
    _id: 'assign-005',
    title: 'Compose 8-Bar Melody',
    classId: 'class-012',
    userId: ['student-002', 'student-003'],
    currentAssignmentStatus: 'PENDING',
    submissions: [],
    fileUrl: '',
    dueDate: addDays(now, 7).toISOString(),
    description: 'Compose an 8-bar melody in C Major. Use at least 3 different note values.',
  },
  {
    _id: 'assign-006',
    title: 'Sight Reading Exercise Set 3',
    classId: 'class-009',
    userId: ['student-001', 'student-002'],
    currentAssignmentStatus: 'PENDING',
    submissions: [],
    fileUrl: 'https://storage.example.com/assignments/sight-reading-3.pdf',
    dueDate: addDays(now, 3).toISOString(),
    description: 'Complete sight reading exercises 1-10. Time yourself and record your best attempt.',
  },
  {
    _id: 'assign-007',
    title: 'Hanon Exercises 1-5',
    classId: 'class-011',
    userId: ['student-001'],
    currentAssignmentStatus: 'SUBMITTED',
    submissions: [
      { studentId: 'student-001', fileUrl: 'https://storage.example.com/submissions/alex-hanon.mp4', submittedAt: subDays(now, 0).toISOString(), fileName: 'alex-hanon.mp4' },
    ],
    fileUrl: '',
    dueDate: addDays(now, 1).toISOString(),
    description: 'Practice Hanon exercises 1-5 at 80 BPM. Submit a video.',
  },
  {
    _id: 'assign-008',
    title: 'Music History Reading',
    classId: 'class-012',
    userId: ['student-002', 'student-003'],
    currentAssignmentStatus: 'APPROVED',
    submissions: [
      { studentId: 'student-002', fileUrl: 'https://storage.example.com/submissions/jamie-history.pdf', submittedAt: subDays(now, 4).toISOString(), fileName: 'jamie-history.pdf' },
      { studentId: 'student-003', fileUrl: 'https://storage.example.com/submissions/morgan-history.pdf', submittedAt: subDays(now, 3).toISOString(), fileName: 'morgan-history.pdf' },
    ],
    fileUrl: 'https://storage.example.com/assignments/music-history-ch1.pdf',
    dueDate: subDays(now, 3).toISOString(),
    description: 'Read Chapter 1 and write a 200-word summary.',
  },
];

// Mock Feedback
export const mockFeedback: Feedback[] = [
  {
    _id: 'fb-001',
    userId: 'student-001',
    classId: 'class-009',
    attendance: true,
    feedbackRating: 4,
    feedbackText: 'Great progress on scales today. Keep practicing the transitions between octaves.',
    createdAt: subDays(now, 1).toISOString(),
  },
  {
    _id: 'fb-002',
    userId: 'student-001',
    classId: 'class-010',
    attendance: true,
    feedbackRating: 5,
    feedbackText: 'Excellent rhythm work! Your timing has improved significantly.',
    createdAt: subDays(now, 2).toISOString(),
  },
  {
    _id: 'fb-003',
    userId: 'student-001',
    classId: 'class-011',
    attendance: true,
    feedbackRating: 3,
    feedbackText: 'Good effort on finger exercises. Focus more on keeping your wrists relaxed.',
    createdAt: subDays(now, 3).toISOString(),
  },
];

// Helper to get student name by ID
export function getStudentName(id: string): string {
  const student = mockStudents.find(s => s._id === id);
  return student?.username || 'Unknown Student';
}

// Helper to get class by ID
export function getClassById(id: string): ClassSession | undefined {
  return mockClasses.find(c => c._id === id);
}
