import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, CheckSquare, Square, Edit2, X, Check, FileText, Youtube, Code2, Star, Video, Save } from 'lucide-react';
import type { Question as QuestionType, Difficulty } from '../types';
import clsx from 'clsx';
import { useStore } from '../store/useStore';

interface QuestionProps {
  question: QuestionType;
  topicId: string;
  subTopicId: string;
}

export const Question = ({ question, topicId, subTopicId }: QuestionProps) => {
  const { updateQuestion, deleteQuestion } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(question.title);
  const [editLink, setEditLink] = useState(question.practiceLink || question.link || '');
  const [editDifficulty, setEditDifficulty] = useState<Difficulty | undefined>(question.difficulty);
  const [showNotes, setShowNotes] = useState(false);
  const [noteContent, setNoteContent] = useState(question.notes || '');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  const handleSave = () => {
    updateQuestion(topicId, subTopicId, question.id, {
      title: editTitle,
      practiceLink: editLink,
      difficulty: editDifficulty,
    });
    setIsEditing(false);
  };
  
  const handleSaveNote = () => {
      updateQuestion(topicId, subTopicId, question.id, { notes: noteContent });
      setShowNotes(false);
  };

  const difficultyColors = {
    Easy: 'bg-green-500/10 text-green-500 border-green-500/20',
    Medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Hard: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  if (isEditing) {
    return (
      <div ref={setNodeRef} style={style} className="bg-card p-4 rounded-md border border-border shadow-sm mb-2 group">
        <div className="flex flex-col gap-3">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="border border-input rounded px-2 py-1 flex-1 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Question Title"
            autoFocus
          />
          <input
            value={editLink}
            onChange={(e) => setEditLink(e.target.value)}
            className="border border-input rounded px-2 py-1 flex-1 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Practice Link"
          />
          <div className="flex gap-2 items-center justify-between">
            <select
              value={editDifficulty || ''}
              onChange={(e) => setEditDifficulty(e.target.value as Difficulty)}
              className="border border-input rounded px-2 py-1 text-sm bg-background text-foreground"
            >
              <option value="">No Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <div className="flex gap-2">
              <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-secondary rounded text-muted-foreground">
                <X size={16} />
              </button>
              <button onClick={handleSave} className="p-1 hover:bg-green-500/10 rounded text-green-500">
                <Check size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        "group bg-card rounded-lg border border-border/50 hover:border-primary/20 transition-all duration-200 relative",
        isDragging && "opacity-50 shadow-lg ring-2 ring-primary/20"
      )}
    >
      <div className="grid grid-cols-[50px_1fr_60px_80px_80px_60px_60px_100px_80px] gap-4 pl-12 pr-4 py-3 items-center">
        
       <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab text-muted-foreground/50 hover:text-foreground" {...attributes} {...listeners}>
            <GripVertical size={16} />
       </div>

      <div className="col-span-1 md:col-auto flex justify-center">
        <button
            onClick={() => updateQuestion(topicId, subTopicId, question.id, { completed: !question.completed })}
            className={clsx(
            "transition-colors",
            question.completed ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
        >
            {question.completed ? <CheckSquare size={22} className="fill-primary/20" /> : <Square size={22} />}
        </button>
      </div>

      <div className="col-span-12 md:col-auto min-w-0 mb-2 md:mb-0">
        {isEditing ? (
             <div className="flex gap-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="flex-1 bg-background border border-border rounded px-2 py-1 text-base focus:outline-none focus:ring-1 focus:ring-primary"
                  autoFocus
                />
                <button onClick={handleSave} className="text-green-500 hover:text-green-400"><Save size={18} /></button>
                <button onClick={() => setIsEditing(false)} className="text-red-500 hover:text-red-400"><X size={18} /></button>
             </div>
        ) : (
             <div className="group/title flex items-center gap-2">
                <h3 
                  onClick={() => {
                    const targetLink = question.practiceLink || question.link;
                    if (targetLink) window.open(targetLink, '_blank');
                  }}
                  className={clsx(
                    "font-bold text-lg truncate transition-colors text-left",
                    (question.practiceLink || question.link) ? "cursor-pointer hover:text-primary" : "cursor-default",
                    question.completed ? "text-muted-foreground/70 decoration-slice" : "text-card-foreground"
                  )}
                >
                    {question.title}
                </h3>
             </div>
        )}
      </div>

       <div className="col-span-2 md:col-auto flex justify-center">
            <button className="p-1.5 rounded-full bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 hover:scale-110 transition-all shadow-sm">
                <Video size={26} />
            </button>
      </div>

      <div className="col-span-2 md:col-auto flex justify-center gap-2">
         {question.resourceLink && (
            <a href={question.resourceLink} target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-400 hover:scale-110 transition-transform drop-shadow-sm">
                 <Youtube size={26} />
            </a>
         )}
         {!question.resourceLink && (
              <span className="text-muted-foreground/20"><FileText size={26} /></span>
         )}
      </div>

      <div className="col-span-2 md:col-auto flex justify-center">
         {question.practiceLink ? (
             <a href={question.practiceLink} target="_blank" rel="noopener noreferrer" className="text-yellow-500 hover:text-yellow-400 hover:scale-110 transition-transform drop-shadow-sm">
                 <Code2 size={26} />
             </a>
         ) : (
             <span className="text-muted-foreground/20"><Code2 size={26} /></span>
         )}
      </div>

      <div className="col-span-2 md:col-auto flex justify-center relative">
         <button 
            onClick={() => setShowNotes(!showNotes)}
            className={clsx(
                "hover:scale-110 transition-all drop-shadow-sm relative",
                (question.notes && question.notes.trim().length > 0) ? "text-blue-500" : "text-blue-500/50 hover:text-blue-500"
            )}
         >
             <FileText size={26} />
             {(question.notes && question.notes.trim().length > 0) && (
                 <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-500 rounded-full border border-card"></span>
             )}
         </button>
      </div>

      <div className="col-span-2 md:col-auto flex justify-center">
          <button 
             onClick={() => updateQuestion(topicId, subTopicId, question.id, { revision: !question.revision })}
             className={clsx(
                 "transition-all hover:scale-110",
                 question.revision ? "text-yellow-500 fill-yellow-500 drop-shadow-sm" : "text-muted-foreground/20 hover:text-yellow-500"
             )}
          >
             <Star size={26} className={question.revision ? "fill-current" : ""} />
          </button>
      </div>


      <div className="col-span-2 md:col-auto flex justify-center">
        {question.difficulty && (
            <span className={clsx(
                "text-xs px-3 py-1.5 rounded border uppercase tracking-wider font-extrabold w-24 text-center shadow-sm",
                difficultyColors[question.difficulty]
            )}>
                {question.difficulty}
            </span>
        )}
      </div>
      
      <div className="col-span-2 md:col-auto flex justify-center gap-1 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={() => deleteQuestion(topicId, subTopicId, question.id)} 
          className="p-1.5 hover:bg-red-500/10 rounded-md text-muted-foreground/50 hover:text-red-500 transition-colors"
          title="Delete Question"
        >
          <Trash2 size={18} />
        </button>
        <button 
          onClick={() => setIsEditing(true)} 
          className="p-1.5 hover:bg-primary/10 rounded-md text-muted-foreground/50 hover:text-primary transition-colors"
          title="Edit Question"
        >
          <Edit2 size={18} />
        </button>
      </div>
    </div>

    {showNotes && (
        <div className="px-4 pb-4 pt-1 bg-card/50 border-x border-b border-border/50 rounded-b-lg -mt-1 mx-1 animation-slide-down">
            <div className="relative">
                <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Add your notes here (e.g. time complexity, key approach)..."
                    className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[100px] resize-y"
                    autoFocus
                />
                <div className="flex justify-end gap-2 mt-2">
                    <button onClick={() => setShowNotes(false)} className="px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                    <button onClick={handleSaveNote} className="px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded hover:bg-primary/90 transition-colors">Save Note</button>
                </div>
            </div>
        </div>
    )}
    </div>
  );
};
