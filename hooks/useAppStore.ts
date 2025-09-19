import { useState, useEffect, useCallback, useMemo } from 'react';
import type { AppState, ClassLevel, View, Database, ActivityChapter, Progression, Student } from '../types';
import { DB_KEY, LAST_CLASS_KEY } from '../constants';

type Action =
  | { type: 'INIT'; payload: AppState }
  | { type: 'CHANGE_CLASS'; payload: { classId: ClassLevel } }
  | { type: 'CHANGE_VIEW'; payload: { viewId: View } }
  | { type: 'ADD_ACTIVITY'; payload: { classId: ClassLevel; chapterId: string; data: ActivityChapter } }
  | { type: 'DELETE_ACTIVITY'; payload: { classId: ClassLevel; chapterId: string } }
  | { type: 'UPDATE_PROGRESSIONS'; payload: { classId: ClassLevel; studentId: string; studentName: string; progressions: Progression[] } }
  | { type: 'DELETE_STUDENT'; payload: { classId: ClassLevel; studentId: string } }
  | { type: 'LOAD_BACKUP'; payload: { newDb: Database } }
  | { type: 'RESET_DB' };

const DEFAULT_CLASS: ClassLevel = '1ère Bac Sciences Mathématiques';

const getInitialDb = (): Database => {
    return {
        [DEFAULT_CLASS]: { activities: {}, students: {} }
    };
};

const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'INIT':
      return action.payload;

    case 'CHANGE_CLASS':
      return { ...state, currentClassId: action.payload.classId, currentView: 'dashboard' };

    case 'CHANGE_VIEW':
      return { ...state, currentView: action.payload.viewId };

    case 'ADD_ACTIVITY': {
      const { classId, chapterId, data } = action.payload;
      const classData = state.db[classId] || { activities: {}, students: {} };
      return {
        ...state,
        db: {
          ...state.db,
          [classId]: {
            ...classData,
            activities: {
              ...classData.activities,
              [chapterId]: data,
            },
          },
        },
      };
    }

    case 'DELETE_ACTIVITY': {
      const { classId, chapterId } = action.payload;
      const currentClass = state.db[classId];

      const { [chapterId]: _, ...remainingActivities } = currentClass?.activities || {};
      
      const updatedStudents = Object.fromEntries(
        Object.entries(currentClass?.students || {}).map(([studentId, student]) => [
          studentId,
          {
            ...student,
            progressions: student.progressions.filter(p => p.chapterId !== chapterId),
          },
        ])
      );
      
      return {
        ...state,
        db: {
          ...state.db,
          [classId]: {
            ...currentClass,
            activities: remainingActivities,
            students: updatedStudents,
          },
        },
      };
    }

    case 'UPDATE_PROGRESSIONS': {
      const { classId, studentId, studentName, progressions } = action.payload;
      const classData = state.db[classId] || { activities: {}, students: {} };
      const currentStudent = classData.students?.[studentId] || { name: studentName, progressions: [] };
      
      const newProgressionsMap = new Map(progressions.map(p => [`${p.chapterId}-${p.timestamp}`, p]));
      const existingProgressions = currentStudent.progressions.filter(p => !newProgressionsMap.has(`${p.chapterId}-${p.timestamp}`));
      const updatedProgressions = [...existingProgressions, ...progressions].sort((a, b) => b.timestamp - a.timestamp);

      return {
        ...state,
        db: {
          ...state.db,
          [classId]: {
            ...classData,
            students: {
              ...classData.students,
              [studentId]: {
                ...currentStudent,
                name: studentName,
                progressions: updatedProgressions,
              },
            },
          },
        },
      };
    }

    case 'DELETE_STUDENT': {
        const { classId, studentId } = action.payload;
        const { [studentId]: _, ...remainingStudents } = state.db[classId]?.students || {};
        return {
          ...state,
          db: {
            ...state.db,
            [classId]: {
              ...state.db[classId],
              students: remainingStudents,
            },
          },
        };
    }

    case 'LOAD_BACKUP': {
        const newDb = action.payload.newDb;
        const newCurrentClass = Object.keys(newDb)[0] || DEFAULT_CLASS;
        if (!newDb[newCurrentClass]) {
            newDb[newCurrentClass] = { activities: {}, students: {} };
        }
        return { ...state, db: newDb, currentClassId: newCurrentClass, currentView: 'dashboard' };
    }

    case 'RESET_DB': {
        const newDb = getInitialDb();
        return { ...state, db: newDb, currentClassId: Object.keys(newDb)[0] };
    }

    default:
      return state;
  }
};

export const useAppStore = () => {
  const [state, setState] = useState<AppState>({
    db: {},
    currentClassId: DEFAULT_CLASS,
    currentView: 'dashboard',
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const savedDB = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
      const savedClass = localStorage.getItem(LAST_CLASS_KEY) as ClassLevel | null;

      let dbToUse = savedDB && typeof savedDB === 'object' && Object.keys(savedDB).length > 0 ? savedDB : getInitialDb();
      const availableClasses = Object.keys(dbToUse);
      const classToUse = savedClass && availableClasses.includes(savedClass) ? savedClass : availableClasses[0];

      const initialState: AppState = {
        db: dbToUse,
        currentClassId: classToUse,
        currentView: 'dashboard',
      };
      setState(initialState);
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
      const initialDb = getInitialDb();
      setState({
        db: initialDb,
        currentClassId: Object.keys(initialDb)[0],
        currentView: 'dashboard',
      });
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      const handler = setTimeout(() => {
        try {
          localStorage.setItem(DB_KEY, JSON.stringify(state.db));
          localStorage.setItem(LAST_CLASS_KEY, state.currentClassId);
        } catch (error) {
          console.error("Failed to save state to localStorage", error);
        }
      }, 500); // Debounce save operation by 500ms

      return () => {
        clearTimeout(handler);
      };
    }
  }, [state.db, state.currentClassId, isInitialized]);

  const dispatch = useCallback((action: Action) => {
    setState(currentState => reducer(currentState, action));
  }, []);
  
  const actions = useMemo(() => ({
    changeClass: (classId: ClassLevel) => dispatch({ type: 'CHANGE_CLASS', payload: { classId } }),
    changeView: (viewId: View) => dispatch({ type: 'CHANGE_VIEW', payload: { viewId } }),
    addActivity: (classId: ClassLevel, chapterId: string, data: ActivityChapter) => dispatch({ type: 'ADD_ACTIVITY', payload: { classId, chapterId, data } }),
    deleteActivity: (chapterId: string) => dispatch({ type: 'DELETE_ACTIVITY', payload: { classId: state.currentClassId, chapterId } }),
    updateProgressions: (classId: ClassLevel, studentId: string, studentName: string, progressions: Progression[]) => dispatch({ type: 'UPDATE_PROGRESSIONS', payload: { classId, studentId, studentName, progressions } }),
    deleteStudent: (studentId: string) => dispatch({ type: 'DELETE_STUDENT', payload: { classId: state.currentClassId, studentId } }),
    loadBackup: (newDb: Database) => dispatch({ type: 'LOAD_BACKUP', payload: { newDb } }),
    resetDb: () => dispatch({ type: 'RESET_DB' }),
  }), [dispatch, state.currentClassId]);

  return { state, actions, isInitialized };
};