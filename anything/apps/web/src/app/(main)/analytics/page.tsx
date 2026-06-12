'use client';

import React from 'react';
import {
  BarChart3,
  TrendingUp,
  GraduationCap,
  Target,
  Award,
  Zap,
  Calendar,
  PieChart as PieChartIcon,
  Calculator,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { format, subMonths } from 'date-fns';

const gpaHistory = [
  { semester: 'Fall 2024', gpa: 3.4 },
  { semester: 'Spring 2025', gpa: 3.6 },
  { semester: 'Fall 2025', gpa: 3.75 },
  { semester: 'Spring 2026', gpa: 3.85 },
];

const subjectDistribution = [
  { name: 'Science', value: 35, color: '#3b82f6' },
  { name: 'Humanities', value: 25, color: '#ec4899' },
  { name: 'Mathematics', value: 20, color: '#f59e0b' },
  { name: 'Languages', value: 20, color: '#10b981' },
];

export default function AnalyticsPage() {
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => fetch('/api/profile').then((res) => res.json()),
  });

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Insights into your performance and growth.
          </p>
        </div>
        <Button className="gap-2">
          <Calculator className="h-4 w-4" /> GPA Predictor
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Current GPA"
          value="3.85"
          trend="+0.10"
          icon={<GraduationCap className="text-blue-500" />}
        />
        <MetricCard
          title="Completed Credits"
          value="42"
          trend="Next: 12"
          icon={<Target className="text-purple-500" />}
        />
        <MetricCard
          title="Study Streak"
          value="14 Days"
          trend="Best: 21"
          icon={<Zap className="text-amber-500" />}
        />
        <MetricCard
          title="Achievements"
          value="8"
          trend="New: 2"
          icon={<Award className="text-emerald-500" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* GPA Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              GPA Progress Trend
            </CardTitle>
            <CardDescription>Visualizing your academic journey across semesters</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gpaHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="semester" axisLine={false} tickLine={false} />
                <YAxis domain={[0, 4.0]} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="gpa"
                  stroke="#3b82f6"
                  strokeWidth={4}
                  dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Subject Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-pink-500" />
              Study Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectDistribution}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {subjectDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {subjectDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gamification Status */}
      <Card className="bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Award className="h-48 w-48" />
        </div>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-6 w-6 text-amber-400" />
            Rank & Achievements
          </CardTitle>
          <CardDescription className="text-slate-400">
            Your progress in the UniMaster community
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
              <div className="absolute inset-0 rounded-full border-4 border-amber-400 border-t-transparent animate-spin-slow" />
              <div className="text-center">
                <p className="text-4xl font-black">Lvl {profile?.level || 1}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">
                  Mastery
                </p>
              </div>
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm font-medium text-slate-400">Total Experience Points</p>
                  <p className="text-3xl font-bold">{profile?.xp_points || 0} XP</p>
                </div>
                <p className="text-sm text-slate-400">
                  Next level: {(profile?.level || 1) * 1000 - (profile?.xp_points || 0)} XP needed
                </p>
              </div>
              <Progress
                value={((profile?.xp_points || 0) % 1000) / 10}
                className="h-3 bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <BadgeItem title="Fast Learner" icon="🚀" locked={false} />
            <BadgeItem title="Night Owl" icon="🦉" locked={false} />
            <BadgeItem title="Perfect Week" icon="🏆" locked={false} />
            <BadgeItem title="AI Navigator" icon="🤖" locked={true} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, trend, icon }: any) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
            {React.cloneElement(icon, { size: 20 })}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl font-bold">{value}</h3>
          <span className="text-xs font-bold text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
            {trend}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function BadgeItem({ title, icon, locked }: any) {
  return (
    <div
      className={cn(
        'p-4 rounded-xl border flex flex-col items-center gap-2 transition-all',
        locked
          ? 'bg-slate-800/50 border-slate-700 opacity-40 grayscale'
          : 'bg-slate-800 border-slate-700 hover:scale-105 hover:bg-slate-700'
      )}
    >
      <span className="text-3xl">{icon}</span>
      <p className="text-[10px] font-bold uppercase tracking-widest text-center">{title}</p>
      {locked && <Zap className="h-3 w-3 text-slate-500" />}
    </div>
  );
}

import { cn } from '@/lib/utils';
