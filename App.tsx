import React, { useState, useMemo, useCallback, ReactNode } from 'react';
import { MathJax } from 'better-react-mathjax';

import { useAppStore } from './hooks/useAppStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ImportModal } from './components/modals/ImportModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { StudentPortfolioModal } from './components/modals/StudentPortfolioModal';
import { ActivityViewerModal } from './components/modals/ActivityViewerModal';
import { ImportStatusModal } from './components/modals/ImportStatusModal';
import { Button, Card } from './components/ui';
import { getChapterId, getStudentId, readFileAsText, downloadJSON, normalizeClassLevel } from './utils';
import { getChapterStats } from './services/analysisService';
import type { 
    ActivityChapter, 
    Student, 
    Progression, 
    Database,
    ChapterStats,
    ClassData,
    ClassLevel
} from './types';
import { Eye, Trash2, Clock, BookOpen, Users } from './components/icons';

type ModalState =
  | { type: 'none' }
  | { type: 'importActivity' }
  | { type: 'importProgression' }
  | { type: 'settings'; initialTab: 'data' | 'help' | 'danger' }
  | { type: 'viewActivity'; activity: ActivityChapter }
  | { type: 'viewStudent'; student: Student };

type ImportStatus = { successes: string[]; failures: string[] };

const StatCard: React.FC<{title: string, value: string, icon?: ReactNode}> = ({ title, value, icon }) => (
    <div className="bg-white p-3 rounded-lg border">
        <div className="flex items-center justify-between">
            <p className="text-gray-500">{title}</p>
            {icon}
        </div>
        <p className="text-2xl font-semibold text-gray-800 mt-1">{value}</p>
    </div>
);

const FeedbackBar: React.FC<{
    feedbackCounts: { Facile: number; Moyen: number; Difficile: number; };
    total: number;
}> = ({ feedbackCounts, total }) => {
    if (total === 0) return null;

    const easyPct = (feedbackCounts.Facile / total) * 100;
    const mediumPct = (feedbackCounts.Moyen / total) * 100;
    const hardPct = (feedbackCounts.Difficile / total) * 100;

    return (
        <div className="w-full flex rounded-full h-5 bg-gray-200 overflow-hidden text-xs font-medium text-white" title={`Facile: ${feedbackCounts.Facile}, Moyen: ${feedbackCounts.Moyen}, Difficile: ${feedbackCounts.Difficile}`}>
            <div style={{ width: `${easyPct}%` }} className="bg-green-500 flex items-center justify-center">
                {easyPct > 10 ? feedbackCounts.Facile : ''}
            </div>
            <div style={{ width: `${mediumPct}%` }} className="bg-yellow-500 flex items-center justify-center">
                {mediumPct > 10 ? feedbackCounts.Moyen : ''}
            </div>
            <div style={{ width: `${hardPct}%` }} className="bg-red-500 flex items-center justify-center">
                {hardPct > 10 ? feedbackCounts.Difficile : ''}
            </div>
        </div>
    );
};

const ClassSummary: React.FC<{ classData: ClassData }> = ({ classData }) => {
    const totalStudents = Object.keys(classData.students).length;
    const totalActivities = Object.keys(classData.activities).length;

    const { 
        participationsCount,
        overallAverageScore,
        bestChapter,
        worstChapter
    } = useMemo(() => {
        let totalScoreSum = 0;
        let participationsCount = 0;
        const chapterPerformances: { chapter: string, score: number }[] = [];

        Object.values(classData.activities).forEach(activity => {
            const stats = getChapterStats(activity, classData);
            if (stats && stats.totalAttempts > 0) {
                totalScoreSum += stats.averageScore * stats.totalAttempts; 
                participationsCount += stats.totalAttempts;
                chapterPerformances.push({
                    chapter: activity.chapter,
                    score: stats.averageScore,
                });
            }
        });
        
        const overallAverageScore = participationsCount > 0 ? totalScoreSum / participationsCount : 0;
        const bestChapter = chapterPerformances.length > 1 ? [...chapterPerformances].sort((a, b) => b.score - a.score)[0] : null;
        const worstChapter = chapterPerformances.length > 1 ? [...chapterPerformances].sort((a, b) => a.score - b.score)[0] : null;

        return { participationsCount, overallAverageScore, bestChapter, worstChapter };
    }, [classData]);

    return (
        <Card>
            <div className="p-4 bg-gray-50 border-b">
                <h3 className="font-bold font-serif text-lg text-gray-800">Résumé de la Classe</h3>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard title="Nombre d'élèves" value={totalStudents.toString()} icon={<Users className="h-5 w-5 text-gray-400" />} />
                <StatCard title="Nombre d'activités" value={totalActivities.toString()} icon={<BookOpen className="h-5 w-5 text-gray-400" />} />
                <StatCard title="Score Moyen Global" value={`${overallAverageScore.toFixed(1)}%`} />
                {bestChapter && <StatCard title="Meilleur Chapitre" value={`${bestChapter.chapter} (${bestChapter.score.toFixed(1)}%)`} />}
                {worstChapter && <StatCard title="Point à améliorer" value={`${worstChapter.chapter} (${worstChapter.score.toFixed(1)}%)`} />}
                {participationsCount > 0 && <StatCard title="Participations Totales" value={participationsCount.toString()} />}
            </div>
        </Card>
    );
};

const QuizStatsTable: React.FC<{ stats: ChapterStats }> = ({ stats }) => (
    <MathJax>
        <div>
            <h4 className="font-semibold text-gray-600 mb-3">Détails du Quiz</h4>
            <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 text-left font-medium text-gray-500">Question</th>
                            <th className="px-4 py-2 text-right font-medium text-gray-500 w-32">Taux de réussite</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {stats.quizStats.filter(qs => qs.attempts > 0).map(qs => (
                            <tr key={qs.questionId} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-700">
                                    {qs.questionText}
                                </td>
                                <td className="px-4 py-3 text-right text-gray-800 font-semibold">{qs.successRate.toFixed(1)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </MathJax>
);

const ExerciseStatsTable: React.FC<{ stats: ChapterStats }> = ({ stats }) => (
    <div>
        <h4 className="font-semibold text-gray-600 mb-3">Feedback sur les Exercices</h4>
        <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-2 text-left font-medium text-gray-500">Exercice</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-500 w-1/2">Feedback des élèves</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {stats.exerciseStats.filter(es => es.totalFeedback > 0).map(es => (
                        <tr key={es.exerciseId} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-gray-700 align-middle">
                                {es.exerciseTitle}
                                {stats.mostDifficultExercise?.exerciseId === es.exerciseId && <span className="block mt-1 text-xs font-semibold bg-red-100 text-red-800 px-2 py-0.5 rounded-full w-fit">Le plus difficile</span>}
                            </td>
                            <td className="px-4 py-3 align-middle">
                                <FeedbackBar feedbackCounts={es.feedbackCounts} total={es.totalFeedback} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const DashboardView: React.FC<{ 
    activities: Record<string, ActivityChapter>;
    classData: ClassData;
}> = ({ activities, classData }) => {
    const chapterStats = useMemo(() => {
        return Object.values(activities).map(activity => {
            const stats = getChapterStats(activity, classData);
            return { activity, stats };
        }).sort((a,b) => a.activity.chapter.localeCompare(b.activity.chapter));
    }, [activities, classData]);

    if (Object.keys(activities).length === 0) {
        return <div className="p-8 text-center text-gray-500">Aucune activité n'a été ajoutée pour cette classe. Commencez par importer une activité.</div>;
    }

    return (
        <div className="p-6 space-y-6">
            <ClassSummary classData={classData} />
            {chapterStats.map(({ activity, stats }) => (
                <Card key={activity.chapter} className="overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b">
                        <h3 className="font-bold font-serif text-lg text-gray-800">{activity.chapter}</h3>
                    </div>
                    {stats && stats.totalAttempts > 0 ? (
                        <div className="p-4 space-y-6">
                            <div>
                                <h4 className="font-semibold text-gray-600 mb-2">Statistiques Générales</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                    <StatCard title="Participations" value={stats.totalAttempts.toString()} />
                                    <StatCard title="Score Moyen" value={`${stats.averageScore.toFixed(1)}%`} />
                                    <StatCard title="Durée Moyenne" value={`${Math.floor(stats.averageDuration / 60)}m ${Math.round(stats.averageDuration % 60)}s`} icon={<Clock className="h-5 w-5 text-gray-400" />} />
                                </div>
                            </div>
                            
                            <QuizStatsTable stats={stats} />

                            {stats.exerciseStats.some(ex => ex.totalFeedback > 0) && (
                                <ExerciseStatsTable stats={stats} />
                            )}
                        </div>
                    ) : (
                        <p className="p-4 text-sm text-gray-500">Aucune progression soumise pour ce chapitre.</p>
                    )}
                </Card>
            ))}
        </div>
    );
};

const ActivitiesView: React.FC<{
    activities: Record<string, ActivityChapter>;
    onView: (activity: ActivityChapter) => void;
    onDelete: (chapterId: string) => void;
}> = ({ activities, onView, onDelete }) => {
    const activityList = Object.entries(activities);
    if (activityList.length === 0) {
         return <div className="p-8 text-center text-gray-500">Aucune activité n'a été ajoutée. Cliquez sur "Importer Activité" pour commencer.</div>;
    }

    return (
        <div className="p-6">
            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Chapitre</th>
                                <th scope="col" className="px-6 py-3">Niveau</th>
                                <th scope="col" className="px-6 py-3 text-center">Quiz</th>
                                <th scope="col" className="px-6 py-3 text-center">Exercices</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {activityList.map(([chapterId, activity]) => (
                                <tr key={chapterId} className="bg-white border-b hover:bg-gray-50">
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{activity.chapter}</th>
                                    <td className="px-6 py-4">{activity.level}</td>
                                    <td className="px-6 py-4 text-center">{activity.quiz.length}</td>
                                    <td className="px-6 py-4 text-center">{activity.exercises.length}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex gap-2 justify-end">
                                            <Button size="sm" variant="secondary" onClick={() => onView(activity)} aria-label="Voir"><Eye className="h-4 w-4" /></Button>
                                            <Button size="sm" variant="danger" onClick={() => { if(window.confirm(`Voulez-vous vraiment supprimer l'activité "${activity.chapter}" ?`)) onDelete(chapterId) }} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const StudentsView: React.FC<{
    students: Record<string, Student>;
    onView: (student: Student) => void;
    onDelete: (studentId: string) => void;
}> = ({ students, onView, onDelete }) => {
    const studentList = Object.entries(students).sort(([, a], [, b]) => a.name.localeCompare(b.name));
    if (studentList.length === 0) {
        return <div className="p-8 text-center text-gray-500">Aucun élève n'a été ajouté. Importez une progression pour ajouter un élève.</div>;
    }

    return (
        <div className="p-6">
            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Nom de l'élève</th>
                                <th scope="col" className="px-6 py-3 text-center">Progressions Soumises</th>
                                <th scope="col" className="px-6 py-3">Dernière Activité</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {studentList.map(([studentId, student]) => {
                                 const lastProgression = student.progressions[0]; // they are sorted by timestamp
                                 return (
                                    <tr key={studentId} className="bg-white border-b hover:bg-gray-50">
                                        <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{student.name}</th>
                                        <td className="px-6 py-4 text-center">{student.progressions.length}</td>
                                        <td className="px-6 py-4">{lastProgression ? `${lastProgression.chapter} (le ${new Date(lastProgression.timestamp).toLocaleDateString()})` : 'N/A'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex gap-2 justify-end">
                                                <Button size="sm" variant="secondary" onClick={() => onView(student)} aria-label="Voir Portfolio"><Eye className="h-4 w-4" /></Button>
                                                <Button size="sm" variant="danger" onClick={() => { if(window.confirm(`Voulez-vous vraiment supprimer l'élève "${student.name}" et toutes ses progressions ?`)) onDelete(studentId) }} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};


const App = () => {
    const { state, actions, isInitialized } = useAppStore();
    const [modal, setModal] = useState<ModalState>({ type: 'none' });
    const [importStatus, setImportStatus] = useState<ImportStatus | null>(null);

    const handleImportActivities = useCallback(async (files: FileList) => {
        const successes: string[] = [];
        const failures: string[] = [];
        const newClasses = new Set<string>();

        for (const file of Array.from(files)) {
            try {
                const content = await readFileAsText(file);
                const data = JSON.parse(content);

                const levelString = (data as any).level || (data as any).class;
                const classLevel = normalizeClassLevel(levelString);

                if (classLevel && data.chapter && data.quiz && data.exercises) {
                    const chapterId = getChapterId(data.chapter);
                    if (!state.db[classLevel]) {
                        newClasses.add(classLevel);
                    }
                    actions.addActivity(classLevel, chapterId, { ...data, level: classLevel });
                    successes.push(`Activité "${data.chapter}" importée dans la classe "${classLevel}".`);
                } else {
                    failures.push(`Le fichier "${file.name}" a un format invalide ou un niveau de classe non reconnu.`);
                }
            } catch (error) {
                console.error("Error importing activity:", error);
                failures.push(`Erreur lors de l'importation du fichier "${file.name}".`);
            }
        }
        setModal({ type: 'none' });
        if (newClasses.size > 0) {
            successes.unshift(`Nouvelles classes créées : ${Array.from(newClasses).join(', ')}.`);
        }
        setImportStatus({ successes, failures });
    }, [actions, state.db]);

    const handleImportProgressions = useCallback(async (files: FileList) => {
        const successes: string[] = [];
        const failures: string[] = [];
        const newClasses = new Set<string>();

        for (const file of Array.from(files)) {
            try {
                const content = await readFileAsText(file);
                const data = JSON.parse(content);
                const progressionsToProcess = data.results ? [data] : data;

                for (const progData of progressionsToProcess) {
                    const { studentName, studentLevel, timestamp } = progData;
                    const results = progData.results;
                    const classLevel = normalizeClassLevel(studentLevel);

                    if (studentName && classLevel && results) {
                        const studentId = getStudentId(studentName);
                        const chapterResults = Array.isArray(results) ? results : [results];

                        const newProgressions: Progression[] = chapterResults.map((r: any) => ({
                            chapterId: getChapterId(r.chapter),
                            chapter: r.chapter,
                            timestamp: timestamp || Date.now(),
                            results: {
                                quiz: r.quiz,
                                exercisesFeedback: r.exercisesFeedback,
                                durationSeconds: r.durationSeconds,
                            },
                        }));
                        
                        if (!state.db[classLevel]) {
                            newClasses.add(classLevel);
                        }
                        actions.updateProgressions(classLevel, studentId, studentName, newProgressions);
                        successes.push(`Progression pour "${studentName}" importée dans la classe "${classLevel}".`);
                    } else {
                        failures.push(`Données de progression invalides ou niveau de classe non reconnu dans "${file.name}".`);
                    }
                }
            } catch (error) {
                console.error("Error importing progression:", error);
                failures.push(`Erreur lors de l'importation du fichier "${file.name}".`);
            }
        }
        setModal({ type: 'none' });
        if (newClasses.size > 0) {
            successes.unshift(`Nouvelles classes créées : ${Array.from(newClasses).join(', ')}.`);
        }
        setImportStatus({ successes, failures });
    }, [actions, state.db]);
    
    const handleExportData = useCallback(() => {
        downloadJSON(state.db, `pedago_ai_backup_${new Date().toISOString().split('T')[0]}.json`);
    }, [state.db]);

    const handleImportData = useCallback(async (file: File) => {
        if (window.confirm("L'importation d'une sauvegarde écrasera toutes les données actuelles. Continuer ?")) {
            try {
                const content = await readFileAsText(file);
                const newDb: Database = JSON.parse(content);
                actions.loadBackup(newDb);
                alert("Données importées avec succès !");
            } catch (error) {
                console.error("Error importing backup:", error);
                alert("Erreur lors de l'importation de la sauvegarde. Le fichier est peut-être corrompu.");
            }
        }
        setModal({ type: 'none' });
    }, [actions]);

    const currentClassData = useMemo(() => state.db[state.currentClassId] || { activities: {}, students: {} }, [state.db, state.currentClassId]);
    const availableClasses = useMemo(() => Object.keys(state.db).sort(), [state.db]);

    if (!isInitialized) {
        return <div className="flex h-screen items-center justify-center">Chargement...</div>;
    }

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar 
                currentView={state.currentView} 
                onNavigate={actions.changeView} 
                onShowSettingsModal={() => setModal({ type: 'settings', initialTab: 'data' })}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header 
                    currentClassId={state.currentClassId}
                    availableClasses={availableClasses}
                    onChangeClass={actions.changeClass}
                    onShowImportActivityModal={() => setModal({ type: 'importActivity' })}
                    onShowImportProgressionModal={() => setModal({ type: 'importProgression' })}
                />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
                    {state.currentView === 'dashboard' && <DashboardView activities={currentClassData.activities} classData={currentClassData} />}
                    {state.currentView === 'activities' && <ActivitiesView activities={currentClassData.activities} onView={(activity) => setModal({type: 'viewActivity', activity})} onDelete={actions.deleteActivity} />}
                    {state.currentView === 'students' && <StudentsView students={currentClassData.students} onView={(student) => setModal({type: 'viewStudent', student})} onDelete={actions.deleteStudent} />}
                </main>
            </div>

            {/* Modals */}
            {importStatus && (
                <ImportStatusModal status={importStatus} onClose={() => setImportStatus(null)} />
            )}
            {(modal.type === 'importActivity' || modal.type === 'importProgression') && (
                <ImportModal 
                    title={modal.type === 'importActivity' ? "Importer des Activités" : "Importer des Progressions"}
                    onImport={modal.type === 'importActivity' ? handleImportActivities : handleImportProgressions}
                    onClose={() => setModal({ type: 'none' })}
                />
            )}
            {modal.type === 'settings' && (
                <SettingsModal 
                    initialTab={modal.initialTab}
                    onClose={() => setModal({ type: 'none' })}
                    onExport={handleExportData}
                    onImport={handleImportData}
                    onReset={() => { actions.resetDb(); setModal({ type: 'none' }); }}
                />
            )}
            {modal.type === 'viewActivity' && (
                <ActivityViewerModal
                    activity={modal.activity}
                    onClose={() => setModal({ type: 'none' })}
                />
            )}
            {modal.type === 'viewStudent' && (
                <StudentPortfolioModal
                    student={modal.student}
                    activities={currentClassData.activities}
                    classLevel={state.currentClassId}
                    onClose={() => setModal({ type: 'none' })}
                />
            )}
        </div>
    );
};

export default App;