import AIChatPanel from '@/components/ai/AIChatPanel';

export default function AIChatPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Chat</h1>
        <p className="text-muted-foreground">Ask questions about devotee data in natural language</p>
      </div>
      <AIChatPanel />
    </div>
  );
}
