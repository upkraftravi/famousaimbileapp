import React, { useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { BookOpen, CheckCircle2, Clock, TrendingUp, Award, Target } from 'lucide-react';
import { dashboardApi, classApi, assignmentApi, feedbackApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { DashboardSkeleton, ErrorState } from '@/components/common/Skeletons';
import { format, parseISO, startOfWeek, addDays, isSameWeek } from 'date-fns';
import type { ClassSession, Assignment, Feedback, DashboardStats } from '@/lib/types';

interface StudentDashboardProps {
  currentUserId: string;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ currentUserId }) => {
  // Try the dedicated dashboard endpoint first; fall back to computing from individual endpoints
  const fetchDashboard = useCallback(async () => {
    try {
      return await dashboardApi.getStudentStats(currentUserId);
    } catch {
      // Fallback: fetch classes, assignments, feedback individually and compute
      const [classes, assignments, feedback] = await Promise.all([
        classApi.getByStudent(currentUserId).catch(() => [] as ClassSession[]),
        assignmentApi.getByStudent(currentUserId).catch(() => [] as Assignment[]),
        feedbackApi.getByStudent(currentUserId).catch(() => [] as Feedback[]),
      ]);

      const completedClasses = classes.filter(c => c.status === 'completed');
      const upcomingClasses = classes.filter(c => c.status === 'scheduled');
      const approved = assignments.filter(a => a.currentAssignmentStatus === 'APPROVED');
      const submitted = assignments.filter(a => a.currentAssignmentStatus === 'SUBMITTED');
      const pending = assignments.filter(a => a.currentAssignmentStatus === 'PENDING');
      const completionRate = assignments.length > 0
        ? Math.round(((approved.length + submitted.length) / assignments.length) * 100)
        : 0;

      // Build weekly data
      const now = new Date();
      const weeklyData: { week: string; classes: number; assignments: number }[] = [];
      for (let i = 3; i >= 0; i--) {
        const ws = startOfWeek(addDays(now, -i * 7), { weekStartsOn: 1 });
        weeklyData.push({
          week: format(ws, 'MMM d'),
          classes: completedClasses.filter(c => isSameWeek(parseISO(c.startTime), ws, { weekStartsOn: 1 })).length,
          assignments: assignments.filter(a =>
            (a.currentAssignmentStatus === 'APPROVED' || a.currentAssignmentStatus === 'SUBMITTED') &&
            a.createdAt && isSameWeek(parseISO(a.createdAt), ws, { weekStartsOn: 1 })
          ).length,
        });
      }

      return {
        totalClasses: classes.length,
        completedClasses: completedClasses.length,
        upcomingClasses: upcomingClasses.length,
        totalAssignments: assignments.length,
        approvedAssignments: approved.length,
        submittedAssignments: submitted.length,
        pendingAssignments: pending.length,
        completionRate,
        weeklyData,
        recentFeedback: feedback.slice(0, 3),
      } as DashboardStats;
    }
  }, [currentUserId]);

  const { data: stats, isLoading, error, refetch } = useApi(fetchDashboard, [currentUserId]);

  if (isLoading || !stats) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const statCards = [
    { label: 'Classes Attended', value: stats.completedClasses, total: stats.totalClasses, icon: <BookOpen className="w-5 h-5" />, color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Tasks Completed', value: stats.approvedAssignments + stats.submittedAssignments, total: stats.totalAssignments, icon: <CheckCircle2 className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Pending Tasks', value: stats.pendingAssignments, total: null, icon: <Clock className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600' },
    { label: 'Upcoming Classes', value: stats.upcomingClasses, total: null, icon: <Target className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-4 pt-4">
        <h2 className="text-lg font-bold text-gray-900 mb-1">My Progress</h2>
        <p className="text-xs text-gray-500 mb-4">Track your learning journey</p>

        {/* Completion Ring */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 mb-4 text-white">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
                <circle cx="40" cy="40" r="34" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${(stats.completionRate / 100) * 213.6} 213.6`} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold">{stats.completionRate}%</span>
              </div>
            </div>
            <div>
              <h3 className="text-base font-semibold">Task Completion</h3>
              <p className="text-xs text-indigo-200 mt-0.5">
                {stats.approvedAssignments + stats.submittedAssignments} of {stats.totalAssignments} tasks done
              </p>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Keep it up!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {statCards.map((card, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl p-3.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${card.color}`}>
                {card.icon}
              </div>
              <p className="text-xl font-bold text-gray-900">
                {card.value}
                {card.total !== null && <span className="text-sm font-normal text-gray-400">/{card.total}</span>}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Weekly Chart */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 mb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Weekly Activity</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData} barGap={4}>
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={20} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }} cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
                <Bar dataKey="classes" fill="#6366F1" radius={[4, 4, 0, 0]} name="Classes" />
                <Bar dataKey="assignments" fill="#10B981" radius={[4, 4, 0, 0]} name="Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className="w-2 h-2 rounded-sm bg-indigo-500" /> Classes
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className="w-2 h-2 rounded-sm bg-emerald-500" /> Tasks
            </span>
          </div>
        </div>

        {/* Recent Feedback */}
        {stats.recentFeedback && stats.recentFeedback.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Recent Feedback
            </h3>
            <div className="space-y-2">
              {stats.recentFeedback.map(fb => (
                <div key={fb._id} className="p-3 bg-amber-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className={`w-3 h-3 rounded-full ${i < (fb.feedbackRating || 0) ? 'bg-amber-400' : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    {fb.createdAt && (
                      <span className="text-[10px] text-gray-400 ml-auto">{format(parseISO(fb.createdAt), 'MMM d')}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-700">{fb.feedbackText}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
