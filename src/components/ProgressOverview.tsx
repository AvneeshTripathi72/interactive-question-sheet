import { useStore } from '../store/useStore';

export const ProgressOverview = () => {
  const { topics } = useStore();

  const totalQuestions = topics.reduce((acc, t) => acc + t.subTopics.reduce((sa, s) => sa + s.questions.length, 0), 0);
  const totalCompleted = topics.reduce((acc, t) => acc + t.subTopics.reduce((sa, s) => sa + s.questions.filter(q => q.completed).length, 0), 0);
  
  const totalPercentage = totalQuestions > 0 ? (totalCompleted / totalQuestions) * 100 : 0;

  const difficultyCounts = topics.reduce((acc, t) => {
    t.subTopics.forEach(s => {
      s.questions.forEach(q => {
        if (q.difficulty && q.completed) {
          acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
        }
      });
    });
    return acc;
  }, {} as Record<string, number>);

   const radius = 56;
   const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center">
        <div className="relative w-32 h-32 mb-6">
            <svg className="w-full h-full transform -rotate-90">
                <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                strokeWidth="8"
                className="stroke-muted"
                />
                
                <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (totalPercentage / 100) * circumference}
                    className="stroke-green-500 transition-all duration-1000 ease-out"
                    strokeLinecap="round"
                />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-foreground">{Math.round(totalPercentage)}</span>
                <span className="text-xs text-muted-foreground">{totalCompleted} / {totalQuestions}</span>
            </div>
        </div>

        <div className="w-full space-y-3">
             <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span className="text-muted-foreground">Easy</span>
                </div>
                 <span className="font-medium text-foreground">{difficultyCounts.Easy || 0}/{topics.reduce((acc, t) => acc + t.subTopics.reduce((sa, s) => sa + s.questions.filter(q => q.difficulty === 'Easy').length, 0), 0)}</span>
             </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                    <span className="text-muted-foreground">Medium</span>
                </div>
                 <span className="font-medium text-foreground">{difficultyCounts.Medium || 0}/{topics.reduce((acc, t) => acc + t.subTopics.reduce((sa, s) => sa + s.questions.filter(q => q.difficulty === 'Medium').length, 0), 0)}</span>
             </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span className="text-muted-foreground">Hard</span>
                </div>
                 <span className="font-medium text-foreground">{difficultyCounts.Hard || 0}/{topics.reduce((acc, t) => acc + t.subTopics.reduce((sa, s) => sa + s.questions.filter(q => q.difficulty === 'Hard').length, 0), 0)}</span>
             </div>
        </div>
    </div>
  );
};
