import React, { useState, useCallback } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import LoginScreen from '@/components/auth/LoginScreen';
import Header from '@/components/common/Header';
import BottomNav from '@/components/common/BottomNav';
import CalendarView from '@/components/common/CalendarView';
import ClassDetail from '@/components/common/ClassDetail';
import AssignmentsView from '@/components/common/AssignmentsView';
import ProfileView from '@/components/common/ProfileView';
import StudentDashboard from '@/components/student/StudentDashboard';
import { CalendarSkeleton } from '@/components/common/Skeletons';
import { ErrorState } from '@/components/common/Skeletons';
import { classApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import type { ViewType, ClassSession } from '@/lib/types';

const AppLayout: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading, user, role, logout, updateUser } = useAuth();
  const [activeView, setActiveView] = useState<ViewType>('calendar');
  const [selectedClass, setSelectedClass] = useState<ClassSession | null>(null);

  // Fetch classes from API
  const fetchClasses = useCallback(async (): Promise<ClassSession[]> => {
    if (!user || !role) return [];
    if (role === 'Tutor') {
      return classApi.getByInstructor(user._id);
    }
    return classApi.getByStudent(user._id);
  }, [user, role]);

  const {
    data: classes,
    isLoading: classesLoading,
    error: classesError,
    refetch: refetchClasses,
  } = useApi(fetchClasses, [user?._id, role], { enabled: !!user && !!role });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center animate-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
          </div>
          <p className="text-sm text-gray-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || !role) {
    return <LoginScreen />;
  }

  // Class detail view
  if (selectedClass) {
    return (
      <div className="min-h-screen bg-gray-50 max-w-lg mx-auto">
        <ClassDetail
          classSession={selectedClass}
          role={role}
          currentUserId={user._id}
          onBack={() => setSelectedClass(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 max-w-lg mx-auto relative">
      <Header user={user} role={role} />

      <main className="h-[calc(100vh-60px-64px)]">
        {activeView === 'calendar' && (
          classesLoading ? (
            <CalendarSkeleton />
          ) : classesError ? (
            <ErrorState message={classesError} onRetry={refetchClasses} />
          ) : (
            <CalendarView
              classes={classes || []}
              onClassClick={cls => setSelectedClass(cls)}
            />
          )
        )}
        {activeView === 'assignments' && (
          <AssignmentsView role={role} currentUserId={user._id} />
        )}
        {activeView === 'dashboard' && role === 'Student' && (
          <StudentDashboard currentUserId={user._id} />
        )}
        {activeView === 'profile' && (
          <ProfileView user={user} role={role} onUpdateUser={updateUser} onLogout={logout} />
        )}
      </main>

      <BottomNav activeView={activeView} onNavigate={setActiveView} role={role} />
    </div>
  );
};

export default AppLayout;
