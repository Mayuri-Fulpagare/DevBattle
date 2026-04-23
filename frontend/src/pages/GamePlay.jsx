import { useParams } from 'react-router-dom';
import QuizGame from '../components/QuizGame';
import DebugGame from '../components/DebugGame';

export default function GamePlay() {
  const { compId } = useParams();
  
  // In a real app, you'd fetch the competition type from the contract or backend using compId.
  // For the hackathon MVP, we mock the routing based on compId
  const compType = compId === '2' ? 'Debug' : 'Quiz';

  return (
    <div className="flex-grow flex flex-col pt-4">
      {compType === 'Quiz' ? <QuizGame compId={compId} /> : <DebugGame compId={compId} />}
    </div>
  );
}
