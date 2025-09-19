// components/modals/StudentPortfolioModal.tsx
import React from 'react';
import { Modal, Card } from '../ui';
import type { Student, Progression, ActivityChapter, Question } from '../../types';
import { MathJax } from 'better-react-mathjax';
import { CheckCircle2, XCircle, Clock } from '../icons';

interface StudentPortfolioModalProps {
  student: Student;
  activities: Record<string, ActivityChapter>;
  onClose: () => void;
  classLevel: string;
}

const FeedbackBadge: React.FC<{ feedback: string }> = ({ feedback }) => {
    const feedbackStyles: Record<string, string> = {
        'Facile': 'bg-green-100 text-green-800',
        'Moyen': 'bg-yellow-100 text-yellow-800',
        'Difficile': 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${feedbackStyles[feedback] || 'bg-gray-100 text-gray-800'}`}>
            {feedback}
        </span>
    );
};

const QuizDetail: React.FC<{
    progression: Progression;
    activity: ActivityChapter;
}> = ({ progression, activity }) => {
    // FIX: Add guard clause to prevent crash on malformed data
    if (!progression.results?.quiz) {
        return <p className="text-sm text-red-500">Données du quiz manquantes pour ce chapitre.</p>;
    }

    const { score, answers } = progression.results.quiz;

    return (
        <div>
            <div className="flex justify-between items-baseline mb-3">
                <h4 className="font-semibold text-primary-700">Quiz</h4>
                <div className="text-sm font-medium flex items-center gap-4">
                    <span>Score: <span className="font-bold text-lg">{score.toFixed(0)}%</span></span>
                    {progression.results.durationSeconds && (
                        <span className="text-gray-500 flex items-center">
                           <Clock className="h-4 w-4 inline mr-1.5" />
                           {Math.floor(progression.results.durationSeconds / 60)}m {Math.round(progression.results.durationSeconds % 60)}s
                        </span>
                    )}
                </div>
            </div>
            <div className="space-y-1">
            {activity.quiz.map((q: Question) => {
                const studentAnswerIndex = answers[q.id];
                const studentAnswer = studentAnswerIndex !== undefined ? q.options[studentAnswerIndex] : null;
                const correctAnswer = q.options.find(opt => opt.isCorrect);
                const isCorrect = studentAnswer?.isCorrect === true;

                return (
                    <div key={q.id} className="text-sm border-t border-gray-100 py-3">
                        <p className="font-medium text-gray-800">{q.question}</p>
                        <div className="mt-2 space-y-1.5">
                            <div className={`flex items-start p-2 rounded-md ${isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                                 {isCorrect 
                                    ? <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /> 
                                    : <XCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                                }
                                <div className="flex-grow">
                                    <span className="font-medium text-gray-700">Votre réponse : </span>
                                    <span className={isCorrect ? 'text-green-800' : 'text-red-800'}>
                                        {studentAnswer?.text || <i>(pas de réponse)</i>}
                                    </span>
                                </div>
                            </div>
                            {!isCorrect && correctAnswer && (
                                 <div className="flex items-start p-2 rounded-md bg-green-50">
                                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /> 
                                    <div className="flex-grow">
                                         <span className="font-medium text-gray-700">Réponse correcte : </span>
                                         <span className="text-green-800">{correctAnswer.text}</span>
                                    </div>
                                 </div>
                            )}
                        </div>
                    </div>
                );
            })}
            </div>
        </div>
    )
}


const ExerciseFeedbackDetail: React.FC<{
    progression: Progression;
    activity: ActivityChapter;
}> = ({ progression, activity}) => {
    const feedbackEntries = Object.entries(progression.results.exercisesFeedback);
    if (feedbackEntries.length === 0) return null;

    return (
        <div>
            <h4 className="font-semibold text-primary-700 mb-3">Feedback Exercices</h4>
            <div className="space-y-2">
                {feedbackEntries.map(([exId, feedback]) => {
                    const exercise = activity.exercises.find(e => e.id === exId);
                    return (
                        <div key={exId} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-md">
                            <p className="text-gray-700">{exercise?.title || exId}</p>
                            <FeedbackBadge feedback={feedback} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}


export const StudentPortfolioModal: React.FC<StudentPortfolioModalProps> = ({ student, activities, onClose, classLevel }) => {
  if (!student) return null;

  return (
    <Modal isOpen={true} onClose={onClose} title={`Portfolio de ${student.name}`} size="xl">
        <div className="space-y-6 max-h-[80vh] overflow-y-auto -mr-6 pr-6">
            <p className="text-base text-gray-500 -mt-2 mb-4 font-medium">{classLevel}</p>
            <MathJax>
                {student.progressions.length > 0 ? (
                    student.progressions.map(prog => {
                        const activity = activities[prog.chapterId];
                        // FIX: Add guard clause for missing activity data
                        if (!activity) {
                           return (
                             <Card key={prog.timestamp} className="p-4">
                                <h3 className="font-bold font-serif text-lg text-red-600">{prog.chapter}</h3>
                                <p className="text-sm text-red-500 mt-2">Les données de l'activité correspondante sont introuvables.</p>
                             </Card>
                           )
                        }
                        return (
                            <Card key={prog.timestamp}>
                                <div className="p-4 border-b bg-gray-50">
                                    <h3 className="font-bold font-serif text-lg text-gray-800">{prog.chapter}</h3>
                                    <p className="text-xs text-gray-500 mt-1">Soumis le {new Date(prog.timestamp).toLocaleDateString('fr-FR')}</p>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="space-y-4">
                                        <QuizDetail progression={prog} activity={activity} />
                                    </div>
                                    <div className="space-y-4">
                                        <ExerciseFeedbackDetail progression={prog} activity={activity} />
                                    </div>
                                </div>
                            </Card>
                        )
                    })
                ) : (
                    <p>Aucune progression soumise pour cet élève.</p>
                )}
            </MathJax>
        </div>
    </Modal>
  );
};