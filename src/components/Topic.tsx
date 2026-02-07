import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Topic as TopicType } from '../types';
import { SubTopic } from './SubTopic';
import { GripVertical, Trash2, Plus, ChevronDown, ChevronRight, Edit2, Check, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../store/useStore';

interface TopicProps {
  topic: TopicType;
}

export const Topic = ({ topic }: TopicProps) => {
  const { deleteTopic, updateTopic, addSubTopic, toggleTopic } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(topic.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: topic.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSave = () => {
    updateTopic(topic.id, title);
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="mb-6 bg-card rounded-lg shadow-sm border border-border overflow-hidden"
    >
      <div className="bg-muted/30 px-4 py-3 flex items-center border-b border-border group">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground mr-3">
          <GripVertical size={18} />
        </div>

        <button onClick={() => toggleTopic(topic.id)} className="mr-3 text-muted-foreground hover:text-foreground transition-transform">
           {topic.isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>

        {isEditing ? (
           <div className="flex items-center gap-2 flex-1">
             <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-input rounded px-2 py-1 text-base font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 flex-1 bg-background"
              autoFocus
            />
            <button onClick={handleSave} className="p-1 hover:bg-green-500/10 rounded text-green-500"><Check size={16}/></button>
            <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-secondary rounded text-muted-foreground"><X size={16}/></button>
          </div>
        ) : (
          <h2 className="text-lg font-semibold text-card-foreground flex-1">{topic.title}</h2>
        )}

        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => addSubTopic(topic.id, "New Sub-Topic")} 
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-sm font-bold text-foreground rounded-lg transition-colors mr-2 shadow-sm"
            title="Add Sub-Topic"
          >
            <Plus size={18} />
            Add Sub-Topic
          </button>
          <button onClick={() => setIsEditing(true)} className="p-2.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all">
            <Edit2 size={22} />
          </button>
          <button onClick={() => deleteTopic(topic.id)} className="p-2.5 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-500 transition-all">
            <Trash2 size={22} />
          </button>
        </div>
      </div>

      {topic.isOpen && (
        <div className="p-4 bg-card/50 space-y-4">
          <SortableContext items={topic.subTopics.map(s => s.id)} strategy={verticalListSortingStrategy}>
            {topic.subTopics.map((subTopic) => (
              <SubTopic key={subTopic.id} subTopic={subTopic} topicId={topic.id} />
            ))}
             {topic.subTopics.length === 0 && (
                <div className="text-sm text-muted-foreground italic text-center py-4 border-2 border-dashed border-muted rounded-lg">
                  No sub-topics yet. Add one to get started.
                </div>
             )}
          </SortableContext>
        </div>
      )}
    </div>
  );
};
