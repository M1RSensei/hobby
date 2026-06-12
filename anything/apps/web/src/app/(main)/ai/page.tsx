'use client';

import React from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Lightbulb,
  Zap,
  Calendar,
  AlertCircle,
  Brain,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import useHandleStreamResponse from '@/utils/useHandleStreamResponse';

export default function AiPage() {
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<any[]>([]);
  const [streamingContent, setStreamingContent] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: () => fetch('/api/courses').then((res) => res.json()),
  });
  const { data: exams } = useQuery({
    queryKey: ['exams'],
    queryFn: () => fetch('/api/exams').then((res) => res.json()),
  });
  const { data: items } = useQuery({
    queryKey: ['items'],
    queryFn: () => fetch('/api/items').then((res) => res.json()),
  });

  const handleFinish = React.useCallback((content: string) => {
    setMessages((prev) => [...prev, { role: 'assistant', content }]);
    setStreamingContent('');
    setIsTyping(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({
    onChunk: setStreamingContent,
    onFinish: handleFinish,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const context = `
        Current User Data Context:
        - Courses: ${JSON.stringify(courses)}
        - Exams: ${JSON.stringify(exams)}
        - Tasks/Assignments: ${JSON.stringify(items)}
        
        Instruction: You are UniMaster AI, a helpful academic assistant. Use the data above to help the student.
      `;

      const response = await fetch('/integrations/google-gemini-2-5-pro/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: context }, ...messages, userMessage],
          stream: true,
        }),
      });

      if (!response.ok) throw new Error('AI failed to respond');
      handleStreamResponse(response);
    } catch (error) {
      console.error(error);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "I'm sorry, I encountered an error. Please try again later.",
        },
      ]);
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Academic Assistant</h1>
            <p className="text-slate-500 dark:text-slate-400">
              Personalized study plans, schedule optimization, and academic tips.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 min-h-0">
        {/* Chat Area */}
        <Card className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center py-20 space-y-6 max-w-md mx-auto">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-sm inline-block">
                    <Bot className="h-12 w-12 text-blue-600" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold">Hello! I'm UniMaster AI</h3>
                    <p className="text-slate-500 text-sm">
                      I can help you prioritize your tasks, suggest study schedules, or analyze your
                      upcoming exam load. How can I help you today?
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-left">
                    <SuggestionButton
                      icon={<Calendar className="h-4 w-4" />}
                      text="What should my priorities be this week?"
                      onClick={() =>
                        setInput(
                          'What should my priorities be this week based on my upcoming exams and assignments?'
                        )
                      }
                    />
                    <SuggestionButton
                      icon={<Zap className="h-4 w-4" />}
                      text="Create a study plan for my next exam"
                      onClick={() =>
                        setInput(
                          'Can you create a personalized study schedule for my upcoming exams?'
                        )
                      }
                    />
                    <SuggestionButton
                      icon={<Brain className="h-4 w-4" />}
                      text="How can I improve my productivity?"
                      onClick={() =>
                        setInput('Give me some productivity tips tailored to my current workload.')
                      }
                    />
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    'flex gap-4 max-w-2xl',
                    m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                      m.role === 'user' ? 'bg-slate-200 dark:bg-slate-800' : 'bg-blue-600'
                    )}
                  >
                    {m.role === 'user' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4 text-white" />
                    )}
                  </div>
                  <div
                    className={cn(
                      'p-4 rounded-2xl text-sm leading-relaxed',
                      m.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800'
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {(streamingContent || isTyping) && (
                <div className="flex gap-4 max-w-2xl">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="p-4 rounded-2xl text-sm bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800">
                    {streamingContent || <span className="animate-pulse">Typing...</span>}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                placeholder="Ask your AI assistant anything..."
                className="flex-1 h-12 bg-slate-50 dark:bg-slate-900"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isTyping}
              />
              <Button
                type="submit"
                size="icon"
                className="h-12 w-12 rounded-xl"
                disabled={isTyping}
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </Card>

        {/* AI Insights Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                AI Smart Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <InsightItem
                icon={<AlertCircle className="h-4 w-4 text-red-500" />}
                text="Overload Alert: Next week has 3 assignments due."
              />
              <InsightItem
                icon={<Clock className="h-4 w-4 text-blue-500" />}
                text="Peak Productivity: You focus best between 10 AM - 12 PM."
              />
              <InsightItem
                icon={<Zap className="h-4 w-4 text-amber-500" />}
                text="Study Tip: Use Active Recall for your Biology midterm."
              />
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Study Plan
              </h3>
              <p className="text-xs text-indigo-100">
                Ready to boost your performance? Let me generate a week of optimized study sessions
                based on your goals.
              </p>
              <Button variant="secondary" className="w-full text-indigo-600 font-bold">
                Generate Plan
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SuggestionButton({ icon, text, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm hover:border-blue-500 hover:text-blue-600 transition-all text-left"
    >
      <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">{icon}</div>
      <span className="flex-1">{text}</span>
    </button>
  );
}

function InsightItem({ icon, text }: any) {
  return (
    <div className="flex items-start gap-3 text-xs leading-relaxed">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <p className="text-slate-600 dark:text-slate-400">{text}</p>
    </div>
  );
}
