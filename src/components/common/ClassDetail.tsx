import React, { useState, useCallback } from 'react';
import { format, parseISO } from 'date-fns';
import {
  ArrowLeft, Video, MapPin, Clock, Users, FileText, Play, Upload, Send,
  CheckCircle2, AlertCircle, ExternalLink, Mic, X, Loader2
} from 'lucide-react';
import type { ClassSession, Assignment, User, UserRole, Feedback } from '@/lib/types';
import { assignmentApi, feedbackApi, userApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { ClassDetailSkeleton, ErrorState } from '@/components/common/Skeletons';
import { toast } from '@/hooks/use-toast';

interface ClassDetailProps {
  classSession: ClassSession;
  role: UserRole;
  currentUserId: string;
  onBack: () => void;
}

const ClassDetail: React.FC<ClassDetailProps> = ({ classSession, role, currentUserId, onBack }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'assignments' | 'recordings' | 'feedback'>('details');
  const [feedbackText, setFeedbackText] = useState('');
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDesc, setNewAssignmentDesc] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const cls = classSession;
  const startTime = format(parseISO(cls.startTime), 'h:mm a');
  const endTime = format(parseISO(cls.endTime), 'h:mm a');
  const dateStr = format(parseISO(cls.startTime), 'EEEE, MMMM d, yyyy');
  const isCompleted = cls.status === 'completed';
  const recordings = cls.evaluation?.recordings || (cls.recordingUrl ? [cls.recordingUrl] : []);

  // Fetch assignments for this class
  const fetchAssignments = useCallback(() => assignmentApi.getByClass(cls._id), [cls._id]);
  const { data: assignments, isLoading: assignmentsLoading, refetch: refetchAssignments, setData: setAssignments } = useApi(fetchAssignments, [cls._id]);

  // Fetch feedback for this class
  const fetchFeedback = useCallback(() => feedbackApi.getByClass(cls._id), [cls._id]);
  const { data: feedbackList, isLoading: feedbackLoading, setData: setFeedbackList } = useApi(fetchFeedback, [cls._id]);

  // Fetch student details for this class
  const fetchStudents = useCallback(async () => {
    if (!cls.students || cls.students.length === 0) return [];
    const promises = cls.students.map(id => userApi.getById(id).catch(() => ({ _id: id, username: 'Unknown', email: '', category: 'Student' as const } as User)));
    return Promise.all(promises);
  }, [cls.students]);
  const { data: students } = useApi(fetchStudents, [cls._id]);

  const getStudentName = (id: string) => students?.find(s => s._id === id)?.username || id.slice(-6);

  const handleJoinClass = () => {
    const link = cls.evaluation?.joinLink;
    if (link) window.open(link, '_blank');
  };

  const handleOpenMaps = () => {
    const loc = cls.evaluation?.location;
    if (loc) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`, '_blank');
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) return;
    setActionLoading(true);
    try {
      const newFb = await feedbackApi.create({
        userId: role === 'Tutor' ? (cls.students?.[0] || currentUserId) : currentUserId,
        classId: cls._id,
        attendance: true,
        feedbackText: feedbackText.trim(),
      });
      setFeedbackList(prev => prev ? [...prev, newFb] : [newFb]);
      setFeedbackText('');
      toast({ title: 'Feedback Sent', description: 'Your feedback has been submitted.' });
    } catch {
      // Toast already shown by API layer
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateAssignment = async () => {
    if (!newAssignmentTitle.trim()) return;
    setActionLoading(true);
    try {
      const newA = await assignmentApi.create({
        title: newAssignmentTitle.trim(),
        classId: cls._id,
        userId: cls.students || [],
        currentAssignmentStatus: 'PENDING',
        description: newAssignmentDesc.trim(),
      });
      setAssignments(prev => prev ? [...prev, newA] : [newA]);
      setNewAssignmentTitle('');
      setNewAssignmentDesc('');
      setShowCreateAssignment(false);
      toast({ title: 'Assignment Created', description: 'New assignment has been assigned.' });
    } catch {
      // Toast already shown by API layer
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitAssignment = async (assignmentId: string) => {
    setActionLoading(true);
    try {
      const updated = await assignmentApi.submit(assignmentId, {
        studentId: currentUserId,
        fileUrl: 'https://storage.example.com/demo-submission.pdf',
      });
      setAssignments(prev => prev ? prev.map(a => a._id === assignmentId ? updated : a) : prev);
      toast({ title: 'Submitted', description: 'Your assignment has been submitted.' });
    } catch {
      // Toast already shown by API layer
    } finally {
      setActionLoading(false);
    }
  };

  const localAssignments = assignments || [];
  const localFeedback = feedbackList || [];

  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'assignments', label: `Tasks${localAssignments.length ? ` (${localAssignments.length})` : ''}` },
    ...(recordings.length > 0 || role === 'Tutor' ? [{ id: 'recordings', label: 'Recordings' }] : []),
    { id: 'feedback', label: 'Feedback' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={onBack} className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-gray-900 truncate">{cls.title}</h1>
            <p className="text-xs text-gray-500">{cls.course || 'Class Session'}</p>
          </div>
          <span className={`px-2.5 py-1 text-[10px] font-semibold rounded-full ${isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
            {cls.status.toUpperCase()}
          </span>
        </div>
        <div className="flex px-4 gap-1 overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-all ${activeTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4 pb-24">
        {activeTab === 'details' && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{startTime} – {endTime}</p>
                  <p className="text-xs text-gray-500">{dateStr}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {cls.evaluation?.joinLink && (
                <button onClick={handleJoinClass} className="flex items-center gap-2 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors active:scale-[0.98]">
                  <Video className="w-4 h-4" /><span className="text-sm font-medium">Join Class</span>
                </button>
              )}
              {cls.evaluation?.location && (
                <button onClick={handleOpenMaps} className="flex items-center gap-2 p-3 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors active:scale-[0.98]">
                  <MapPin className="w-4 h-4 text-indigo-500" /><span className="text-sm font-medium">Directions</span>
                </button>
              )}
            </div>

            {cls.evaluation?.location && (
              <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-xl">
                <MapPin className="w-4 h-4 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-amber-800">Location</p>
                  <p className="text-sm text-amber-700">{cls.evaluation.location}</p>
                </div>
              </div>
            )}

            {(students && students.length > 0) && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  {role === 'Tutor' ? 'Students' : 'Classmates'} ({students.length})
                </h3>
                <div className="space-y-2">
                  {students.map(s => (
                    <div key={s._id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-indigo-600">{s.username.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{s.username}</p>
                        <p className="text-[10px] text-gray-500">{s.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="space-y-3">
            {role === 'Tutor' && (
              <>
                {!showCreateAssignment ? (
                  <button onClick={() => setShowCreateAssignment(true)} className="w-full p-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all">
                    + Create Assignment
                  </button>
                ) : (
                  <div className="p-4 bg-indigo-50 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900">New Assignment</h4>
                      <button onClick={() => setShowCreateAssignment(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                    </div>
                    <input value={newAssignmentTitle} onChange={e => setNewAssignmentTitle(e.target.value)} placeholder="Assignment title" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <textarea value={newAssignmentDesc} onChange={e => setNewAssignmentDesc(e.target.value)} placeholder="Description (optional)" rows={2} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                    <button onClick={handleCreateAssignment} disabled={!newAssignmentTitle.trim() || actionLoading}
                      className="w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors flex items-center justify-center gap-1.5">
                      {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      {actionLoading ? 'Creating...' : 'Create'}
                    </button>
                  </div>
                )}
              </>
            )}

            {assignmentsLoading ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="animate-pulse h-20 bg-gray-100 rounded-xl" />)}</div>
            ) : localAssignments.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No assignments yet</p>
              </div>
            ) : (
              localAssignments.map(a => {
                const studentSubmitted = a.submissions.some(s => s.studentId === currentUserId);
                const statusColor = a.currentAssignmentStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : a.currentAssignmentStatus === 'SUBMITTED' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600';
                return (
                  <div key={a._id} className="p-3.5 bg-white border border-gray-100 rounded-xl space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">{a.title}</h4>
                        {a.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.description}</p>}
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ml-2 ${statusColor}`}>{a.currentAssignmentStatus}</span>
                    </div>
                    {a.dueDate && <p className="text-[10px] text-gray-400">Due: {format(parseISO(a.dueDate), 'MMM d, yyyy')}</p>}
                    {a.fileUrl && (
                      <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium hover:underline">
                        <FileText className="w-3.5 h-3.5" />View materials<ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {role === 'Student' && a.currentAssignmentStatus === 'PENDING' && !studentSubmitted && (
                      <button onClick={() => handleSubmitAssignment(a._id)} disabled={actionLoading}
                        className="w-full py-2 mt-1 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors flex items-center justify-center gap-1.5">
                        {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        {actionLoading ? 'Submitting...' : 'Submit Assignment'}
                      </button>
                    )}
                    {role === 'Tutor' && a.submissions.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        <p className="text-[10px] font-semibold text-gray-500 uppercase">Submissions ({a.submissions.length})</p>
                        {a.submissions.map((sub, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-xs text-gray-700 flex-1">{getStudentName(sub.studentId)}</span>
                            <span className="text-[10px] text-gray-400">{format(parseISO(sub.submittedAt), 'MMM d')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'recordings' && (
          <div className="space-y-3">
            {role === 'Tutor' && (
              <button className="w-full p-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                <Upload className="w-4 h-4" />Upload Recording
              </button>
            )}
            {recordings.length === 0 ? (
              <div className="text-center py-8">
                <Play className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recordings available</p>
              </div>
            ) : (
              recordings.map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center"><Play className="w-5 h-5 text-indigo-600" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Recording {i + 1}</p>
                    <p className="text-[10px] text-gray-500 truncate">{url}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              ))
            )}
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="space-y-3">
            {(role === 'Tutor' || isCompleted) && (
              <div className="space-y-2">
                <textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)} placeholder={role === 'Tutor' ? 'Write feedback for this class...' : 'Share your thoughts about this class...'} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                <div className="flex gap-2">
                  <button onClick={handleSubmitFeedback} disabled={!feedbackText.trim() || actionLoading}
                    className="flex-1 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors flex items-center justify-center gap-1.5">
                    {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    {actionLoading ? 'Sending...' : 'Send Feedback'}
                  </button>
                  <button className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5" />Audio
                  </button>
                </div>
              </div>
            )}

            {feedbackLoading ? (
              <div className="space-y-2">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-xl" />)}</div>
            ) : localFeedback.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No feedback yet</p>
              </div>
            ) : (
              localFeedback.map(fb => (
                <div key={fb._id} className="p-3.5 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-[10px] font-bold text-indigo-600">
                        {role === 'Tutor' ? 'T' : getStudentName(fb.userId).charAt(0)}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-700">
                      {role === 'Tutor' ? 'You' : getStudentName(fb.userId)}
                    </span>
                    {fb.createdAt && <span className="text-[10px] text-gray-400 ml-auto">{format(parseISO(fb.createdAt), 'MMM d')}</span>}
                  </div>
                  <p className="text-sm text-gray-700">{fb.feedbackText}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassDetail;
