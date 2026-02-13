import React, { useState, useMemo, useCallback } from 'react';
import { format, parseISO, isPast } from 'date-fns';
import {
  FileText, Upload, CheckCircle2, Clock, AlertTriangle, ExternalLink, Loader2
} from 'lucide-react';
import type { Assignment, UserRole, ClassSession, User } from '@/lib/types';
import { assignmentApi, classApi, userApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { AssignmentsSkeleton, ErrorState } from '@/components/common/Skeletons';
import { toast } from '@/hooks/use-toast';

interface AssignmentsViewProps {
  role: UserRole;
  currentUserId: string;
}

type FilterType = 'all' | 'PENDING' | 'SUBMITTED' | 'APPROVED';

const AssignmentsView: React.FC<AssignmentsViewProps> = ({ role, currentUserId }) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Fetch assignments
  const fetchAssignments = useCallback(async () => {
    if (role === 'Student') {
      return assignmentApi.getByStudent(currentUserId);
    }
    return assignmentApi.getByInstructor(currentUserId);
  }, [role, currentUserId]);

  const { data: assignments, isLoading, error, refetch, setData } = useApi(fetchAssignments, [role, currentUserId]);

  // Fetch class titles for display (lightweight cache)
  const [classMap, setClassMap] = useState<Record<string, ClassSession>>({});
  const [studentMap, setStudentMap] = useState<Record<string, User>>({});

  // Resolve class title
  const getClassTitle = (classId: string | ClassSession): string => {
    if (typeof classId !== 'string') return classId.title;
    return classMap[classId]?.title || '';
  };

  // Resolve student name
  const getStudentName = (studentId: string): string => {
    return studentMap[studentId]?.username || studentId.slice(-6);
  };

  const filteredAssignments = useMemo(() => {
    if (!assignments) return [];
    let list = [...assignments];
    if (filter !== 'all') {
      list = list.filter(a => a.currentAssignmentStatus === filter);
    }
    return list.sort((a, b) => {
      if (a.currentAssignmentStatus === 'PENDING' && b.currentAssignmentStatus !== 'PENDING') return -1;
      if (a.currentAssignmentStatus !== 'PENDING' && b.currentAssignmentStatus === 'PENDING') return 1;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [assignments, filter]);

  const counts = useMemo(() => {
    if (!assignments) return { all: 0, PENDING: 0, SUBMITTED: 0, APPROVED: 0 };
    return {
      all: assignments.length,
      PENDING: assignments.filter(a => a.currentAssignmentStatus === 'PENDING').length,
      SUBMITTED: assignments.filter(a => a.currentAssignmentStatus === 'SUBMITTED').length,
      APPROVED: assignments.filter(a => a.currentAssignmentStatus === 'APPROVED').length,
    };
  }, [assignments]);

  const handleSubmit = async (id: string) => {
    setActionLoading(id);
    try {
      const updated = await assignmentApi.submit(id, {
        studentId: currentUserId,
        fileUrl: 'https://storage.example.com/demo-submission.pdf',
      });
      setData(prev => prev ? prev.map(a => a._id === id ? updated : a) : prev);
      toast({ title: 'Submitted', description: 'Your assignment has been submitted successfully.' });
    } catch {
      // Toast already shown by API layer
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      const updated = await assignmentApi.updateStatus(id, 'APPROVED');
      setData(prev => prev ? prev.map(a => a._id === id ? updated : a) : prev);
      toast({ title: 'Approved', description: 'Assignment has been approved.' });
    } catch {
      // Toast already shown by API layer
    } finally {
      setActionLoading(null);
    }
  };

  const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    PENDING: { color: 'bg-amber-100 text-amber-700', icon: <Clock className="w-3 h-3" /> },
    SUBMITTED: { color: 'bg-blue-100 text-blue-700', icon: <Upload className="w-3 h-3" /> },
    APPROVED: { color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 className="w-3 h-3" /> },
  };

  const filters: { id: FilterType; label: string }[] = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'PENDING', label: `Pending (${counts.PENDING})` },
    { id: 'SUBMITTED', label: `Submitted (${counts.SUBMITTED})` },
    { id: 'APPROVED', label: `Approved (${counts.APPROVED})` },
  ];

  if (isLoading) return <AssignmentsSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Assignments</h2>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {filters.map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all ${filter === f.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {filteredAssignments.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500">No assignments found</p>
            <p className="text-xs text-gray-400 mt-1">
              {filter !== 'all' ? 'Try a different filter' : 'Assignments will appear here'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 mt-3">
            {filteredAssignments.map(a => {
              const cfg = statusConfig[a.currentAssignmentStatus];
              const classTitle = getClassTitle(a.classId);
              const isOverdue = a.dueDate && isPast(parseISO(a.dueDate)) && a.currentAssignmentStatus === 'PENDING';
              const studentSubmitted = a.submissions.some(s => s.studentId === currentUserId);
              const isActionLoading = actionLoading === a._id;

              return (
                <div key={a._id} className={`p-3.5 rounded-xl border transition-all ${isOverdue ? 'border-red-200 bg-red-50/50' : 'border-gray-100 bg-white'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${a.currentAssignmentStatus === 'APPROVED' ? 'bg-emerald-100' : a.currentAssignmentStatus === 'SUBMITTED' ? 'bg-blue-100' : 'bg-amber-100'}`}>
                      {cfg.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-gray-900 truncate flex-1">{a.title}</h3>
                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${cfg.color}`}>
                          {a.currentAssignmentStatus}
                        </span>
                      </div>
                      {classTitle && <p className="text-[10px] text-gray-500 mt-0.5">{classTitle}</p>}
                      {a.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{a.description}</p>}

                      <div className="flex items-center gap-3 mt-2">
                        {a.dueDate && (
                          <span className={`flex items-center gap-1 text-[10px] font-medium ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                            {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {isOverdue ? 'Overdue' : `Due ${format(parseISO(a.dueDate), 'MMM d')}`}
                          </span>
                        )}
                        {a.fileUrl && (
                          <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] text-indigo-600 font-medium">
                            <FileText className="w-3 h-3" />Materials
                          </a>
                        )}
                      </div>

                      {role === 'Student' && a.currentAssignmentStatus === 'PENDING' && !studentSubmitted && (
                        <button onClick={() => handleSubmit(a._id)} disabled={isActionLoading}
                          className="mt-2 w-full py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors flex items-center justify-center gap-1.5">
                          {isActionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          {isActionLoading ? 'Submitting...' : 'Submit'}
                        </button>
                      )}

                      {role === 'Tutor' && a.submissions.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {a.submissions.map((sub, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                              <span className="text-xs text-gray-700 flex-1 truncate">{getStudentName(sub.studentId)}</span>
                              <span className="text-[10px] text-gray-400">{format(parseISO(sub.submittedAt), 'MMM d')}</span>
                            </div>
                          ))}
                          {a.currentAssignmentStatus === 'SUBMITTED' && (
                            <button onClick={() => handleApprove(a._id)} disabled={isActionLoading}
                              className="w-full py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 disabled:bg-emerald-400 transition-colors mt-1 flex items-center justify-center gap-1.5">
                              {isActionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                              {isActionLoading ? 'Approving...' : 'Approve'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentsView;
