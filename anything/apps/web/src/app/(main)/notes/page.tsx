'use client';

import React from 'react';
import {
  Plus,
  Search,
  FileText,
  BookOpen,
  Clock,
  MoreVertical,
  Save,
  Trash2,
  ChevronLeft,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function NotesPage() {
  const queryClient = useQueryClient();
  const [selectedNote, setSelectedNote] = React.useState<any>(null);
  const [search, setSearch] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const res = await fetch('/api/notes');
      if (!res.ok) throw new Error('Failed to fetch notes');
      return res.json();
    },
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });

  const saveNoteMutation = useMutation({
    mutationFn: async (note: any) => {
      const method = note.id ? 'PUT' : 'POST';
      const res = await fetch('/api/notes', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setSelectedNote(data);
      setIsEditing(false);
      toast.success('Note saved!');
    },
  });

  const filteredNotes = notes.filter(
    (n: any) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    setSelectedNote({ title: 'Untitled Note', content: '', course_id: null });
    setIsEditing(true);
  };

  const handleSave = () => {
    saveNoteMutation.mutate(selectedNote);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex gap-8 animate-in fade-in duration-500">
      {/* Sidebar List */}
      <div className={cn('w-full lg:w-80 flex flex-col gap-6', selectedNote && 'hidden lg:flex')}>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <Button size="icon" onClick={handleCreate} className="rounded-full">
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search notes..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {isLoading
            ? [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-xl"
                />
              ))
            : filteredNotes.map((note: any) => (
                <Card
                  key={note.id}
                  className={cn(
                    'cursor-pointer hover:border-blue-500 transition-colors',
                    selectedNote?.id === note.id &&
                      'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
                  )}
                  onClick={() => {
                    setSelectedNote(note);
                    setIsEditing(false);
                  }}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold truncate text-sm">{note.title}</h3>
                      <Badge variant="secondary" className="text-[9px] shrink-0">
                        {note.course_name || 'General'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {note.content || 'No content yet...'}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>{format(new Date(note.updated_at), 'MMM d, h:mm a')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
          {filteredNotes.length === 0 && !isLoading && (
            <div className="text-center py-20 text-slate-400">
              <FileText className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>No notes found</p>
            </div>
          )}
        </div>
      </div>

      {/* Editor Area */}
      <div
        className={cn(
          'flex-1 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col',
          !selectedNote &&
            'hidden lg:flex items-center justify-center bg-slate-50 dark:bg-slate-900/50'
        )}
      >
        {selectedNote ? (
          <div className="h-full flex flex-col p-8 space-y-6">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedNote(null)}
                className="lg:hidden"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
              <div className="flex items-center gap-3 ml-auto">
                {isEditing ? (
                  <Button onClick={handleSave} className="gap-2 bg-blue-600 hover:bg-blue-700">
                    <Save className="h-4 w-4" /> Save Note
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setIsEditing(true)}>
                    Edit Note
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="text-red-500">
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <Input
                  className="text-3xl font-black border-none px-0 focus-visible:ring-0 placeholder:text-slate-200"
                  placeholder="Note Title"
                  value={selectedNote.title}
                  disabled={!isEditing}
                  onChange={(e) => setSelectedNote({ ...selectedNote, title: e.target.value })}
                />
                <div className="w-full md:w-48">
                  <select
                    className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
                    value={selectedNote.course_id || ''}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setSelectedNote({
                        ...selectedNote,
                        course_id: e.target.value ? parseInt(e.target.value) : null,
                      })
                    }
                  >
                    <option value="">General</option>
                    {courses.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <BookOpen className="h-4 w-4" />
                <span>
                  Last saved:{' '}
                  {selectedNote.updated_at
                    ? format(new Date(selectedNote.updated_at), 'PPPP')
                    : 'Just now'}
                </span>
              </div>
            </div>

            <Textarea
              className="flex-1 text-lg border-none focus-visible:ring-0 resize-none px-0 placeholder:text-slate-200 leading-relaxed"
              placeholder="Start writing your brilliant academic ideas..."
              value={selectedNote.content}
              disabled={!isEditing}
              onChange={(e) => setSelectedNote({ ...selectedNote, content: e.target.value })}
            />
          </div>
        ) : (
          <div className="text-center space-y-4 opacity-40">
            <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-full w-fit mx-auto">
              <FileText className="h-20 w-20 text-slate-400" />
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight">Select a note to view or edit</p>
              <p className="text-slate-500">Your brilliant ideas deserve a place to live.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
