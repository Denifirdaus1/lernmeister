type Props = {
  name: string | null;
  dueToday: number;
};

function getGreetingEmoji(hour: number) {
  if (hour < 12) return '☀️';
  if (hour < 17) return '📚';
  return '🌙';
}

export function Greeting({ name, dueToday }: Props) {
  const hour = new Date().getHours();
  const emoji = getGreetingEmoji(hour);
  const firstName = name?.split(' ')[0] ?? 'there';

  return (
    <div>
      <h1 className="font-head text-2xl font-bold text-foreground">
        {emoji} Hey, {firstName}!
      </h1>
      <p className="mt-1 text-sm text-text-2">
        {dueToday > 0
          ? `You have ${dueToday} flashcard${dueToday !== 1 ? 's' : ''} due today.`
          : 'All flashcards reviewed — great job!'}
      </p>
    </div>
  );
}
