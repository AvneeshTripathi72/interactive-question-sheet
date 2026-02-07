import { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { Topic } from './components/Topic';
import { ProgressOverview } from './components/ProgressOverview';
import { DashboardWidgets } from './components/DashboardWidgets';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Search, ChevronDown, Shuffle } from 'lucide-react';
import { AddQuestionDialog } from './components/AddQuestionDialog';

function App() {
  const { 
    topics, 
    addTopic, 
    reorderTopics, 
    expandAllTopics, 
    collapseAllTopics,
    fetchQuestions
  } = useStore();

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      reorderTopics(active.id as string, over?.id as string);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'All' | 'Revision'>('All');
  const [isAddQuestionOpen, setIsAddQuestionOpen] = useState(false);

  const hasActiveFilters = searchQuery !== '' || selectedDifficulty !== 'All' || activeTab !== 'All';

  const filteredTopics = topics.map(topic => {
    const filteredSubTopics = topic.subTopics.map(subTopic => {
      const filteredQuestions = subTopic.questions.filter(q => {
        const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDifficulty = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
        const matchesTab = activeTab === 'All' || (activeTab === 'Revision' && q.revision);
        return matchesSearch && matchesDifficulty && matchesTab;
      });
      return { ...subTopic, questions: filteredQuestions };
    }).filter(subTopic => hasActiveFilters ? subTopic.questions.length > 0 : true);

    return { ...topic, subTopics: filteredSubTopics };
  }).filter(topic => hasActiveFilters ? topic.subTopics.length > 0 : true);

  const handleRandomProblem = () => {
    const allQuestions = topics.flatMap(t => t.subTopics.flatMap(s => s.questions));
    const incompleteQuestions = allQuestions.filter(q => !q.completed);
    
    if (incompleteQuestions.length === 0) {
      alert("Great job! You've completed all problems!");
      return;
    }

    const randomIndex = Math.floor(Math.random() * incompleteQuestions.length);
    const randomQuestion = incompleteQuestions[randomIndex];
    
    if (randomQuestion.link) {
      window.open(randomQuestion.link, '_blank');
    } else {
      alert(`Random Problem: ${randomQuestion.title} (No link available)`);
    }
  };

  const allQuestions = topics.flatMap(t => t.subTopics.flatMap(s => s.questions));
  const totalQuestions = allQuestions.length;
  const completedQuestions = allQuestions.filter(q => q.completed).length;

  const getStatsByDifficulty = (difficulty: string) => {
      const questions = allQuestions.filter(q => q.difficulty === difficulty);
      const total = questions.length;
      const completed = questions.filter(q => q.completed).length;
      return { total, completed };
  };

  const easyStats = getStatsByDifficulty('Easy');
  const mediumStats = getStatsByDifficulty('Medium');
  const hardStats = getStatsByDifficulty('Hard');

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
        <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-50 transition-all">
          <div className="max-w-[95%] mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
                <div className="bg-black/20 p-1.5 rounded-lg border border-yellow-500/20 shadow-sm backdrop-blur-sm group-hover:border-yellow-500/40 transition-colors">
                   <img src="/logo.png" alt="DSA Logo" className="w-8 h-8 object-contain drop-shadow-[0_0_8px_rgba(234,179,8,0.3)]" /> 
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent group-hover:from-white group-hover:to-white transition-all">
                  Interactive Question Management Sheet
                </h1>
              </a>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="flex items-center bg-secondary/50 rounded-lg p-1 border border-border/50">
                   <button onClick={expandAllTopics} className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background/50 rounded-md transition-all">Expand All</button>
                   <span className="text-border mx-1 opacity-50">|</span>
                   <button onClick={collapseAllTopics} className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background/50 rounded-md transition-all">Collapse All</button>
               </div>
               
               <div className="w-px h-6 bg-border mx-2"></div>
               
               <button 
                onClick={() => setIsAddQuestionOpen(true)} 
                className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm border border-white/5"
               >
                <Plus size={16} />
                Add Question
              </button>

               <button 
                onClick={() => addTopic("New Topic")} 
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40"
               >
                <Plus size={16} />
                Add Topic
              </button>
            </div>
          </div>
        </header>

        <AddQuestionDialog 
          isOpen={isAddQuestionOpen} 
          onClose={() => setIsAddQuestionOpen(false)} 
        />

        <main className="max-w-[95%] mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            <div className="lg:col-span-3 space-y-6">
               <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-6 bg-card p-4 rounded-xl border border-border/50 shadow-sm">
                  <div className="flex items-center bg-card border border-border rounded-lg p-1">
                      <button 
                        onClick={() => setActiveTab('All')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm transition-all ${activeTab === 'All' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        All Problems
                      </button>
                      <button 
                        onClick={() => setActiveTab('Revision')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm transition-all ${activeTab === 'Revision' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Revision
                      </button>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="relative flex-1 md:w-64">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Search size={16} className="text-muted-foreground" />
                          </div>
                          <input 
                              type="text" 
                              placeholder="Search" 
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="pl-10 pr-4 py-2 w-full bg-card border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                          />
                      </div>

                      <div className="relative">
                          <select
                              value={selectedDifficulty}
                              onChange={(e) => setSelectedDifficulty(e.target.value)}
                              className="appearance-none flex items-center gap-2 px-3 py-2 pl-3 pr-8 bg-card border border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors min-w-[120px] focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                          >
                              <option value="All">Difficulty</option>
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" />
                      </div>

                      <button 
                        onClick={handleRandomProblem}
                        className="flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 transition-all whitespace-nowrap"
                      >
                          <Shuffle size={16} />
                          <span className="hidden sm:inline">Random Problem</span>
                      </button>
                  </div>
               </div>

               <div className="flex flex-wrap items-center justify-between gap-4 bg-card/50 p-4 rounded-xl border border-border/50 mb-4 shadow-sm">
                  <div className="text-sm font-semibold text-foreground">
                      Overall Progress: <span className="text-primary">{completedQuestions}</span> <span className="text-muted-foreground">/ {totalQuestions}</span>
                  </div>
                   <div className="flex flex-wrap gap-3 text-xs font-bold tracking-wide">
                      <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20 text-green-500 shadow-sm transition-all hover:bg-green-500/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> 
                          Easy {easyStats.completed}/{easyStats.total}
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 rounded-full border border-yellow-500/20 text-yellow-500 shadow-sm transition-all hover:bg-yellow-500/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></div> 
                          Medium {mediumStats.completed}/{mediumStats.total}
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 rounded-full border border-red-500/20 text-red-500 shadow-sm transition-all hover:bg-red-500/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div> 
                          Hard {hardStats.completed}/{hardStats.total}
                      </div>
                   </div>
               </div>

               <div className="space-y-4">
                 <SortableContext items={filteredTopics.map(t => t.id)} strategy={verticalListSortingStrategy}>
                   {filteredTopics.map((topic) => (
                     <Topic key={topic.id} topic={topic} />
                   ))}
                 </SortableContext>
               </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
                <div className="sticky top-20 space-y-6 scale-[0.98] origin-top-right">
                    <div className="bg-card rounded-xl border border-border p-6">
                         <div className="flex items-center justify-between mb-6">
                            <h3 className="font-semibold text-card-foreground">Progress</h3>
                             <div className="relative group">
                                <button className="text-muted-foreground hover:text-foreground transition-colors">
                                    <span className="sr-only">Info</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-info"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                                </button>
                                <div className="absolute right-0 w-48 p-2 mt-2 text-xs text-muted-foreground bg-popover border border-border rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                    Track your completion status across all topics.
                                </div>
                             </div>
                         </div>
                         <ProgressOverview />
                    </div>

                    {/* Dashboard Widgets (Vertical Stack) */}
                    <DashboardWidgets />
                </div>
            </div>

          </div>
        </main>
      </div>
    </DndContext>
  );
}

export default App;
