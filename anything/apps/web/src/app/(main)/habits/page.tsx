'use client';

import React from 'react';
import { Plus, Repeat, Zap, CheckCircle2, Trash2, Calendar, Flame, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isToday, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function HabitsPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data: habits = [], isLoading } = useQuery({
    queryKey: ['habits'],
    queryFn: async () => {
      const res = await fetch('/api/habits');
      if (!res.ok) throw new Error('Failed to fetch habits');
      return res.json();
    },
  });

  const addHabitMutation = useMutation({
    mutationFn: async (newHabit: any) => {
      const res = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHabit),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      setIsAddOpen(false);
      toast.success('Habit added to your routine!');
    },
  });

  const completeHabitMutation = useMutation({
    mutationFn: async ({ id, streak_count }: any) => {
      const res = await fetch('/api/habits', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          last_completed_at: new Date().toISOString(),
          streak_count: streak_count + 1,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      toast.success('Habit completed! Keep it up.');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addHabitMutation.mutate({
      title: formData.get('title'),
      frequency: formData.get('frequency'),
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Habit Tracker</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Build better academic routines through consistency.
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Habit
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Habit</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">What do you want to track?</Label>
                <Input id="title" name="title" placeholder="e.g. Morning Reading" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Select name="frequency" defaultValue="daily">
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="weekdays">Weekdays Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={addHabitMutation.isPending}>
                {addHabitMutation.isPending ? 'Saving...' : 'Start Building Habit'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-xl" />
          ))
        ) : habits.length > 0 ? (
          habits.map((habit: any) => (
            <Card key={habit.id} className="relative overflow-hidden group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold">{habit.title}</h3>
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {habit.frequency}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full border border-orange-100 dark:border-orange-900/30">
                    <Flame className="h-4 w-4 fill-orange-500" />
                    <span className="text-sm font-bold">{habit.streak_count}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Consistency</span>
                    <span>{Math.min(100, habit.streak_count * 10)}%</span>
                  </div>
                  <Progress value={Math.min(100, habit.streak_count * 10)} className="h-2" />

                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-slate-400">
                      {habit.last_completed_at
                        ? `Last: ${format(parseISO(habit.last_completed_at), 'MMM d')}`
                        : 'Not started'}
                    </p>
                    <Button
                      size="sm"
                      onClick={() => completeHabitMutation.mutate(habit)}
                      disabled={
                        habit.last_completed_at && isToday(parseISO(habit.last_completed_at))
                      }
                      className={cn(
                        'rounded-full gap-2',
                        habit.last_completed_at && isToday(parseISO(habit.last_completed_at))
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 border-green-200'
                          : ''
                      )}
                    >
                      {habit.last_completed_at && isToday(parseISO(habit.last_completed_at)) ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      {habit.last_completed_at && isToday(parseISO(habit.last_completed_at))
                        ? 'Done Today'
                        : 'Complete'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-full w-fit mx-auto">
              <Repeat className="h-12 w-12 text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Build Academic Routines</h3>
              <p className="text-slate-500">Track small daily actions that lead to big success.</p>
            </div>
            <Button onClick={() => setIsAddOpen(true)}>Create Your First Habit</Button>
          </div>
        )}
      </div>

      <Card className="bg-gradient-to-br from-purple-600 to-blue-600 text-white border-none">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl font-bold flex items-center gap-2 justify-center md:justify-start">
              <Award className="h-6 w-6 text-amber-300" />
              Habit Master Challenge
            </h2>
            <p className="text-blue-100 max-w-md">
              Complete any 3 habits for 7 days straight to unlock the "Consistency King" badge and
              500 bonus XP!
            </p>
          </div>
          <Button
            size="lg"
            className="bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 h-14 rounded-2xl"
          >
            View Challenges
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
