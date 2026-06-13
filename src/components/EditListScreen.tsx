/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Search,
  Moon,
  Sun,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  FolderPlus,
  Calendar,
  Users,
  Archive,
  Menu,
  Briefcase,
  Clock,
  Repeat
} from 'lucide-react';
import { List, ListItem } from '../types';
import { ICON_MAP } from './DashboardScreen';

interface EditListScreenProps {
  list: List;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onBackToDashboard: () => void;
  onUpdateListName: (newName: string) => void;
  onAddItem: (
    content: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => void;
  onUpdateItemContent: (
    itemId: string,
    newContent: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => void;
  onToggleItemComplete: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onReorderItem: (currentIndex: number, direction: 'up' | 'down') => void;
  activeTab: 'lists' | 'today' | 'shared';
  onSelectTab: (tab: 'lists' | 'today' | 'shared') => void;
}

export default function EditListScreen({
  list,
  darkMode,
  onToggleDarkMode,
  onBackToDashboard,
  onUpdateListName,
  onAddItem,
  onUpdateItemContent,
  onToggleItemComplete,
  onDeleteItem,
  onReorderItem,
  activeTab,
  onSelectTab
}: EditListScreenProps) {
  const [newItemText, setNewItemText] = useState('');
  const [newItemDueDate, setNewItemDueDate] = useState('');
  const [newItemDueTime, setNewItemDueTime] = useState('');
  const [newItemRecurrence, setNewItemRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');
  const [newItemWeekdays, setNewItemWeekdays] = useState<number[]>([]);

  const [editingItemText, setEditingItemText] = useState('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemDueDate, setEditingItemDueDate] = useState('');
  const [editingItemDueTime, setEditingItemDueTime] = useState('');
  const [editingItemRecurrence, setEditingItemRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');
  const [editingItemWeekdays, setEditingItemWeekdays] = useState<number[]>([]);

  const [isEditingListName, setIsEditingListName] = useState(false);
  const [tempListName, setTempListName] = useState(list.name);

  const editInputRef = useRef<HTMLInputElement>(null);

  const totalItems = list.items.length;
  const completedItems = list.items.filter((item) => item.completed).length;
  const progressPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const ListIconComponent = ICON_MAP[list.icon] || Briefcase;

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    onAddItem(
      newItemText.trim(),
      newItemDueDate || undefined,
      newItemDueTime || undefined,
      newItemRecurrence !== 'once' ? newItemRecurrence : undefined,
      newItemRecurrence === 'weekly' && newItemWeekdays.length > 0 ? newItemWeekdays : undefined
    );
    setNewItemText('');
    setNewItemDueDate('');
    setNewItemDueTime('');
    setNewItemRecurrence('once');
    setNewItemWeekdays([]);
  };

  const handleStartEditingListName = () => {
    setIsEditingListName(true);
    setTempListName(list.name);
  };

  const handleSaveListName = () => {
    if (tempListName.trim() && tempListName.trim() !== list.name) {
      onUpdateListName(tempListName.trim());
    }
    setIsEditingListName(false);
  };

  const handleStartEditingItem = (item: ListItem) => {
    setEditingItemId(item.id);
    setEditingItemText(item.content);
    setEditingItemDueDate(item.dueDate || '');
    setEditingItemDueTime(item.dueTime || '');
    setEditingItemRecurrence(item.recurrence || 'once');
    setEditingItemWeekdays(item.weekdays || []);
    // Focus high feedback
    setTimeout(() => {
      editInputRef.current?.focus();
    }, 50);
  };

  const handleSaveItemEdit = (itemId: string) => {
    if (editingItemText.trim()) {
      onUpdateItemContent(
        itemId,
        editingItemText.trim(),
        editingItemDueDate || undefined,
        editingItemDueTime || undefined,
        editingItemRecurrence !== 'once' ? editingItemRecurrence : undefined,
        editingItemRecurrence === 'weekly' && editingItemWeekdays.length > 0 ? editingItemWeekdays : undefined
      );
    }
    setEditingItemId(null);
  };

  const handleListNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveListName();
    if (e.key === 'Escape') setIsEditingListName(false);
  };

  const handleItemKeyDown = (e: React.KeyboardEvent, itemId: string) => {
    if (e.key === 'Enter') handleSaveItemEdit(itemId);
    if (e.key === 'Escape') setEditingItemId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#131b2e] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Background ambient lighting blur effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[45%] rounded-full bg-brand-purple/5 dark:bg-brand-purple/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[45%] rounded-full bg-brand-blue/5 dark:bg-brand-blue/5 blur-[120px]" />
      </div>

      {/* Header bar section */}
      <header className="fixed top-0 left-0 w-full z-40 bg-white/85 dark:bg-[#131b2e]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/40 h-16 px-4 md:px-8 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 text-brand-purple dark:text-[#a074ff] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all outline-none active:scale-95 cursor-pointer"
            aria-label="Voltar para listas"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-purple to-brand-blue hidden sm:block">
            Daluga
          </span>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleDarkMode}
            className="p-2 text-brand-purple dark:text-[#a074ff] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-95 cursor-pointer"
            aria-label="Alternar tema"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
          <button
            onClick={onBackToDashboard}
            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 hover:dark:bg-slate-800 border-none rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            Voltar
          </button>
        </div>
      </header>

      {/* Main Sidebar screen and central contents panels wrapper */}
      <div className="flex pt-16 min-h-[calc(100vh-4rem)] relative z-10">
        
        {/* Desktop Sidebar menu details */}
        <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200/40 dark:border-slate-800/40 hidden md:flex flex-col p-4 fixed left-0 top-16 h-[calc(100vh-4rem)]">
          <nav className="flex-1 space-y-1 py-4">
            <div className="px-3 text-[10px] font-bold font-geist text-slate-400 uppercase tracking-wider mb-2">
              Menu Principal
            </div>

            <button
              onClick={() => onSelectTab('lists')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold hover:translate-x-1 transition-all text-left outline-none cursor-pointer ${
                activeTab === 'lists'
                  ? 'bg-gradient-to-r from-brand-purple/10 to-brand-blue/5 text-brand-purple border-r-4 border-brand-blue font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              <span>Minhas Listas</span>
            </button>

            <button
              onClick={() => onSelectTab('today')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold hover:translate-x-1 transition-all text-left outline-none cursor-pointer ${
                activeTab === 'today'
                  ? 'bg-gradient-to-r from-brand-purple/10 to-brand-blue/5 text-brand-purple border-r-4 border-brand-blue font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Para Hoje</span>
            </button>

            <button
              onClick={() => onSelectTab('shared')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold hover:translate-x-1 transition-all text-left outline-none cursor-pointer ${
                activeTab === 'shared'
                  ? 'bg-gradient-to-r from-brand-purple/10 to-brand-blue/5 text-brand-purple border-r-4 border-brand-blue font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Compartilhadas</span>
            </button>
          </nav>
          
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={onBackToDashboard}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-indigo-600 text-white font-semibold text-xs shadow-md shadow-brand-purple/20 hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2 outline-none cursor-pointer"
            >
              Acessar Painel
            </button>
          </div>
        </aside>

        {/* Detail lists panels panel lists details viewport */}
        <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 max-w-4xl mx-auto w-full">
          <div className="space-y-6">
            
            {/* List category Title edit header info */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200/40 dark:border-slate-800/40 transition-all duration-350 bg-white dark:bg-slate-900/10 backdrop-blur-sm">
              <div className="flex items-center gap-4 flex-1">
                <div className={`p-3 bg-gradient-to-tr ${list.color} text-white rounded-xl shrink-0`}>
                  <ListIconComponent className="w-6 h-6" />
                </div>

                <div className="flex-1 group/title">
                  {isEditingListName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        className="font-display font-extrabold text-xl sm:text-2xl bg-slate-100 dark:bg-slate-950 border-b-2 border-brand-blue outline-none py-1 px-2 w-full text-slate-800 dark:text-slate-50 transition-all rounded"
                        value={tempListName}
                        onChange={(e) => setTempListName(e.target.value)}
                        onBlur={handleSaveListName}
                        onKeyDown={handleListNameKeyDown}
                        autoFocus
                      />
                      <button
                        onClick={handleSaveListName}
                        className="p-1 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-full cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3
                        onClick={handleStartEditingListName}
                        className="font-display font-extrabold text-xl sm:text-2xl text-slate-800 dark:text-slate-100 hover:text-brand-purple cursor-pointer transition-colors leading-tight select-none"
                        title="Clique para editar o título"
                      >
                        {list.name}
                      </h3>
                      <button
                        onClick={handleStartEditingListName}
                        className="p-1 opacity-0 group-hover/title:opacity-100 text-slate-400 hover:text-brand-purple rounded-full transition-opacity cursor-pointer"
                        aria-label="Editar nome da lista"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-geist">
                    {list.createdAt || 'Criada recentemente'} • {totalItems} {totalItems === 1 ? 'item' : 'itens'}
                  </p>
                </div>
              </div>

              {/* Stat progress circles visual panel */}
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950/40 px-4 py-2.5 rounded-xl shrink-0 border border-slate-200/50 dark:border-slate-800/60 font-geist">
                <div className="text-right">
                  <div className="text-xs font-bold leading-none">
                    Progresso da Lista
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    {completedItems} de {totalItems} concluídos
                  </div>
                </div>
                <div className="relative w-12 h-12 flex items-center justify-center select-none font-sans font-bold">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      className="text-slate-200 dark:text-slate-800"
                      cx="24"
                      cy="24"
                      fill="transparent"
                      r="18"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <circle
                      className="text-brand-blue"
                      cx="24"
                      cy="24"
                      fill="transparent"
                      r="18"
                      stroke="currentColor"
                      strokeDasharray="113"
                      strokeDashoffset={113 - (113 * progressPercentage) / 100}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                    />
                  </svg>
                  <span className="absolute text-[10px] font-bold">{progressPercentage}%</span>
                </div>
              </div>
            </section>
 
            {/* Insertion input area form */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-4 shadow-sm">
              <form onSubmit={handleAddItemSubmit} className="space-y-4">
                <div className="relative group/add">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pr-2 text-slate-400 group-focus-within/add:text-brand-blue transition-colors">
                    <Plus className="w-5 h-5" />
                  </span>
                  <input
                    type="text"
                    required
                    className="w-full py-4 pl-12 pr-28 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue/50 transition-all font-body text-slate-800 dark:text-slate-100 shadow-inner placeholder:text-slate-400"
                    placeholder="Adicionar um novo item à lista..."
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                  />
                  
                  {/* Float action button submit inside textbox */}
                  <button
                    type="submit"
                    disabled={!newItemText.trim()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-gradient-to-r from-brand-purple to-indigo-600 disabled:opacity-50 text-white rounded-xl text-xs font-semibold hover:opacity-95 shadow-sm active:scale-95 transition-all outline-none cursor-pointer"
                  >
                    Adicionar
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  {/* Date selection field */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-purple" /> Data Limite
                    </label>
                    <input
                      type="date"
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 bg-transparent text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none"
                      value={newItemDueDate}
                      onChange={(e) => setNewItemDueDate(e.target.value)}
                    />
                  </div>

                  {/* Time selection field */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand-blue" /> Horário (Opcional)
                    </label>
                    <input
                      type="time"
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 bg-transparent text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none"
                      value={newItemDueTime}
                      onChange={(e) => setNewItemDueTime(e.target.value)}
                    />
                  </div>

                  {/* Recurrence selection field */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-indigo-500" /> Repetição
                    </label>
                    <select
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none cursor-pointer"
                      value={newItemRecurrence}
                      onChange={(e) => {
                        setNewItemRecurrence(e.target.value as 'once' | 'daily' | 'weekly');
                        if (e.target.value !== 'weekly') {
                          setNewItemWeekdays([]);
                        }
                      }}
                    >
                      <option value="once">Não repete (Uma vez)</option>
                      <option value="daily">Todo dia</option>
                      <option value="weekly">Semanal (Escolher dias)</option>
                    </select>
                  </div>
                </div>

                {/* Weekdays Selector for Addition */}
                {newItemRecurrence === 'weekly' && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/50 dark:border-slate-850/80 animate-fade-in space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Escolha os dias da semana para repetir:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { val: 1, label: 'S', title: 'Segunda-feira' },
                        { val: 2, label: 'T', title: 'Terça-feira' },
                        { val: 3, label: 'Q', title: 'Quarta-feira' },
                        { val: 4, label: 'Q', title: 'Quinta-feira' },
                        { val: 5, label: 'S', title: 'Sexta-feira' },
                        { val: 6, label: 'S', title: 'Sábado' },
                        { val: 0, label: 'D', title: 'Domingo' }
                      ].map((day) => {
                        const isSelected = newItemWeekdays.includes(day.val);
                        return (
                          <button
                            key={day.val}
                            type="button"
                            onClick={() => {
                              setNewItemWeekdays(prev =>
                                prev.includes(day.val)
                                  ? prev.filter((d) => d !== day.val)
                                  : [...prev, day.val]
                              );
                            }}
                            className={`w-8.5 h-8.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer select-none border ${
                              isSelected
                                ? 'bg-gradient-to-r from-brand-purple to-indigo-600 border-transparent text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-105'
                            }`}
                            title={day.title}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </form>
            </section>
 
            {/* List items dynamic lists lists container */}
            <section className="space-y-2.5">
              {list.items.length === 0 ? (
                <div className="text-center py-12 px-4 border border-dashed border-slate-200 dark:border-slate-800/85 rounded-2xl flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-900">
                  <Check className="w-8 h-8 text-emerald-500 opacity-60" />
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 font-geist">
                    Nenhum item adicionado a esta lista.
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-geist">
                    Digite uma tarefa acima para preencher e começar!
                  </p>
                </div>
              ) : (
                list.items.map((item, index) => {
                  const isEditing = editingItemId === item.id;
 
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200/30 dark:border-slate-800/30 rounded-2xl shadow-sm hover:translate-x-1 group/item transition-all duration-300 ${
                        item.completed 
                          ? 'bg-slate-50/50 dark:bg-slate-950/20 opacity-75' 
                          : ''
                      }`}
                    >
                      {/* Left: drag controls, checkbox, content text */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {/* Shifting re-ordering buttons panel */}
                        <div className="flex flex-col gap-0.5 opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 shrink-0 transition-opacity">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onReorderItem(index, 'up')}
                            className="p-0.5 hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors cursor-pointer"
                            title="Mover para cima"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === list.items.length - 1}
                            onClick={() => onReorderItem(index, 'down')}
                            className="p-0.5 hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors cursor-pointer"
                            title="Mover para baixo"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
 
                        {/* Complete Checklist Checkbox option code */}
                        <div className="relative flex items-center shrink-0">
                          <input
                            type="checkbox"
                            className="checkbox-custom w-5.5 h-5.5 rounded border-2 border-slate-300 dark:border-slate-700 text-brand-purple bg-transparent focus:ring-0 transition-all cursor-pointer"
                            checked={item.completed}
                            onChange={() => onToggleItemComplete(item.id)}
                            aria-label={`Marcar ${item.content} como concluída`}
                          />
                        </div>
 
                        {/* Inline editing element textbox or text contents */}
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <div className="bg-slate-50 dark:bg-slate-950/80 p-3 rounded-xl border border-indigo-500/30 space-y-3 shadow-inner my-1">
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Texto da Tarefa
                                </label>
                                <input
                                  ref={editInputRef}
                                  type="text"
                                  className="w-full py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg font-body text-sm outline-none text-slate-900 dark:text-slate-50 focus:ring-1 focus:ring-brand-purple"
                                  value={editingItemText}
                                  onChange={(e) => setEditingItemText(e.target.value)}
                                  onKeyDown={(e) => handleItemKeyDown(e, item.id)}
                                  placeholder="Editando tarefa..."
                                />
                              </div>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                                {/* Date Selection */}
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-brand-purple" /> Data Limite
                                  </label>
                                  <input
                                    type="date"
                                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 text-slate-700 dark:text-slate-300 outline-none text-xs"
                                    value={editingItemDueDate}
                                    onChange={(e) => setEditingItemDueDate(e.target.value)}
                                  />
                                </div>

                                {/* Time Selection */}
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-brand-blue" /> Horário
                                  </label>
                                  <input
                                    type="time"
                                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 text-slate-700 dark:text-slate-300 outline-none text-xs"
                                    value={editingItemDueTime}
                                    onChange={(e) => setEditingItemDueTime(e.target.value)}
                                  />
                                </div>

                                {/* Recurrence Selection */}
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <Repeat className="w-3 h-3 text-indigo-500" /> Repetição
                                  </label>
                                  <select
                                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 text-slate-700 dark:text-slate-300 outline-none text-xs cursor-pointer"
                                    value={editingItemRecurrence}
                                    onChange={(e) => {
                                      setEditingItemRecurrence(e.target.value as 'once' | 'daily' | 'weekly');
                                      if (e.target.value !== 'weekly') {
                                        setEditingItemWeekdays([]);
                                      }
                                    }}
                                  >
                                    <option value="once">Não repete (Uma vez)</option>
                                    <option value="daily">Todo dia</option>
                                    <option value="weekly">Semanal (Escolher dias)</option>
                                  </select>
                                </div>
                              </div>

                              {/* Editing Weekdays selections */}
                              {editingItemRecurrence === 'weekly' && (
                                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 space-y-1.5">
                                  <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                    Selecione os dias da semana para repetir:
                                  </label>
                                  <div className="flex flex-wrap gap-1">
                                    {[
                                      { val: 1, label: 'S', title: 'Segunda-feira' },
                                      { val: 2, label: 'T', title: 'Terça-feira' },
                                      { val: 3, label: 'Q', title: 'Quarta-feira' },
                                      { val: 4, label: 'Q', title: 'Quinta-feira' },
                                      { val: 5, label: 'S', title: 'Sexta-feira' },
                                      { val: 6, label: 'S', title: 'Sábado' },
                                      { val: 0, label: 'D', title: 'Domingo' }
                                    ].map((day) => {
                                      const isSelected = editingItemWeekdays.includes(day.val);
                                      return (
                                        <button
                                          key={day.val}
                                          type="button"
                                          onClick={() => {
                                            setEditingItemWeekdays(prev =>
                                              prev.includes(day.val)
                                                ? prev.filter((d) => d !== day.val)
                                                : [...prev, day.val]
                                            );
                                          }}
                                          className={`w-7 h-7 rounded-md text-[10px] font-bold transition-all flex items-center justify-center cursor-pointer select-none border ${
                                            isSelected
                                              ? 'bg-brand-purple border-transparent text-white shadow-sm'
                                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100'
                                          }`}
                                          title={day.title}
                                        >
                                          {day.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Form submit/cancel actions row */}
                              <div className="flex items-center justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingItemId(null)}
                                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-semibold rounded-lg transition-colors cursor-pointer select-none"
                                >
                                  Cancelar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveItemEdit(item.id)}
                                  className="px-3 py-1.5 bg-gradient-to-r from-brand-purple to-indigo-600 text-white text-[10px] font-semibold rounded-lg shadow-sm hover:opacity-95 transition-all cursor-pointer select-none"
                                >
                                  Salvar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col">
                              <span
                                onDoubleClick={() => handleStartEditingItem(item)}
                                onClick={() => handleStartEditingItem(item)}
                                className={`block font-body text-sm text-slate-800 dark:text-slate-100 truncate cursor-pointer transition-all ${
                                  item.completed
                                    ? 'line-through text-slate-400 dark:text-slate-500 italic'
                                    : 'hover:text-brand-purple'
                                }`}
                                title="Clique com toque simples ou duplo para editar"
                              >
                                {item.content}
                              </span>
                              
                              {/* Schedule indicators line */}
                              {(item.dueDate || item.dueTime || (item.recurrence && item.recurrence !== 'once')) && (
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-slate-450 dark:text-slate-500 select-none font-geist">
                                  {item.dueDate && (
                                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
                                      <Calendar className="w-3 h-3 text-brand-purple" />
                                      {formatBeautifulDate(item.dueDate)}
                                    </span>
                                  )}
                                  {item.dueTime && (
                                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
                                      <Clock className="w-3 h-3 text-brand-blue" />
                                      {item.dueTime}
                                    </span>
                                  )}
                                  {item.recurrence && item.recurrence !== 'once' && (
                                    <span className="flex items-center gap-1 bg-brand-purple/10 text-brand-purple dark:text-[#a074ff] px-1.5 py-0.5 rounded font-semibold">
                                      <Repeat className="w-3 h-3" />
                                      {item.recurrence === 'daily' 
                                        ? 'Todo dia' 
                                        : item.weekdays && item.weekdays.length > 0
                                          ? `Semanal (${item.weekdays.map(d => ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d]).join(', ')})`
                                          : 'Uma vez por semana'}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
 
                      {/* Right: action edit / delete tools */}
                      <div className="flex items-center gap-1.5 opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 shrink-0 transition-opacity">
                        {isEditing ? (
                          <button
                            onClick={() => handleSaveItemEdit(item.id)}
                            className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-full transition-colors cursor-pointer"
                            title="Salvar alteração"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStartEditingItem(item)}
                            className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                            title="Editar conteúdo"
                            aria-label="Editar item"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50/20 rounded-full transition-colors cursor-pointer"
                          title="Remover item"
                          aria-label="Excluir item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
function formatBeautifulDate(dateStr?: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts.map(Number);
  
  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];
  return `${day} de ${months[month - 1]}`;
}

export { EditListScreen };
