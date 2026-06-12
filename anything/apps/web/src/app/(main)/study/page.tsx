'use client';

import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Clock,
  Target,
  History,
  TrendingUp,
  Brain,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function StudyPage() {
  const queryClient = useQueryClient();
  const [mode, setMode] = React.useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [timeLeft, setTimeLeft] = React.useState(25 * 60);
  const [isActive, setIsActive] = React.useState(false);
  const [selectedCourse, setSelectedCourse] = React.useState<string>('');

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => fetch('/api/study-sessions').then((res) => res.json()),
  });

  const addSessionMutation = useMutation({
    mutationFn: async (session: any) => {
      const res = await fetch('/api/study-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(session),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Session saved! You earned 10 XP.');
    },
  });

  React.useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
      setIsActive(false);
      handleSessionComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, handleSessionComplete]);

  const handleSessionComplete = React.useCallback(() => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play().catch(() => {});

    if (mode === 'work') {
      addSessionMutation.mutate({
        course_id: selectedCourse ? parseInt(selectedCourse) : null,
        start_time: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        end_time: new Date().toISOString(),
        goal: 'Pomodoro Session',
        productivity_score: 10,
      });
      toast.success('Great job focusing! Time for a break.');
      setMode('shortBreak');
      setTimeLeft(5 * 60);
    } else {
      toast.info('Break over! Ready to focus?');
      setMode('work');
      setTimeLeft(25 * 60);
    }
  }, [mode, selectedCourse, addSessionMutation]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Focus & Study Planner</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Master your focus with Pomodoro and goal tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200"
          >
            Total Focus: 124h
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pomodoro Timer */}
        <Card className="lg:col-span-2 border-2 border-blue-100 dark:border-blue-900/30 overflow-hidden">
          <div className="h-2 bg-slate-100 dark:bg-slate-800 w-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
              style={{ width: `${(timeLeft / (mode === 'work' ? 25 * 60 : 5 * 60)) * 100}%` }}
            />
          </div>
          <CardContent className="p-12 text-center space-y-8">
            <div className="flex justify-center gap-4">
              <Button
                variant={mode === 'work' ? 'default' : 'ghost'}
                onClick={() => {
                  setMode('work');
                  setTimeLeft(25 * 60);
                  setIsActive(false);
                }}
                className="rounded-full"
              >
                Focus Work
              </Button>
              <Button
                variant={mode === 'shortBreak' ? 'default' : 'ghost'}
                onClick={() => {
                  setMode('shortBreak');
                  setTimeLeft(5 * 60);
                  setIsActive(false);
                }}
                className="rounded-full"
              >
                Short Break
              </Button>
              <Button
                variant={mode === 'longBreak' ? 'default' : 'ghost'}
                onClick={() => {
                  setMode('longBreak');
                  setTimeLeft(15 * 60);
                  setIsActive(false);
                }}
                className="rounded-full"
              >
                Long Break
              </Button>
            </div>

            <div className="text-[120px] font-black font-roboto leading-none tracking-tighter text-slate-800 dark:text-slate-100">
              {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </div>

            <div className="flex flex-col items-center gap-6">
              <div className="w-full max-w-xs">
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                    <SelectValue placeholder="What are you studying?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">General Study</SelectItem>
                    {courses.map((c: any) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-4">
                <Button
                  size="lg"
                  onClick={toggleTimer}
                  className={cn(
                    'h-16 w-48 rounded-2xl text-xl font-bold shadow-xl transition-all hover:scale-105',
                    isActive
                      ? 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  )}
                >
                  {isActive ? (
                    <Pause className="mr-2 h-6 w-6" />
                  ) : (
                    <Play className="mr-2 h-6 w-6" />
                  )}
                  {isActive ? 'Pause' : 'Start Focus'}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={resetTimer}
                  className="h-16 w-16 rounded-2xl border-2"
                >
                  <RotateCcw className="h-6 w-6" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sidebar info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                Study Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Daily Focus Goal</span>
                  <span className="font-bold">2.5 / 4h</span>
                </div>
                <Progress value={62.5} className="h-2" />
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-900/30">
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-1" />
                  <div>
                    <p className="text-sm font-bold text-purple-700 dark:text-purple-300">
                      Daily Tip
                    </p>
                    <p className="text-xs text-purple-600/80 dark:text-purple-400/80">
                      Taking a 5-min walk during short breaks increases productivity by 15%.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-slate-500" />
                Recent Sessions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sessions.slice(0, 5).map((session: any) => (
                <div
                  key={session.id}
                  className="flex justify-between items-center text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors"
                >
                  <div>
                    <p className="font-medium">{session.course_name || 'General'}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(session.start_time), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600 dark:text-blue-400">25m</p>
                    <Badge variant="outline" className="text-[10px] h-4">
                      +10 XP
                    </Badge>
                  </div>
                </div>
              ))}
              {sessions.length === 0 && (
                <p className="text-center text-slate-400 py-4 text-sm">No sessions logged yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
