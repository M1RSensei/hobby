'use client';

import React from 'react';
import { Plus, BookOpen, User, MapPin, Hash, GraduationCap, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function CoursesPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = React.useState(false);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const res = await fetch('/api/courses');
      if (!res.ok) throw new Error('Failed to fetch courses');
      return res.json();
    },
  });

  const addCourseMutation = useMutation({
    mutationFn: async (newCourse: any) => {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse),
      });
      if (!res.ok) throw new Error('Failed to add course');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setIsAddOpen(false);
      toast.success('Course added successfully!');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      instructor: formData.get('instructor'),
      credits: parseInt(formData.get('credits') as string),
      classroom: formData.get('classroom'),
      semester: formData.get('semester'),
      color: formData.get('color'),
      schedule: [], // Simplified for now
    };
    addCourseMutation.mutate(data);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">University Courses</h1>
          <p className="text-slate-500 dark:text-slate-400">
            Manage your subjects and academic schedule.
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Course Name</Label>
                <Input id="name" name="name" placeholder="e.g. Advanced Calculus" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="instructor">Instructor</Label>
                  <Input id="instructor" name="instructor" placeholder="Dr. Smith" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="credits">Credits</Label>
                  <Input id="credits" name="credits" type="number" defaultValue="3" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="classroom">Classroom</Label>
                  <Input id="classroom" name="classroom" placeholder="Room 402" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="semester">Semester</Label>
                  <Input id="semester" name="semester" placeholder="Fall 2026" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Theme Color</Label>
                <Input
                  id="color"
                  name="color"
                  type="color"
                  defaultValue="#3b82f6"
                  className="h-10 px-1"
                />
              </div>
              <Button type="submit" className="w-full" disabled={addCourseMutation.isPending}>
                {addCourseMutation.isPending ? 'Adding...' : 'Save Course'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course: any) => (
            <Card
              key={course.id}
              className="overflow-hidden hover:shadow-lg transition-shadow border-t-4"
              style={{ borderTopColor: course.color }}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl font-bold">{course.name}</CardTitle>
                  <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <BookOpen className="h-5 w-5" style={{ color: course.color }} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <User className="h-4 w-4" />
                  <span>{course.instructor || 'Not assigned'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <MapPin className="h-4 w-4" />
                  <span>{course.classroom || 'TBA'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Hash className="h-4 w-4" />
                  <span>{course.credits} Credits</span>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50 dark:bg-slate-900/50 py-3 flex justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {course.semester}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
          {courses.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="bg-slate-100 dark:bg-slate-900 p-6 rounded-full w-fit mx-auto">
                <GraduationCap className="h-12 w-12 text-slate-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No courses added yet</h3>
                <p className="text-slate-500">Start by adding your current university subjects.</p>
              </div>
              <Button onClick={() => setIsAddOpen(true)}>Add Your First Course</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
