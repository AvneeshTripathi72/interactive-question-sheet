import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { SubTopic as SubTopicType } from '../types';
import { Question } from './Question';
import { GripVertical, Trash2, Plus, ChevronDown, ChevronRight, Edit2, X, Check } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../store/useStore';

interface SubTopicProps {
  subTopic: SubTopicType;
  topicId: string;
}

export const SubTopic = ({ subTopic, topicId }: SubTopicProps) => {
  const { deleteSubTopic, updateSubTopic, addQuestion } = useStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(subTopic.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subTopic.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSave = () => {
    updateSubTopic(topicId, subTopic.id, title);
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`mb-4 border-l-2 ${isDragging ? 'border-primary' : 'border-border'} pl-4 transition-colors`}
    >
      <div className="flex items-center group mb-2">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical size={16} />
        </div>
        
        <button onClick={() => setIsExpanded(!isExpanded)} className="mr-2 text-muted-foreground hover:text-foreground transition-all">
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        {isEditing ? (
          <div className="flex items-center gap-2 flex-1">
             <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-input rounded px-2 py-1 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 flex-1 bg-background"
              autoFocus
            />
            <button onClick={handleSave} className="p-1 hover:bg-green-500/10 rounded text-green-500"><Check size={14}/></button>
            <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-secondary rounded text-muted-foreground"><X size={14}/></button>
          </div>
        ) : (
          <h3 className="font-medium text-muted-foreground text-sm uppercase tracking-wide flex-1">{subTopic.title}</h3>
        )}

        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => addQuestion(topicId, subTopic.id, "New Question")} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 hover:bg-secondary text-xs font-bold text-foreground rounded-md transition-colors mr-1"
            title="Add Question"
          >
            <Plus size={16} />
            Add Question
          </button>
          <button onClick={() => setIsEditing(true)} className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors">
            <Edit2 size={20} />
          </button>
          <button onClick={() => deleteSubTopic(topicId, subTopic.id)} className="p-2 hover:bg-red-500/10 rounded-md text-muted-foreground hover:text-red-500 transition-colors">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-2">
          {subTopic.questions.length > 0 && (
            <div className="grid grid-cols-[50px_1fr_60px_80px_80px_60px_60px_100px_80px] gap-4 pl-12 pr-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border/50 hidden md:grid text-center items-center">
              <div className="">Status</div>
              <div className="text-left">Problem</div>
              <div className="">Sol</div>
              <div className="">Resource</div>
              <div className="">Prac</div>
              <div className="">Note</div>
              <div className="">Rev</div>
              <div className="">Diff</div>
              <div className="pr-4">Actions</div>
            </div>
          )}

          <SortableContext items={subTopic.questions.map(q => q.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1">
              {subTopic.questions.map((question) => (
                <Question
                  key={question.id}
                  question={question}
                  topicId={topicId}
                  subTopicId={subTopic.id}
                />
              ))}
               {subTopic.questions.length === 0 && (
                  <div className="text-xs text-muted-foreground italic py-2 pl-4">No questions yet. Drop one here or add new.</div>
               )}
            </div>
          </SortableContext>
        </div>
      )}
    </div>
  );
};
