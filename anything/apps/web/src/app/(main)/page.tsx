'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  Calendar,
  GraduationCap,
  AlertCircle,
  TrendingUp,
  Zap,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { format, isSameDay, addDays } from 'date-fns';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { motion } from 'motion/react';

const productivityData = [
  { day: 'Mon', hours: 4.5 },
  { day: 'Tue', hours: 6.2 },
  { day: 'Wed', hours: 3.8 },
  { day: 'Thu', hours: 5.5 },
  { day: 'Fri', hours: 7.1 },
  { day: 'Sat', hours: 2.4 },
  { day: 'Sun', hours: 1.5 },
];

export default function Dashboard() {
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => fetch('/api/profile').then((res) => res.json()),
  });

  const { data: items } = useQuery({
    queryKey: ['items'],
    queryFn: () => fetch('/api/items').then((res) => res.json()),
  });

  const { data: exams } = useQuery({
    queryKey: ['exams'],
    queryFn: () => fetch('/api/exams').then((res) => res.json()),
  });

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  const todayItems =
    items?.filter(
      (item: any) =>
        item.due_date && isSameDay(new Date(item.due_date), new Date()) && !item.is_completed
    ) || [];

  const upcomingExams =
    exams?.filter((exam: any) => new Date(exam.exam_date) > new Date()).slice(0, 3) || [];

  const upcomingDeadlines =
    items
      ?.filter((item: any) => item.type === 'assignment' && !item.is_completed)
      .sort((a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
      .slice(0, 3) || [];

  const attendanceRate = 92; // Mock for now
  const currentGPA = 3.85; // Mock for now

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, Scholar</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Here's what's happening in your academic world today.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-blue-500 p-2 rounded-lg">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                  Level {profile?.level || 1}
                </p>
                <p className="text-lg font-bold">{profile?.xp_points || 0} XP</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Daily Goal"
          value="4 / 6 Tasks"
          progress={66}
          icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
          subtitle="Keep up the momentum!"
        />
        <StatCard
          title="Study Hours"
          value="30.5h"
          progress={75}
          icon={<Clock className="h-5 w-5 text-blue-500" />}
          subtitle="7.5h more to weekly goal"
        />
        <StatCard
          title="Attendance"
          value={`${attendanceRate}%`}
          progress={attendanceRate}
          icon={<Calendar className="h-5 w-5 text-purple-500" />}
          subtitle="Excellent consistency"
        />
        <StatCard
          title="GPA"
          value={currentGPA.toFixed(2)}
          progress={95}
          icon={<GraduationCap className="h-5 w-5 text-amber-500" />}
          subtitle="Top 5% of class"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Productivity Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              Study Productivity
            </CardTitle>
            <CardDescription>Hours focused per day this week</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={productivityData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorHours)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Today's Focus */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Today's Focus
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {todayItems.length > 0 ? (
              todayItems.map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                >
                  <div
                    className={cn(
                      'w-2 h-12 rounded-full',
                      item.priority === 'Urgent'
                        ? 'bg-red-500'
                        : item.priority === 'High'
                          ? 'bg-orange-500'
                          : 'bg-blue-500'
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.course_name || 'Personal'}
                    </p>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{item.priority}</div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 space-y-2">
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full w-fit mx-auto">
                  <CheckCircle2 className="h-6 w-6 text-slate-400" />
                </div>
                <p className="text-slate-500 font-medium">All tasks completed!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Upcoming Exams */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Exams</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingExams.map((exam: any) => (
              <div key={exam.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="font-semibold">{exam.title}</p>
                  <Badge variant="outline" className="text-blue-500 border-blue-200">
                    {format(new Date(exam.exam_date), 'MMM d')}
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>{exam.course_name}</span>
                  <span>Prep: {exam.study_progress}%</span>
                </div>
                <Progress value={exam.study_progress} className="h-1" />
              </div>
            ))}
            {upcomingExams.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">No upcoming exams.</p>
            )}
          </CardContent>
        </Card>

        {/* Deadlines */}
        <Card>
          <CardHeader>
            <CardTitle>Assignment Deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingDeadlines.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg text-orange-600 dark:text-orange-400">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {format(new Date(item.due_date), 'EEEE, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
            {upcomingDeadlines.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">No pending assignments.</p>
            )}
          </CardContent>
        </Card>

        {/* Weekly Goal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-purple-500" />
              Weekly Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Reading Goal</span>
                <span className="font-bold">85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Problem Sets</span>
                <span className="font-bold">40%</span>
              </div>
              <Progress value={40} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Lab Reports</span>
                <span className="font-bold">100%</span>
              </div>
              <Progress
                value={100}
                className="h-2 bg-green-100 dark:bg-green-900/30 overflow-hidden"
              >
                <div className="h-full bg-green-500 rounded-full" style={{ width: '100%' }} />
              </Progress>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, progress, icon, subtitle }: any) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-xl">{icon}</div>
          <span className="text-2xl font-bold tracking-tight">{value}</span>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">{title}</p>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </CardContent>
    </Card>
  );
}

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
