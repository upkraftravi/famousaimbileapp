import React, { useState, useCallback } from 'react';
import {
  Mail, Phone, Music, MapPin, Edit3, Save, LogOut, BookOpen, Award, ChevronRight, Loader2
} from 'lucide-react';
import type { User, UserRole } from '@/lib/types';
import { userApi, classApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { ProfileSkeleton, ErrorState } from '@/components/common/Skeletons';
import { toast } from '@/hooks/use-toast';

interface ProfileViewProps {
  user: User;
  role: UserRole;
  onUpdateUser: (data: Partial<User>) => Promise<void>;
  onLogout: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, role, onUpdateUser, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({
    username: user.username,
    bio: user.bio || '',
    teachingMode: user.teachingMode || '',
    phone: user.phone || '',
  });

  // Fetch profile stats from API
  const fetchStats = useCallback(async () => {
    const classes = role === 'Tutor'
      ? await classApi.getByInstructor(user._id)
      : await classApi.getByStudent(user._id);

    const totalClasses = classes.length;
    const completedClasses = classes.filter(c => c.status === 'completed').length;
    return { totalClasses, completedClasses };
  }, [user._id, role]);

  const { data: stats, isLoading: statsLoading } = useApi(fetchStats, [user._id, role]);

  // Fetch related users (students for tutor, tutor for student)
  const fetchRelatedUsers = useCallback(async () => {
    if (role === 'Tutor') {
      return userApi.getStudentsByInstructor(user._id);
    }
    // Student: fetch their instructor(s)
    if (user.instructorId && user.instructorId.length > 0) {
      return userApi.getInstructorForStudent(user._id);
    }
    return [];
  }, [user._id, user.instructorId, role]);

  const { data: relatedUsers, isLoading: relatedLoading } = useApi(fetchRelatedUsers, [user._id, role]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateUser(editData);
      setIsEditing(false);
    } catch {
      toast({ title: 'Error', description: 'Failed to save profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const totalClasses = stats?.totalClasses ?? 0;
  const completedClasses = stats?.completedClasses ?? 0;
  const relatedCount = relatedUsers?.length ?? 0;
  const tutorInfo = role === 'Student' && relatedUsers && relatedUsers.length > 0 ? relatedUsers[0] : null;

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-4 pt-4">
        {/* Profile Header */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 mb-4 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <span className="text-2xl font-bold">{user.username.charAt(0)}</span>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold">{user.username}</h2>
              <p className="text-xs text-indigo-200">{user.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-medium">
                {role}
              </span>
            </div>
            <button onClick={() => setIsEditing(!isEditing)} className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className={`grid ${role === 'Tutor' ? 'grid-cols-3' : 'grid-cols-2'} gap-2 mb-4`}>
          <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
            {statsLoading ? (
              <div className="animate-pulse"><div className="h-5 w-8 bg-gray-200 rounded mx-auto mb-1" /><div className="h-3 w-16 bg-gray-200 rounded mx-auto" /></div>
            ) : (
              <><p className="text-lg font-bold text-gray-900">{totalClasses}</p><p className="text-[10px] text-gray-500">Total Classes</p></>
            )}
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
            {statsLoading ? (
              <div className="animate-pulse"><div className="h-5 w-8 bg-gray-200 rounded mx-auto mb-1" /><div className="h-3 w-16 bg-gray-200 rounded mx-auto" /></div>
            ) : (
              <><p className="text-lg font-bold text-gray-900">{completedClasses}</p><p className="text-[10px] text-gray-500">Completed</p></>
            )}
          </div>
          {role === 'Tutor' && (
            <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
              {relatedLoading ? (
                <div className="animate-pulse"><div className="h-5 w-8 bg-gray-200 rounded mx-auto mb-1" /><div className="h-3 w-16 bg-gray-200 rounded mx-auto" /></div>
              ) : (
                <><p className="text-lg font-bold text-gray-900">{relatedCount}</p><p className="text-[10px] text-gray-500">Students</p></>
              )}
            </div>
          )}
        </div>

        {/* Edit Form */}
        {isEditing && (
          <div className="bg-indigo-50 rounded-xl p-4 mb-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">Edit Profile</h3>
            <div>
              <label className="text-[10px] font-medium text-gray-500 uppercase">Name</label>
              <input value={editData.username} onChange={e => setEditData(d => ({ ...d, username: e.target.value }))}
                className="w-full mt-1 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            {role === 'Tutor' && (
              <div>
                <label className="text-[10px] font-medium text-gray-500 uppercase">Teaching Mode</label>
                <select value={editData.teachingMode} onChange={e => setEditData(d => ({ ...d, teachingMode: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select</option>
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Online & In-Person">Online & In-Person</option>
                </select>
              </div>
            )}
            <div>
              <label className="text-[10px] font-medium text-gray-500 uppercase">Bio</label>
              <textarea value={editData.bio} onChange={e => setEditData(d => ({ ...d, bio: e.target.value }))} rows={3}
                className="w-full mt-1 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>
            <div>
              <label className="text-[10px] font-medium text-gray-500 uppercase">Phone</label>
              <input value={editData.phone} onChange={e => setEditData(d => ({ ...d, phone: e.target.value }))}
                className="w-full mt-1 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors flex items-center justify-center gap-1.5">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Profile Info */}
        {!isEditing && (
          <div className="space-y-2 mb-4">
            {user.bio && (
              <div className="p-3.5 bg-white border border-gray-100 rounded-xl">
                <p className="text-[10px] font-medium text-gray-400 uppercase mb-1">About</p>
                <p className="text-sm text-gray-700">{user.bio}</p>
              </div>
            )}
            <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
              <InfoRow icon={<Mail className="w-4 h-4 text-gray-400" />} label="Email" value={user.email} />
              {user.phone && <InfoRow icon={<Phone className="w-4 h-4 text-gray-400" />} label="Phone" value={user.phone} />}
              {user.courses && user.courses.length > 0 && (
                <InfoRow icon={<Music className="w-4 h-4 text-gray-400" />} label="Courses" value={user.courses.join(', ')} />
              )}
              {user.teachingMode && (
                <InfoRow icon={<MapPin className="w-4 h-4 text-gray-400" />} label="Teaching Mode" value={user.teachingMode} />
              )}
            </div>
          </div>
        )}

        {/* Student: Tutor Info */}
        {role === 'Student' && tutorInfo && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-500" />
              My Tutor
            </h3>
            <div className="bg-white border border-gray-100 rounded-xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <span className="text-lg font-bold text-indigo-600">{tutorInfo.username.charAt(0)}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{tutorInfo.username}</p>
                  <p className="text-xs text-gray-500">{tutorInfo.courses?.join(', ')}</p>
                  {tutorInfo.teachingMode && (
                    <p className="text-[10px] text-indigo-500 font-medium mt-0.5">{tutorInfo.teachingMode}</p>
                  )}
                </div>
              </div>
              {tutorInfo.bio && (
                <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-50">{tutorInfo.bio}</p>
              )}
            </div>
          </div>
        )}

        {/* Tutor: Students List */}
        {role === 'Tutor' && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              My Students ({relatedCount})
            </h3>
            {relatedLoading ? (
              <div className="space-y-1.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse h-14 bg-gray-100 rounded-xl" />
                ))}
              </div>
            ) : relatedUsers && relatedUsers.length > 0 ? (
              <div className="space-y-1.5">
                {relatedUsers.map(s => (
                  <div key={s._id} className="flex items-center gap-3 p-2.5 bg-white border border-gray-100 rounded-xl">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-indigo-600">{s.username.charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{s.username}</p>
                      <p className="text-[10px] text-gray-500">{s.email}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No students found</p>
            )}
          </div>
        )}

        {/* Logout */}
        <button onClick={onLogout} className="w-full p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 mb-4">
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-3">
      {icon}
      <div className="flex-1">
        <p className="text-[10px] text-gray-400 uppercase">{label}</p>
        <p className="text-sm text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default ProfileView;
