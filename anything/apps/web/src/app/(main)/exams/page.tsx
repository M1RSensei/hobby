'use client';

import React from 'react';
import {
  Plus,
  GraduationCap,
  Calendar,
  MapPin,
  Clock,
  AlertTriangle,
  ChevronRight,
  ClipboardList,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, differenceInDays, differenceInHours, differenceInMinutes, isPast } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function ExamsPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data: exams = [], isLoading } = useQuery({
    queryKey: ['exams'],
    queryFn: async () => {
      const res = await fetch('/api/exams');
      if (!res.ok) throw new Error('Failed to fetch exams');
      return res.json();
    },
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  const addExamMutation = useMutation({
    mutationFn: async (newExam: any) => {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExam),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      setIsAddOpen(false);
      toast.success('Exam added to schedule!');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addExamMutation.mutate({
      title: formData.get('title'),
      course_id: parseInt(formData.get('course_id') as string),
      exam_date: formData.get('exam_date'),
      location: formData.get('location'),
      notes: formData.get('notes'),
      study_progress: 0,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exam Management</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Track and prepare for your upcoming assessments.
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Exam
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Exam</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Exam Title</Label>
                <Input id="title" name="title" placeholder="e.g. Midterm Examination" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course_id">Course</Label>
                <Select name="course_id" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c: any) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exam_date">Date & Time</Label>
                  <Input id="exam_date" name="exam_date" type="datetime-local" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" name="location" placeholder="Auditorium B" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Preparation Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Topics to cover..." />
              </div>
              <Button type="submit" className="w-full" disabled={addExamMutation.isPending}>
                {addExamMutation.isPending ? 'Saving...' : 'Add Exam'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Exams List */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Upcoming Countdown
          </h2>
          {isLoading ? (
            [1, 2].map((i) => (
              <div
                key={i}
                className="h-48 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-xl"
              />
            ))
          ) : exams.length > 0 ? (
            exams.map((exam: any) => <ExamCard key={exam.id} exam={exam} />)
          ) : (
            <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <GraduationCap className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">No exams scheduled yet.</p>
            </div>
          )}
        </div>

        {/* Prep Tracker & Tips */}
        <div className="space-y-8">
          <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Sparkles className="h-5 w-5" />
                Study Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <span className="text-5xl font-bold">42%</span>
                <p className="text-blue-100 mt-2">Overall Exam Preparedness</p>
              </div>
              <Progress value={42} className="bg-white/20 h-2" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                  <p className="opacity-70">Total Topics</p>
                  <p className="text-xl font-bold">24</p>
                </div>
                <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                  <p className="opacity-70">Mastered</p>
                  <p className="text-xl font-bold">10</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-500" />
                Preparation Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CheckItem label="Review last year's papers" checked={true} />
              <CheckItem label="Summarize chapters 1-5" checked={true} />
              <CheckItem label="Attend group study session" checked={false} />
              <CheckItem label="Formula sheet preparation" checked={false} />
              <CheckItem label="Practice quiz completion" checked={false} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ExamCard({ exam }: any) {
  const date = new Date(exam.exam_date);
  const daysLeft = differenceInDays(date, new Date());
  const hoursLeft = differenceInHours(date, new Date()) % 24;
  const isClose = daysLeft < 7 && daysLeft >= 0;

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all hover:shadow-md',
        isClose && 'border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-900/10'
      )}
    >
      {isClose && (
        <div className="absolute top-0 right-0 px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          Critical
        </div>
      )}
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-1">
            <Badge variant="outline" className="mb-2">
              {exam.course_name}
            </Badge>
            <h3 className="text-xl font-bold">{exam.title}</h3>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {format(date, 'EEEE, MMM d')}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {exam.location}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-blue-600 dark:text-blue-400">{daysLeft}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              Days Left
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="font-medium">Preparation Progress</span>
            <span className="font-bold">{exam.study_progress}%</span>
          </div>
          <Progress value={exam.study_progress} className="h-2" />
          <div className="flex justify-between items-center pt-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-800 flex items-center justify-center"
                >
                  <User className="h-4 w-4 text-slate-400" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-[10px] font-bold flex items-center justify-center">
                +12
              </div>
            </div>
            <Button size="sm" variant="outline" className="gap-2">
              Prep Guide <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CheckItem({ label, checked }: { label: string; checked: boolean }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group">
      <div
        className={cn(
          'h-5 w-5 rounded-md border-2 flex items-center justify-center transition-colors',
          checked
            ? 'bg-green-500 border-green-500'
            : 'border-slate-300 dark:border-slate-700 group-hover:border-purple-500'
        )}
      >
        {checked && <Plus className="h-3 w-3 text-white rotate-45" />}
      </div>
      <span className={cn('text-sm', checked && 'text-slate-400 line-through')}>{label}</span>
    </div>
  );
}

import { Sparkles, User } from 'lucide-react';
