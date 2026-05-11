import { BookOpen, Target, CreditCard, Zap } from 'lucide-react';

type Props = {
  totalVocab: number;
  accuracyPct: number | null;
  dueToday: number;
  sessionsDone: number;
};

type CardDef = {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent?: boolean;
};

export function StatCards({ totalVocab, accuracyPct, dueToday, sessionsDone }: Props) {
  const cards: CardDef[] = [
    {
      label: 'Total Vocab',
      value: String(totalVocab),
      sub: 'words learned',
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      label: 'Accuracy',
      value: accuracyPct !== null ? `${accuracyPct}%` : '—',
      sub: 'last 7 sessions',
      icon: <Target className="h-5 w-5" />,
      accent: accuracyPct !== null && accuracyPct >= 80,
    },
    {
      label: 'Due Today',
      value: String(dueToday),
      sub: 'flashcards',
      icon: <CreditCard className="h-5 w-5" />,
      accent: dueToday > 0,
    },
    {
      label: 'Sessions',
      value: String(sessionsDone),
      sub: 'completed',
      icon: <Zap className="h-5 w-5" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`flex flex-col gap-2 rounded-xl border p-4 ${
            card.accent
              ? 'border-primary/20 bg-primary/5'
              : 'border-border bg-surface'
          }`}
        >
          <span className="text-text-3">{card.icon}</span>
          <div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-xs text-text-3">{card.label}</p>
            <p className="text-[10px] text-text-3">{card.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
