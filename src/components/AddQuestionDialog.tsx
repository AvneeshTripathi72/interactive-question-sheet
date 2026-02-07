import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Difficulty } from '../types';

interface AddQuestionDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddQuestionDialog = ({ isOpen, onClose }: AddQuestionDialogProps) => {
  const { topics, addQuestion } = useStore();
  
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [selectedSubTopicId, setSelectedSubTopicId] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (topics.length > 0) {
        setSelectedTopicId(topics[0].id);
        if (topics[0].subTopics.length > 0) {
          setSelectedSubTopicId(topics[0].subTopics[0].id);
        } else {
          setSelectedSubTopicId('');
        }
      }
    }
  }, [isOpen, topics]);

  useEffect(() => {
    const topic = topics.find(t => t.id === selectedTopicId);
    if (topic && topic.subTopics.length > 0) {
      setSelectedSubTopicId(topic.subTopics[0].id);
    } else {
      setSelectedSubTopicId('');
    }
  }, [selectedTopicId, topics]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!title.trim()) {
      alert("Please enter a question title");
      return;
    }
    if (!selectedTopicId || !selectedSubTopicId) {
      alert("Please select a topic and sub-topic");
      return;
    }

    addQuestion(selectedTopicId, selectedSubTopicId, title, link, difficulty);
    
    setTitle('');
    setLink('');
    setDifficulty('Medium');
    onClose();
  };

  const selectedTopic = topics.find(t => t.id === selectedTopicId);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-border bg-muted/30">
          <h2 className="text-xl font-bold text-foreground">Add New Question</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full text-muted-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted-foreground ml-1">Question Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Reverse a Linked List"
              className="w-full bg-background border border-border rounded-xl p-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted-foreground ml-1">Select Topic</label>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full bg-background border border-border rounded-xl p-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
            >
              {topics.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
              {topics.length === 0 && <option value="" disabled>No topics available</option>}
            </select>
          </div>

          <div className="space-y-2">
             <label className="text-sm font-semibold text-muted-foreground ml-1">Select Sub-Topic</label>
             <select
              value={selectedSubTopicId}
              onChange={(e) => setSelectedSubTopicId(e.target.value)}
              disabled={!selectedTopic || selectedTopic.subTopics.length === 0}
              className="w-full bg-background border border-border rounded-xl p-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedTopic?.subTopics.map(s => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
              {(!selectedTopic || selectedTopic.subTopics.length === 0) && <option value="" disabled>No sub-topics in this topic</option>}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
             <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground ml-1">Difficulty</label>
                <select 
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                    className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground ml-1">Link (Optional)</label>
                <input
                    type="text"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
             </div>
          </div>
        </div>

        <div className="p-6 bg-muted/10 border-t border-border flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-border rounded-xl text-sm font-bold text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={handleAdd}
            className="flex-3 flex items-center justify-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
          >
            <Plus size={18} />
            Add to Roadmap
          </button>
        </div>
      </div>
    </div>
  );
};
