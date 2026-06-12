'use client';

import React from 'react';
import {
  Plus,
  CheckSquare,
  AlertCircle,
  Clock,
  Filter,
  Search,
  MoreVertical,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isPast } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState('all');
  const [search, setSearch] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const res = await fetch('/api/items');
      if (!res.ok) throw new Error('Failed to fetch tasks');
      return res.json();
    },
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  const addItemMutation = useMutation({
    mutationFn: async (newItem: any) => {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setIsAddOpen(false);
      toast.success('Task added!');
    },
  });

  const toggleItemMutation = useMutation({
    mutationFn: async ({ id, is_completed }: any) => {
      const res = await fetch('/api/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_completed }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });

  const filteredItems = items.filter((item: any) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'tasks') return item.type === 'task' && matchesSearch;
    if (activeTab === 'assignments') return item.type === 'assignment' && matchesSearch;
    if (activeTab === 'completed') return item.is_completed && matchesSearch;
    return matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title'),
      description: formData.get('description'),
      type: formData.get('type'),
      priority: formData.get('priority'),
      due_date: formData.get('due_date'),
      course_id: formData.get('course_id') ? parseInt(formData.get('course_id') as string) : null,
      status: 'pending',
    };
    addItemMutation.mutate(data);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Tasks</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Track assignments, projects, and study tasks.
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> New Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Academic Item</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="e.g. Finish History Essay" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select name="type" defaultValue="task">
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="task">Daily Task</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                      <SelectItem value="project">Project</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select name="priority" defaultValue="Medium">
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="course_id">Course</Label>
                  <Select name="course_id">
                    <SelectTrigger>
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Personal / General</SelectItem>
                      {courses.map((c: any) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due_date">Due Date</Label>
                  <Input id="due_date" name="due_date" type="datetime-local" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description & Notes</Label>
                <Textarea id="description" name="description" placeholder="Additional details..." />
              </div>
              <Button type="submit" className="w-full" disabled={addItemMutation.isPending}>
                {addItemMutation.isPending ? 'Saving...' : 'Add to List'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search tasks..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-lg" />
          ))
        ) : filteredItems.length > 0 ? (
          filteredItems.map((item: any) => (
            <Card
              key={item.id}
              className={cn(
                'group transition-all',
                item.is_completed && 'opacity-60 bg-slate-50 dark:bg-slate-900/50'
              )}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <button
                  onClick={() =>
                    toggleItemMutation.mutate({ id: item.id, is_completed: !item.is_completed })
                  }
                  className="flex-shrink-0"
                >
                  {item.is_completed ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  ) : (
                    <div className="h-6 w-6 rounded-full border-2 border-slate-300 dark:border-slate-700 hover:border-blue-500 transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3
                      className={cn('font-semibold truncate', item.is_completed && 'line-through')}
                    >
                      {item.title}
                    </h3>
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px] uppercase font-bold',
                        item.priority === 'Urgent'
                          ? 'text-red-500 border-red-200'
                          : item.priority === 'High'
                            ? 'text-orange-500 border-orange-200'
                            : 'text-blue-500 border-blue-200'
                      )}
                    >
                      {item.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-medium">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.course_color || '#94a3b8' }}
                      />
                      {item.course_name || 'General'}
                    </span>
                    {item.due_date && (
                      <span
                        className={cn(
                          'flex items-center gap-1',
                          isPast(new Date(item.due_date)) &&
                            !item.is_completed &&
                            'text-red-500 font-bold'
                        )}
                      >
                        <Clock className="h-3 w-3" />
                        {format(new Date(item.due_date), 'MMM d, h:mm a')}
                        {isPast(new Date(item.due_date)) && !item.is_completed && ' (OVERDUE)'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <CheckSquare className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">
              No tasks found
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              You're all caught up! Enjoy your free time.
            </p>
            <Button variant="outline" onClick={() => setIsAddOpen(true)}>
              Create a New Task
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
