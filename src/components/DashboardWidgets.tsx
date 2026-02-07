import { useState, useEffect } from 'react';
import { Calendar, BookOpen, Flame, Save, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { clsx } from 'clsx';

export const DashboardWidgets = () => {
  const { streak, startDate, dailyPlan, updateStreak, updateDailyPlan } = useStore();
  
  const [showPlanner, setShowPlanner] = useState(false);
  const [plannerText, setPlannerText] = useState(dailyPlan);

  useEffect(() => {
    updateStreak();
  }, [updateStreak]);

  useEffect(() => {
      setPlannerText(dailyPlan);
  }, [dailyPlan]);

  const start = new Date(startDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const dayCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

  return (
    <div className="space-y-4">
      
      <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-4 relative overflow-hidden group hover:border-orange-500/30 hover:shadow-[0_0_15px_rgba(249,115,22,0.1)] transition-all duration-300 cursor-default">
         <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
         <div className="flex items-center justify-between mb-2 relative z-10">
            <h3 className="font-medium text-sm text-foreground/80 flex items-center gap-2">
                <Calendar size={16} className="text-orange-500" />
                <span>Day {dayCount}</span>
            </h3>
            <div className="flex items-center gap-1.5 text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">
                <Flame size={14} className="fill-orange-500" />
                <span className="text-xs font-bold">{streak}</span>
            </div>
         </div>
         <div className="text-xs text-muted-foreground relative z-10">
            Consistency is key! You are on a <span className="text-foreground font-medium">{streak} day streak</span>.
         </div>
      </div>

      <div className={clsx(
          "bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-4 relative overflow-hidden group hover:border-purple-500/30 hover:shadow-[0_0_15px_rgba(168,85,247,0.1)] transition-all duration-300",
          showPlanner ? "ring-2 ring-purple-500/20" : "cursor-pointer"
      )}>
           <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
           <div className="flex items-center justify-between mb-2 relative z-10" onClick={() => !showPlanner && setShowPlanner(true)}>
              <h3 className="font-medium text-sm text-foreground/80 flex items-center gap-2">
                  <BookOpen size={16} className="text-purple-500" />
                  <span>Daily Plan</span>
              </h3>
              {showPlanner && (
                  <div className="flex items-center gap-1">
                      <button onClick={(e) => { e.stopPropagation(); updateDailyPlan(plannerText); setShowPlanner(false); }} className="p-1 hover:bg-green-500/10 text-green-500 rounded transition-colors"><Save size={14} /></button>
                      <button onClick={(e) => { e.stopPropagation(); setShowPlanner(false); setPlannerText(dailyPlan); }} className="p-1 hover:bg-red-500/10 text-red-500 rounded transition-colors"><X size={14} /></button>
                  </div>
              )}
          </div>
          
          {showPlanner ? (
              <textarea 
                value={plannerText}
                onChange={(e) => setPlannerText(e.target.value)}
                className="w-full h-24 bg-muted/50 rounded-md p-2 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-purple-500/50 relative z-10"
                placeholder="What is your goal for today?"
                autoFocus
              />
          ) : (
             <div className="text-xs text-muted-foreground min-h-[20px] cursor-pointer relative z-10 group-hover:text-foreground/80 transition-colors" onClick={() => setShowPlanner(true)}>
                 {dailyPlan || "Click to set a goal for today..."}
             </div>
          )}
      </div>

    </div>
  );
};
