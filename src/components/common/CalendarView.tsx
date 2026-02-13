import React, { useState, useMemo } from 'react';
import {
  format, startOfWeek, addDays, isSameDay, isToday, parseISO, addWeeks, subWeeks,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, MapPin, Video, Calendar as CalendarIcon } from 'lucide-react';
import type { ClassSession, CalendarViewMode } from '@/lib/types';

interface CalendarViewProps {
  classes: ClassSession[];
  onClassClick: (cls: ClassSession) => void;
}

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  scheduled: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { bg: 'bg-gray-50', text: 'text-gray-500', dot: 'bg-gray-400' },
};

const CalendarView: React.FC<CalendarViewProps> = ({ classes, onClassClick }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [mode, setMode] = useState<CalendarViewMode>('week');

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const filteredClasses = useMemo(() => {
    if (mode === 'day') {
      return classes.filter(c => isSameDay(parseISO(c.startTime), selectedDate));
    }
    return classes.filter(c => {
      const d = parseISO(c.startTime);
      return d >= weekStart && d < addDays(weekStart, 7);
    });
  }, [classes, selectedDate, weekStart, mode]);

  const dayClasses = useMemo(() => {
    if (mode === 'week') {
      const grouped: Record<string, ClassSession[]> = {};
      weekDays.forEach(day => {
        const key = format(day, 'yyyy-MM-dd');
        grouped[key] = filteredClasses
          .filter(c => isSameDay(parseISO(c.startTime), day))
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
      });
      return grouped;
    }
    return {
      [format(selectedDate, 'yyyy-MM-dd')]: filteredClasses.sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      ),
    };
  }, [filteredClasses, weekDays, selectedDate, mode]);

  const classCountForDay = (day: Date) => classes.filter(c => isSameDay(parseISO(c.startTime), day)).length;

  const navigateWeek = (dir: number) => setWeekStart(prev => (dir > 0 ? addWeeks(prev, 1) : subWeeks(prev, 1)));

  const navigateDay = (dir: number) => {
    const newDate = addDays(selectedDate, dir);
    setSelectedDate(newDate);
    const newWeekStart = startOfWeek(newDate, { weekStartsOn: 1 });
    if (newWeekStart.getTime() !== weekStart.getTime()) setWeekStart(newWeekStart);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900">
            {mode === 'day'
              ? format(selectedDate, 'EEEE, MMM d')
              : format(weekStart, 'MMM d') + ' – ' + format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </h2>
          <div className="flex items-center gap-1">
            <button onClick={() => (mode === 'day' ? navigateDay(-1) : navigateWeek(-1))} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => { setSelectedDate(new Date()); setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 })); }} className="px-2.5 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
              Today
            </button>
            <button onClick={() => (mode === 'day' ? navigateDay(1) : navigateWeek(1))} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 mb-3">
          {(['day', 'week'] as CalendarViewMode[]).map(m => (
            <button key={m} onClick={() => setMode(m)} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {weekDays.map(day => {
            const isSelected = isSameDay(day, selectedDate);
            const hasClasses = classCountForDay(day) > 0;
            const isTodayDate = isToday(day);
            return (
              <button key={day.toISOString()} onClick={() => { setSelectedDate(day); if (mode === 'week') setMode('day'); }}
                className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : isTodayDate ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}>
                <span className="text-[10px] font-medium opacity-70">{format(day, 'EEE')}</span>
                <span className={`text-sm font-semibold mt-0.5 ${isSelected ? 'text-white' : ''}`}>{format(day, 'd')}</span>
                {hasClasses && <div className={`w-1 h-1 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {mode === 'day' ? (
          <DayClassList classes={dayClasses[format(selectedDate, 'yyyy-MM-dd')] || []} onClassClick={onClassClick} />
        ) : (
          <div className="space-y-4 mt-3">
            {weekDays.map(day => {
              const key = format(day, 'yyyy-MM-dd');
              const dayItems = dayClasses[key] || [];
              if (dayItems.length === 0) return null;
              return (
                <div key={key}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${isToday(day) ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
                      {isToday(day) ? 'Today' : format(day, 'EEE, MMM d')}
                    </span>
                    <div className="flex-1 h-px bg-gray-100" />
                  </div>
                  <DayClassList classes={dayItems} onClassClick={onClassClick} />
                </div>
              );
            })}
            {filteredClasses.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <CalendarIcon className="w-7 h-7 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-500">No classes this week</p>
                <p className="text-xs text-gray-400 mt-1">Check other weeks or create a new class</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

function DayClassList({ classes, onClassClick }: { classes: ClassSession[]; onClassClick: (c: ClassSession) => void }) {
  if (classes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-400">No classes scheduled</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {classes.map(cls => {
        const colors = statusColors[cls.status] || statusColors.scheduled;
        const startTime = format(parseISO(cls.startTime), 'h:mm a');
        const endTime = format(parseISO(cls.endTime), 'h:mm a');
        return (
          <button key={cls._id} onClick={() => onClassClick(cls)}
            className={`w-full text-left p-3.5 rounded-xl border transition-all active:scale-[0.98] ${colors.bg} border-transparent hover:border-gray-200`}>
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center min-w-[44px]">
                <span className="text-xs font-medium text-gray-500">{startTime}</span>
                <div className="w-px h-3 bg-gray-200 my-1" />
                <span className="text-[10px] text-gray-400">{endTime}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                  <h3 className={`text-sm font-semibold ${colors.text} truncate`}>{cls.title}</h3>
                </div>
                {cls.course && <p className="text-xs text-gray-500 mt-0.5 ml-4">{cls.course}</p>}
                <div className="flex items-center gap-3 mt-1.5 ml-4">
                  {cls.evaluation?.joinLink && (
                    <span className="flex items-center gap-1 text-[10px] text-indigo-500 font-medium">
                      <Video className="w-3 h-3" />Online
                    </span>
                  )}
                  {cls.evaluation?.location && (
                    <span className="flex items-center gap-1 text-[10px] text-gray-500">
                      <MapPin className="w-3 h-3" />In-person
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[10px] text-gray-400">
                    <Clock className="w-3 h-3" />1 hr
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 mt-1 flex-shrink-0" />
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default CalendarView;
