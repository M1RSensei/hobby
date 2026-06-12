'use client';

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Tag,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
} from 'date-fns';
import { cn } from '@/lib/utils';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [selectedDate, setSelectedDate] = React.useState(new Date());

  const { data: exams = [] } = useQuery({
    queryKey: ['exams'],
    queryFn: () => fetch('/api/exams').then((res) => res.json()),
  });
  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: () => fetch('/api/items').then((res) => res.json()),
  });
  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => fetch('/api/study-sessions').then((res) => res.json()),
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getEventsForDay = (date: Date) => {
    const dayExams = exams.filter((e: any) => isSameDay(new Date(e.exam_date), date));
    const dayTasks = items.filter((i: any) => i.due_date && isSameDay(new Date(i.due_date), date));
    const daySessions = sessions.filter((s: any) => isSameDay(new Date(s.start_time), date));

    return [
      ...dayExams.map((e: any) => ({ ...e, eventType: 'exam' })),
      ...dayTasks.map((i: any) => ({ ...i, eventType: 'task' })),
      ...daySessions.map((s: any) => ({ ...s, eventType: 'session' })),
    ];
  };

  const selectedDayEvents = getEventsForDay(selectedDate);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Calendar</h1>
          <p className="text-slate-500 dark:text-slate-400">
            View your exams, assignments, and study schedule.
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Event
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Grid */}
        <Card className="lg:col-span-2 overflow-hidden border-none shadow-xl">
          <CardHeader className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight">
                {format(currentDate, 'MMMM yyyy')}
              </h2>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setCurrentDate(new Date())}>
                  Today
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 border-l border-t border-slate-100 dark:border-slate-800">
              {calendarDays.map((day, idx) => {
                const dayEvents = getEventsForDay(day);
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isTodayDate = isSameDay(day, new Date());
                const isSelected = isSameDay(day, selectedDate);

                return (
                  <div
                    key={idx}
                    className={cn(
                      'min-h-[120px] p-2 border-r border-b border-slate-100 dark:border-slate-800 transition-colors cursor-pointer',
                      !isCurrentMonth && 'bg-slate-50/30 dark:bg-slate-950/30 opacity-40',
                      isSelected && 'bg-blue-50/50 dark:bg-blue-900/20',
                      'hover:bg-slate-50 dark:hover:bg-slate-900'
                    )}
                    onClick={() => setSelectedDate(day)}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span
                        className={cn(
                          'text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full transition-colors',
                          isTodayDate
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400',
                          isSelected &&
                            !isTodayDate &&
                            'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {dayEvents.length > 0 && (
                        <div className="flex gap-1">
                          {Array.from(new Set(dayEvents.map((e: any) => e.eventType))).map(
                            (type: any) => (
                              <div
                                key={type}
                                className={cn(
                                  'w-1.5 h-1.5 rounded-full',
                                  type === 'exam'
                                    ? 'bg-red-500'
                                    : type === 'task'
                                      ? 'bg-blue-500'
                                      : 'bg-purple-500'
                                )}
                              />
                            )
                          )}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 overflow-hidden">
                      {dayEvents.slice(0, 3).map((event: any, eIdx: number) => (
                        <div
                          key={eIdx}
                          className={cn(
                            'text-[9px] px-1.5 py-0.5 rounded truncate font-medium border',
                            event.eventType === 'exam'
                              ? 'bg-red-50 text-red-700 border-red-100 dark:bg-red-900/20 dark:text-red-300 dark:border-red-900/30'
                              : event.eventType === 'task'
                                ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-900/30'
                                : 'bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-900/30'
                          )}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-[8px] text-slate-400 font-bold pl-1">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day View */}
        <div className="space-y-6">
          <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <CalendarIcon className="h-48 w-48" />
            </div>
            <CardHeader className="relative z-10">
              <p className="text-blue-400 font-bold uppercase tracking-widest text-xs">
                {format(selectedDate, 'EEEE')}
              </p>
              <CardTitle className="text-3xl font-black">
                {format(selectedDate, 'MMM d, yyyy')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 relative z-10">
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2">
                  Schedule
                </h4>
                {selectedDayEvents.length > 0 ? (
                  selectedDayEvents.map((event: any, idx: number) => (
                    <div key={idx} className="flex gap-4 items-start group">
                      <div
                        className={cn(
                          'w-1 h-12 rounded-full',
                          event.eventType === 'exam'
                            ? 'bg-red-500'
                            : event.eventType === 'task'
                              ? 'bg-blue-500'
                              : 'bg-purple-500'
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate group-hover:text-blue-400 transition-colors">
                          {event.title}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {event.exam_date || event.due_date
                              ? format(new Date(event.exam_date || event.due_date), 'h:mm a')
                              : 'All Day'}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 opacity-40">
                    <CalendarIcon className="h-12 w-12 mx-auto mb-2" />
                    <p className="text-sm">No events scheduled</p>
                  </div>
                )}
              </div>

              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl mt-4">
                <Plus className="h-4 w-4 mr-2" /> Add Entry
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Tag className="h-4 w-4 text-purple-500" />
                Legend
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <LegendItem color="bg-red-500" label="Exams & Assessments" />
              <LegendItem color="bg-blue-500" label="Assignments & Tasks" />
              <LegendItem color="bg-purple-500" label="Study Sessions" />
              <LegendItem color="bg-amber-500" label="Personal Events" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn('w-3 h-3 rounded-full', color)} />
      <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
    </div>
  );
}
