export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Question {
  id: string;
  title: string;
  link?: string; 
  practiceLink?: string;
  resourceLink?: string;
  difficulty?: Difficulty;
  completed: boolean;
  notes?: string;
  revision?: boolean;
}

export interface SubTopic {
  id: string;
  title: string;
  questions: Question[];
}

export interface Topic {
  id: string;
  title: string;
  subTopics: SubTopic[];
  isOpen?: boolean;
}

export interface SheetState {
  topics: Topic[];
  isLoading: boolean;
  error: string | null;
  
  streak: number;
  startDate: string;
  lastActiveDate: string;
  studySessions: number;
  dailyPlan: string;

  updateStreak: () => void;
  incrementSession: () => void;
  updateDailyPlan: (plan: string) => void;

  fetchQuestions: () => Promise<void>;
  
  addTopic: (title: string) => void;
  updateTopic: (id: string, title: string) => void;
  toggleTopic: (id: string) => void;
  expandAllTopics: () => void;
  collapseAllTopics: () => void;
  deleteTopic: (id: string) => void;
  reorderTopics: (activeId: string, overId: string) => void;

  addSubTopic: (topicId: string, title: string) => void;
  updateSubTopic: (topicId: string, subTopicId: string, title: string) => void;
  deleteSubTopic: (topicId: string, subTopicId: string) => void;
  reorderSubTopics: (topicId: string, activeId: string, overId: string) => void;

  addQuestion: (topicId: string, subTopicId: string, title: string, link?: string, difficulty?: Difficulty) => void;
  updateQuestion: (topicId: string, subTopicId: string, questionId: string, updates: Partial<Question>) => void;
  deleteQuestion: (topicId: string, subTopicId: string, questionId: string) => void;
  reorderQuestions: (topicId: string, subTopicId: string, activeId: string, overId: string) => void;
}
