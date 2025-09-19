import React from 'react';
import { Modal } from '../ui';
import type { ActivityChapter, Question } from '../../types';
import { MathJax } from 'better-react-mathjax';
import { CheckCircle2 } from '../icons';

interface ActivityViewerModalProps {
  activity: ActivityChapter;
  onClose: () => void;
}

const QuizQuestion: React.FC<{ question: Question; index: number }> = ({ question, index }) => {
    return (
        <div className="py-4">
            <p className="font-medium text-gray-800">{index + 1}. {question.question}</p>
            <ul className="mt-3 space-y-2 text-sm">
                {question.options.map((opt, i) => (
                    <li key={i} className={`flex items-start p-3 rounded-lg ${
                        opt.isCorrect 
                        ? 'bg-green-100 text-green-900' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                        {opt.isCorrect && <CheckCircle2 className="h-5 w-5 mr-3 text-green-600 flex-shrink-0 mt-0.5" />}
                        <span className={`${opt.isCorrect ? 'font-semibold' : ''} flex-grow`}>{opt.text}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export const ActivityViewerModal: React.FC<ActivityViewerModalProps> = ({ activity, onClose }) => {
  if (!activity) return null;

  return (
    <Modal isOpen={true} onClose={onClose} title={`Détails de l'activité : ${activity.chapter}`} size="xl">
        <div className="max-h-[80vh] overflow-y-auto -mr-6 pr-6">
            <MathJax>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8">
                    {/* Quiz Section */}
                    <div className="bg-gray-50 p-6 rounded-lg">
                        <h3 className="font-bold font-serif text-xl text-gray-800 border-b pb-2 mb-2">Quiz</h3>
                        <div className="divide-y divide-gray-200">
                            {activity.quiz.map((q, i) => <QuizQuestion key={q.id} question={q} index={i} />)}
                        </div>
                    </div>
                    
                    {/* Exercises Section */}
                    <div className="bg-gray-50 p-6 rounded-lg mt-6 lg:mt-0">
                        <h3 className="font-bold font-serif text-xl text-gray-800 border-b pb-2 mb-2">Exercices</h3>
                        <div className="divide-y divide-gray-200">
                            {activity.exercises.map((ex, index) => (
                                <div key={ex.id} className="py-4">
                                    <h4 className="font-semibold text-primary-700 text-lg">{`Exercice ${index + 1} | ${ex.title}`}</h4>
                                    <div className="prose prose-sm max-w-none mt-2 text-gray-700">{ex.statement}</div>
                                    {ex.sub_questions.length > 0 && (
                                        <ol className="mt-4 list-decimal list-inside prose prose-sm max-w-none">
                                            {ex.sub_questions.map((sq, sq_idx) => (
                                                <li key={sq_idx}>{sq.text}</li>
                                            ))}
                                        </ol>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </MathJax>
        </div>
    </Modal>
  );
};