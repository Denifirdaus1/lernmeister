import { SessionRunner } from './_components/session-runner';

type Props = { params: { sessionId: string } };

export default function SessionPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl py-6">
      <SessionRunner sessionId={params.sessionId} />
    </div>
  );
}
