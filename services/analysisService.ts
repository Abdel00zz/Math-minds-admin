// services/analysisService.ts
// FIX: Updated imports to use centralized types from types.ts after moving interface definitions.
import type { ClassData, ActivityChapter, ChapterStats, QuizQuestionStat, ExerciseFeedbackStat } from '../types';

const getInitialChapterStats = (activity: ActivityChapter): Omit<ChapterStats, 'totalAttempts' | 'averageScore' | 'averageDuration' | 'easiestQuestion' | 'hardestQuestion' | 'mostDifficultExercise'> => ({
    quizStats: activity.quiz.map(q => ({
        questionId: q.id,
        questionText: q.question,
        attempts: 0,
        correct: 0,
        successRate: 0,
    })),
    exerciseStats: activity.exercises.map(ex => ({
        exerciseId: ex.id,
        exerciseTitle: ex.title,
        feedbackCounts: { 'Facile': 0, 'Moyen': 0, 'Difficile': 0 },
        totalFeedback: 0,
    }))
});

export const getChapterStats = (activity: ActivityChapter, classData: ClassData): ChapterStats | null => {
    if (!activity) return null;

    const stats = getInitialChapterStats(activity);
    let totalAttempts = 0;
    let totalScore = 0;
    let totalDuration = 0;
    let durationCount = 0;
    
    Object.values(classData.students).forEach(student => {
        student.progressions.forEach(progression => {
            // FIX: Robustness - ensure progression has quiz data before processing.
            if (progression.chapterId === getChapterId(activity.chapter) && progression.results?.quiz) {
                totalAttempts++;
                totalScore += progression.results.quiz.score;

                if (progression.results.durationSeconds) {
                    totalDuration += progression.results.durationSeconds;
                    durationCount++;
                }

                // Process Quiz Stats
                activity.quiz.forEach(q => {
                    const questionStat = stats.quizStats.find(qs => qs.questionId === q.id);
                    if (questionStat && progression.results.quiz.answers.hasOwnProperty(q.id)) {
                        questionStat.attempts++;
                        const studentAnswerIndex = progression.results.quiz.answers[q.id];
                        if (q.options[studentAnswerIndex]?.isCorrect) {
                            questionStat.correct++;
                        }
                    }
                });

                // Process Exercise Feedback
                Object.entries(progression.results.exercisesFeedback).forEach(([exerciseId, feedback]) => {
                    const exerciseStat = stats.exerciseStats.find(es => es.exerciseId === exerciseId);
                    if (exerciseStat && (feedback === 'Facile' || feedback === 'Moyen' || feedback === 'Difficile')) {
                        exerciseStat.feedbackCounts[feedback]++;
                        exerciseStat.totalFeedback++;
                    }
                });
            }
        });
    });

    stats.quizStats.forEach(qs => {
        qs.successRate = qs.attempts > 0 ? (qs.correct / qs.attempts) * 100 : 0;
    });

    const validQuizStats = stats.quizStats.filter(qs => qs.attempts > 0);
    const easiestQuestion = [...validQuizStats].sort((a, b) => b.successRate - a.successRate)[0] || null;
    const hardestQuestion = [...validQuizStats].sort((a, b) => a.successRate - b.successRate)[0] || null;
    
    const mostDifficultExercise = [...stats.exerciseStats]
        .filter(es => es.totalFeedback > 0)
        .sort((a, b) => b.feedbackCounts.Difficile - a.feedbackCounts.Difficile)[0] || null;


    return {
        totalAttempts,
        averageScore: totalAttempts > 0 ? totalScore / totalAttempts : 0,
        averageDuration: durationCount > 0 ? totalDuration / durationCount : 0,
        easiestQuestion,
        hardestQuestion,
        mostDifficultExercise,
        ...stats,
    };
};

// Simple utility, as it was in the original structure
export const getChapterId = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
