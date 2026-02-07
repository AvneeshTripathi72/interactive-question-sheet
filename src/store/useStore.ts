import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { arrayMove } from '@dnd-kit/sortable';
import type { SheetState, Topic, SubTopic, Question, Difficulty } from '../types';

const API_URL = import.meta.env.VITE_API_URL;

interface ApiQuestion {
  topic: string;
  subTopic: string | null;
  title: string;
  resource?: string; 
  questionId: {
    _id: string;
    description: string;
    difficulty: string; 
    name: string;
    problemUrl: string;
    platform: string;
  };
  isSolved: boolean;
}

interface ApiResponse {
  data: {
    sheet: {
      config: {
        topicOrder: string[];
      };
    };
    questions: ApiQuestion[];
  };
}

export const useStore = create<SheetState>()(
  persist(
    (set, get) => ({
      topics: [],
      isLoading: false,
      error: null,
      
      streak: 0,
      startDate: new Date().toISOString(),
      lastActiveDate: new Date().toISOString(),
      studySessions: 0,
      dailyPlan: '',

      fetchQuestions: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(API_URL);
          const data: ApiResponse = await response.json();
          
          const topicOrder = data.data.sheet.config.topicOrder;
          const questions = data.data.questions;

          const newTopics: Topic[] = topicOrder.map((topicTitle) => {
            const topicQuestions = questions.filter((q) => q.topic === topicTitle);
            
            const subTopicsMap: Record<string, Question[]> = {};
            
            topicQuestions.forEach((q) => {
               const subTopicName = q.subTopic || "Problems"; 
               if (!subTopicsMap[subTopicName]) {
                 subTopicsMap[subTopicName] = [];
               }
               
               subTopicsMap[subTopicName].push({
                 id: q.questionId?._id || uuidv4(),
                 title: q.title || q.questionId.name,
                 link: q.questionId?.problemUrl,
                 practiceLink: q.questionId?.problemUrl,
                 resourceLink: q.resource,
                 difficulty: (q.questionId?.difficulty as Difficulty) || 'Medium',
                 completed: q.isSolved,
                 revision: false,
                 notes: '',
               });
            });


            const subTopics: SubTopic[] = Object.entries(subTopicsMap).map(([title, questions]) => ({
              id: uuidv4(),
              title,
              questions,
            }));

            return {
              id: uuidv4(),
              title: topicTitle,
              subTopics,
              isOpen: true, 
            };
          });
          
          set({ topics: newTopics, isLoading: false });

        } catch (error) {
           console.error("Failed to fetch questions:", error);
           set({ error: "Failed to load questions", isLoading: false });
        }
      },


      addTopic: (title) =>
        set((state) => ({
          topics: [{ id: uuidv4(), title, subTopics: [], isOpen: true }, ...state.topics],
        })),
      updateTopic: (id, title) =>
        set((state) => ({
          topics: state.topics.map((t) => (t.id === id ? { ...t, title } : t)),
        })),
      toggleTopic: (id) =>
        set((state) => ({
          topics: state.topics.map((t) => (t.id === id ? { ...t, isOpen: !t.isOpen } : t)),
        })),
      expandAllTopics: () =>
        set((state) => ({
          topics: state.topics.map((t) => ({ ...t, isOpen: true })),
        })),
      collapseAllTopics: () =>
        set((state) => ({
          topics: state.topics.map((t) => ({ ...t, isOpen: false })),
        })),
      deleteTopic: (id) =>
        set((state) => ({
          topics: state.topics.filter((t) => t.id !== id),
        })),
      reorderTopics: (activeId, overId) =>
        set((state) => {
          const oldIndex = state.topics.findIndex((t) => t.id === activeId);
          const newIndex = state.topics.findIndex((t) => t.id === overId);
          return { topics: arrayMove(state.topics, oldIndex, newIndex) };
        }),

      addSubTopic: (topicId, title) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: [...t.subTopics, { id: uuidv4(), title, questions: [] }],
                }
              : t
          ),
        })),
      updateSubTopic: (topicId, subTopicId, title) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: t.subTopics.map((s) =>
                    s.id === subTopicId ? { ...s, title } : s
                  ),
                }
              : t
          ),
        })),
      deleteSubTopic: (topicId, subTopicId) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: t.subTopics.filter((s) => s.id !== subTopicId),
                }
              : t
          ),
        })),
      reorderSubTopics: (topicId, activeId, overId) =>
        set((state) => ({
          topics: state.topics.map((t) => {
            if (t.id !== topicId) return t;
            const oldIndex = t.subTopics.findIndex((s) => s.id === activeId);
            const newIndex = t.subTopics.findIndex((s) => s.id === overId);
            return { ...t, subTopics: arrayMove(t.subTopics, oldIndex, newIndex) };
          }),
        })),

      addQuestion: (topicId, subTopicId, title, link, difficulty) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: t.subTopics.map((s) =>
                    s.id === subTopicId
                      ? {
                          ...s,
                          questions: [
                            ...s.questions,
                            {
                              id: uuidv4(),
                              title,
                              link: link || '',
                              practiceLink: link || '',
                              resourceLink: '',
                              difficulty: difficulty || 'Easy',
                              completed: false,
                              notes: '',
                              revision: false,
                            },
                          ],
                        }
                      : s
                  ),
                }
              : t
          ),
        })),
      updateQuestion: (topicId, subTopicId, questionId, updates) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: t.subTopics.map((s) =>
                    s.id === subTopicId
                      ? {
                          ...s,
                          questions: s.questions.map((q) =>
                            q.id === questionId ? { ...q, ...updates } : q
                          ),
                        }
                      : s
                  ),
                }
              : t
          ),
        })),
      deleteQuestion: (topicId, subTopicId, questionId) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  subTopics: t.subTopics.map((s) =>
                    s.id === subTopicId
                      ? {
                          ...s,
                          questions: s.questions.filter((q) => q.id !== questionId),
                        }
                      : s
                  ),
                }
              : t
          ),
        })),
      reorderQuestions: (topicId, subTopicId, activeId, overId) =>
        set((state) => ({
          topics: state.topics.map((t) => {
            if (t.id !== topicId) return t;
            return {
              ...t,
              subTopics: t.subTopics.map((s) => {
                if (s.id !== subTopicId) return s;
                const oldIndex = s.questions.findIndex((q) => q.id === activeId);
                const newIndex = s.questions.findIndex((q) => q.id === overId);
                return { ...s, questions: arrayMove(s.questions, oldIndex, newIndex) };
              }),
            };
          }),
        })),

      updateStreak: () => {
        const today = new Date().toISOString().split('T')[0];
        const lastActive = get().lastActiveDate.split('T')[0];
        
        if (today !== lastActive) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastActive === yesterdayStr) {
                set((state) => ({ streak: state.streak + 1, lastActiveDate: new Date().toISOString() }));
            } else {
                set(() => ({ streak: 1, lastActiveDate: new Date().toISOString() }));
            }
        }
      },

      incrementSession: () => set((state) => ({ studySessions: state.studySessions + 1 })),
      
      updateDailyPlan: (plan: string) => set({ dailyPlan: plan }),
    }),
    {
      name: 'sheet-storage',
    }
  )
);
