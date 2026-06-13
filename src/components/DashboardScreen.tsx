/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  Briefcase,
  ShoppingCart,
  GraduationCap,
  Plane,
  Dumbbell,
  Search,
  Moon,
  Sun,
  Plus,
  MoreVertical,
  Calendar,
  Users,
  Archive,
  CheckCircle2,
  TrendingUp,
  LogOut,
  FolderPlus,
  Trash2,
  X,
  Edit2,
  Check,
  Share2,
  UserPlus,
  Clock,
  Repeat
} from 'lucide-react';
import { List, ListItem } from '../types';
import Logo from './Logo';

interface DashboardScreenProps {
  lists: List[];
  userName: string;
  userEmail: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  onSelectList: (listId: string) => void;
  onAddList: (name: string, icon: string, color: string) => void;
  onDeleteList: (listId: string) => void;
  activeTab: 'lists' | 'today' | 'shared';
  onSelectTab: (tab: 'lists' | 'today' | 'shared') => void;
  onToggleItemComplete: (listId: string, itemId: string) => void;
  onDeleteItem: (listId: string, itemId: string) => void;
  onUpdateItemContent: (
    listId: string,
    itemId: string,
    newContent: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => void;
  onAddTodayTask: (
    content: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => void;
  onInviteMember: (listId: string, emailOrName: string) => void;
}

// Map slug names to actual Lucide component icons
export const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  'shopping-cart': ShoppingCart,
  'graduation-cap': GraduationCap,
  plane: Plane,
  dumbbells: Dumbbell,
  calendar: Calendar,
  group: Users,
  archive: Archive
};

export const COLOR_PRESETS = [
  { name: 'Roxo Elétrico', value: 'from-brand-purple to-indigo-600', text: 'text-brand-purple', bg: 'bg-brand-purple/10' },
  { name: 'Ciano Vibrante', value: 'from-teal-500 to-cyan-500', text: 'text-cyan-500', bg: 'bg-cyan-500/10' },
  { name: 'Fúcsia Néon', value: 'from-violet-500 to-fuchsia-500', text: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10' },
  { name: 'Laranja Solar', value: 'from-orange-500 to-rose-500', text: 'text-orange-500', bg: 'bg-orange-500/10' },
  { name: 'Esmeralda Calma', value: 'from-emerald-500 to-teal-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10' }
];

export default function DashboardScreen({
  lists,
  userName,
  userEmail,
  darkMode,
  onToggleDarkMode,
  onLogout,
  onSelectList,
  onAddList,
  onDeleteList,
  activeTab,
  onSelectTab,
  onToggleItemComplete,
  onDeleteItem,
  onUpdateItemContent,
  onAddTodayTask,
  onInviteMember
}: DashboardScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('briefcase');
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0].value);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Profile triggers stateful dropdown list for 100% iframe compliance
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Invite collaborators action states
  const [inviteModalListId, setInviteModalListId] = useState<string | null>(null);
  const [inviteMemberInput, setInviteMemberInput] = useState('');

  // Inline editing inside Today View tasks lists
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemText, setEditingItemText] = useState('');
  const [editingItemParentListId, setEditingItemParentListId] = useState<string | null>(null);
  const todayEditInputRef = useRef<HTMLInputElement>(null);

  // State to support creating a new task straight for Today's Planner
  const [todayNewTaskText, setTodayNewTaskText] = useState('');

  // Helper date generators for exact local tz calculations
  const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTodayDayOfWeek = () => {
    return new Date().getDay();
  };

  const todayStr = getTodayDateString();
  const todayDayOfWeek = getTodayDayOfWeek();

  // New task scheduling states for Today's Quick Planner
  const [todayNewTaskDueDate, setTodayNewTaskDueDate] = useState(todayStr);
  const [todayNewTaskDueTime, setTodayNewTaskDueTime] = useState('');
  const [todayNewTaskRecurrence, setTodayNewTaskRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');
  const [todayNewTaskWeekdays, setTodayNewTaskWeekdays] = useState<number[]>([]);

  // Editing state for full task details in DashboardScreen (Today Planner)
  const [editingItemDueDate, setEditingItemDueDate] = useState('');
  const [editingItemDueTime, setEditingItemDueTime] = useState('');
  const [editingItemRecurrence, setEditingItemRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');
  const [editingItemWeekdays, setEditingItemWeekdays] = useState<number[]>([]);

  // Filter lists based on search
  const filteredLists = lists.filter((list) =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Only shows lists containing at least 1 collaborator in Shared list tab
  const sharedFilteredLists = filteredLists.filter(
    (l) => l.members && l.members.length > 0
  );

  // Gather all items to compose "Para Hoje" view
  const allTasks = lists.flatMap((list) =>
    list.items.map((item) => ({
      ...item,
      listId: list.id,
      listName: list.name,
      listColor: list.color,
      listIcon: list.icon
    }))
  );

  // Filter tasks specifically scheduled or recurring for Today
  const todayTasks = allTasks.filter((item) => {
    if (!item.dueDate && !item.recurrence && !item.weekdays) {
      return false;
    }
    if (item.dueDate === todayStr) {
      return true;
    }
    if (item.recurrence === 'daily') {
      return true;
    }
    if (item.recurrence === 'weekly') {
      if (item.weekdays && item.weekdays.includes(todayDayOfWeek)) {
        return true;
      }
      if (item.dueDate) {
        const parts = item.dueDate.split('-');
        if (parts.length === 3) {
          const [y, m, d] = parts.map(Number);
          const itemDayOfWeek = new Date(y, m - 1, d).getDay();
          if (itemDayOfWeek === todayDayOfWeek) {
            return true;
          }
        }
      }
    }
    return false;
  });

  // Total active tasks across all lists
  const totalTasks = allTasks.length;
  const activeCompletedCount = allTasks.filter((item) => item.completed).length;
  const activePendingCount = totalTasks - activeCompletedCount;

  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    onAddList(newListName.trim(), selectedIcon, selectedColor);
    
    // Reset state and close modal
    setNewListName('');
    setSelectedIcon('briefcase');
    setSelectedColor(COLOR_PRESETS[0].value);
    setIsModalOpen(false);
  };

  const toggleListMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Avoid triggering list select navigation
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Tem certeza de que deseja excluir esta lista?')) {
      onDeleteList(id);
    }
    setActiveMenuId(null);
  };

  const handleStartEditingTodayItem = (listId: string, item: ListItem) => {
    setEditingItemParentListId(listId);
    setEditingItemId(item.id);
    setEditingItemText(item.content);
    setEditingItemDueDate(item.dueDate || '');
    setEditingItemDueTime(item.dueTime || '');
    setEditingItemRecurrence(item.recurrence || 'once');
    setEditingItemWeekdays(item.weekdays || []);
    setTimeout(() => {
      todayEditInputRef.current?.focus();
    }, 50);
  };

  const handleSaveTodayItemEdit = (listId: string, itemId: string) => {
    if (editingItemText.trim()) {
      onUpdateItemContent(
        listId,
        itemId,
        editingItemText.trim(),
        editingItemDueDate || undefined,
        editingItemDueTime || undefined,
        editingItemRecurrence !== 'once' ? editingItemRecurrence : undefined,
        editingItemRecurrence === 'weekly' && editingItemWeekdays.length > 0 ? editingItemWeekdays : undefined
      );
    }
    setEditingItemId(null);
    setEditingItemParentListId(null);
  };

  const handleTodayAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todayNewTaskText.trim()) return;
    onAddTodayTask(
      todayNewTaskText.trim(),
      todayNewTaskDueDate || undefined,
      todayNewTaskDueTime || undefined,
      todayNewTaskRecurrence !== 'once' ? todayNewTaskRecurrence : undefined,
      todayNewTaskRecurrence === 'weekly' && todayNewTaskWeekdays.length > 0 ? todayNewTaskWeekdays : undefined
    );
    setTodayNewTaskText('');
    setTodayNewTaskDueTime('');
    setTodayNewTaskRecurrence('once');
    setTodayNewTaskWeekdays([]);
    // Default next tasks back to today
    setTodayNewTaskDueDate(todayStr);
  };

  const handleOpenInvite = (e: React.MouseEvent, listId: string) => {
    e.stopPropagation();
    setInviteModalListId(listId);
    setInviteMemberInput('');
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteModalListId || !inviteMemberInput.trim()) return;
    onInviteMember(inviteModalListId, inviteMemberInput.trim());
    setInviteMemberInput('');
    setInviteModalListId(null);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#131b2e] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Dynamic Background Atmospheric effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-purple/5 dark:bg-brand-purple/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-brand-blue/5 dark:bg-brand-blue/5 blur-[120px]" />
      </div>

      {/* Top Header Navigation bar */}
      <header className="fixed top-0 left-0 w-full z-40 bg-white/85 dark:bg-[#131b2e]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/45 h-16 px-4 md:px-8 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <Logo size="sm" showText={true} textSize="text-2xl" className="flex-row items-center gap-1.5" />
        </div>

        {/* Global actions: search, lights and avatar */}
        <div className="flex items-center gap-3">
          {/* Search bar Desktop */}
          <div className="hidden md:flex relative w-64">
            <span className="absolute inset-y-0 left-3 flex items-center pr-2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-xs outline-none focus:ring-2 focus:ring-brand-blue/30 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
              placeholder="Pesquisar listas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Theme mode switcher */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 text-brand-purple dark:text-[#a074ff] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-95 cursor-pointer"
            aria-label="Alternar tema"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Logged Dropdown Profile trigger */}
          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-3 relative">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold leading-none">{userName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{userEmail}</p>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="w-8 h-8 rounded-full border-2 border-brand-blue overflow-hidden cursor-pointer flex items-center justify-center bg-slate-200 dark:bg-slate-800"
                aria-label="Perfil do usuário"
              >
                <div className="text-xs font-bold text-brand-purple uppercase">{userName.charAt(0)}</div>
              </button>
              
              {/* Dropdown menu list (State controlled to guarantee 100% responsiveness) */}
              {isProfileOpen && (
                <>
                  {/* Invisible backdrop to dismiss with a tap */}
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 top-9 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-fade-in text-slate-800 dark:text-slate-200">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[11px] font-geist text-slate-400">
                      Olá, {userName}!
                    </div>
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 flex items-center gap-2 transition-colors outline-none cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair da Conta
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* SideNavBar layout and Main scroll layout wrapper */}
      <div className="flex pt-16 min-h-[calc(100vh-4rem)] relative z-10">
        
        {/* Desktop sidebar */}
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

          {/* Quick List triggers at bottom sidebar */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-indigo-600 text-white font-semibold text-xs shadow-md shadow-brand-purple/20 hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2 outline-none cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nova Lista
            </button>
          </div>
        </aside>

        {/* Main Content scrollable panel */}
        <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20">
          <div className="max-w-[1200px] mx-auto space-y-8">
            
            {/* 1. VIEW TAB: MINHAS LISTAS (ALL LISTS) */}
            {activeTab === 'lists' && (
              <>
                <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-50 leading-tight">
                      Minhas Listas
                    </h2>
                    <p className="text-sm font-geist text-slate-500 dark:text-slate-400 mt-1">
                      Gerencie suas tarefas e projetos com foco, controle e clareza.
                    </p>
                  </div>

                  {/* Status active details */}
                  <div className="flex gap-2 shrink-0">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold font-geist uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                      {lists.length} Listas
                    </span>
                    
                    <span className="px-3 py-1 rounded-full bg-brand-blue/10 text-brand-blue text-[10px] font-bold font-geist uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-blue shrink-0 animate-pulse" />
                      {activePendingCount} Ativas
                    </span>

                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold font-geist uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      {activeCompletedCount} Concluídas
                    </span>
                  </div>
                </section>

                {/* Mobile Search input */}
                <div className="md:hidden relative w-full mb-4">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-purple/20 text-slate-800 dark:text-slate-100"
                    placeholder="Pesquisar listas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Bento Grid cards layout */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLists.map((list) => {
                    const totalItems = list.items.length;
                    const completedItems = list.items.filter((item) => item.completed).length;
                    const progressPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

                    // Dynamically resolve custom Lucide icon
                    const ListIconComponent = ICON_MAP[list.icon] || Briefcase;

                    return (
                      <div
                        key={list.id}
                        onClick={() => onSelectList(list.id)}
                        className="glass-card hover:shadow-xl hover:shadow-brand-purple/5 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 flex flex-col gap-4 group cursor-pointer relative overflow-hidden transform hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900"
                      >
                        {/* Visual gradient background overlay on hover */}
                        <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-brand-purple/10 to-brand-blue/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

                        {/* Icon header & action tools */}
                        <div className="flex justify-between items-center relative z-10">
                          <div className="flex items-center gap-2">
                            <div className={`p-3 bg-gradient-to-tr ${list.color} text-white rounded-xl shadow-lg shadow-indigo-500/10`}>
                              <ListIconComponent className="w-5 h-5" />
                            </div>

                            {/* Circular avatar bubbles for members */}
                            {list.members && list.members.length > 0 && (
                              <div className="flex -space-x-2 overflow-hidden pl-1">
                                {list.members.map((member, idx) => (
                                  <div
                                    key={idx}
                                    title={member}
                                    className="w-6 h-6 rounded-full border border-white dark:border-slate-900 bg-brand-purple font-display font-bold text-[9px] text-white flex items-center justify-center shrink-0 uppercase shadow-sm"
                                  >
                                    {member.substring(0, 2)}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            {/* Invite button */}
                            <button
                              type="button"
                              onClick={(e) => handleOpenInvite(e, list.id)}
                              className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                              title="Convidar colaborador"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>

                            {/* Dropdown category config tool */}
                            <div className="relative">
                              <button
                                onClick={(e) => toggleListMenu(e, list.id)}
                                className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors outline-none cursor-pointer"
                                aria-label="Opções da lista"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {/* Inline list control dropdown */}
                              {activeMenuId === list.id && (
                                <div className="absolute right-0 top-8 w-28 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1 z-30 animate-fade-in text-slate-800 dark:text-slate-200">
                                  <button
                                    onClick={(e) => handleDelete(e, list.id)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10 flex items-center gap-1.5 transition-colors outline-none font-geist cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Excluir
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* List Description information */}
                        <div className="relative z-10 flex-1">
                          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 group-hover:text-brand-purple transition-colors leading-snug">
                            {list.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-geist">
                            {totalItems} {totalItems === 1 ? 'item' : 'itens'} {totalItems > 0 && `• {completedItems} concluídos`}
                          </p>
                        </div>

                        {/* Horizontal ProgressBar container */}
                        <div className="relative z-10 w-full mt-2">
                          <div className="flex justify-between items-center text-[10px] font-bold font-geist mb-1 uppercase tracking-wider">
                            <span className="text-slate-400 dark:text-slate-500">Progresso</span>
                            <span className="text-brand-purple dark:text-brand-blue">{progressPercentage}%</span>
                          </div>
                          <div className="w-full bg-slate-200/50 dark:bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`bg-gradient-to-r ${list.color} h-full rounded-full transition-all duration-500`}
                              style={{ width: `${progressPercentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Dotted call-to-action button to create new list */}
                  <div
                    onClick={() => setIsModalOpen(true)}
                    className="border-2 border-dashed border-slate-350 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-brand-purple/50 hover:bg-brand-purple/5 dark:hover:bg-brand-purple/5 transition-all cursor-pointer group min-h-[168px] bg-white/50 dark:bg-slate-900/10"
                  >
                    <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center group-hover:bg-brand-purple group-hover:text-white transition-all duration-300">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-xs text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                      Criar Nova Lista
                    </span>
                  </div>
                </section>
              </>
            )}

            {/* 2. VIEW TAB: PARA HOJE (DAILY PLANNER) */}
            {activeTab === 'today' && (
              <div className="space-y-6 animate-fade-in">
                <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-50 leading-tight">
                      Para Hoje
                    </h2>
                    <p className="text-sm font-geist text-slate-500 dark:text-slate-400 mt-1">
                      Visualização unificada de todo o seu cronograma e tarefas diárias.
                    </p>
                  </div>

                  {/* Stat circular progression */}
                  <div className="flex items-center gap-3 bg-slate-100/55 dark:bg-slate-950/40 px-4 py-2.5 rounded-xl shrink-0 border border-slate-200/40 dark:border-slate-800/60 font-geist">
                    <div className="text-right">
                      <div className="text-xs font-bold leading-none">Status de Hoje</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                        {completedTodayItems().length} de {allTasks.length} feitos
                      </div>
                    </div>
                    <div className="relative w-10.5 h-10.5 flex items-center justify-center text-xs font-bold font-display">
                      {progressTodayPercentage()}%
                    </div>
                  </div>
                </section>

                {/* Direct quick insert field for Today's schedule */}
                <section className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-4 shadow-sm">
                  <form onSubmit={handleTodayAddTaskSubmit} className="space-y-4">
                    <div className="relative group/add">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pr-2 text-slate-400 group-focus-within/add:text-brand-blue">
                        <Plus className="w-5 h-5" />
                      </span>
                      <input
                        type="text"
                        required
                        className="w-full py-3.5 pl-12 pr-28 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/65 rounded-xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 text-slate-800 dark:text-slate-100 shadow-inner placeholder:text-slate-400"
                        placeholder="Escreva uma nova tarefa diária... (Será salva na sua primeira lista)"
                        value={todayNewTaskText}
                        onChange={(e) => setTodayNewTaskText(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={!todayNewTaskText.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-gradient-to-r from-brand-purple to-indigo-600 text-white rounded-xl text-xs font-semibold hover:opacity-95 shadow-sm active:scale-95 disabled:opacity-40 select-none outline-none cursor-pointer"
                      >
                        Adicionar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                      {/* Date Selection */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-brand-purple" /> Data Limite
                        </label>
                        <input
                          type="date"
                          className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 bg-transparent text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none"
                          value={todayNewTaskDueDate}
                          onChange={(e) => {
                            if (e.target.value) {
                              setTodayNewTaskDueDate(e.target.value);
                            }
                          }}
                        />
                      </div>

                      {/* Time Selection */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-brand-blue" /> Horário (Opcional)
                        </label>
                        <input
                          type="time"
                          className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 bg-transparent text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none"
                          value={todayNewTaskDueTime}
                          onChange={(e) => setTodayNewTaskDueTime(e.target.value)}
                        />
                      </div>

                      {/* Recurrence Selection */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Repeat className="w-3.5 h-3.5 text-indigo-500" /> Repetição
                        </label>
                        <select
                          className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-2 text-slate-700 dark:text-slate-300 focus:border-brand-purple/50 text-xs outline-none cursor-pointer"
                          value={todayNewTaskRecurrence}
                          onChange={(e) => {
                            setTodayNewTaskRecurrence(e.target.value as 'once' | 'daily' | 'weekly');
                            if (e.target.value !== 'weekly') {
                              setTodayNewTaskWeekdays([]);
                            }
                          }}
                        >
                          <option value="once">Não repete (Uma vez)</option>
                          <option value="daily">Todo dia</option>
                          <option value="weekly">Semanal (Escolher dias)</option>
                        </select>
                      </div>
                    </div>

                    {/* Weekdays Selector for addition */}
                    {todayNewTaskRecurrence === 'weekly' && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-250/40 dark:border-slate-850 space-y-1.5 animate-fade-in">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Selecione os dias da semana para repetir na agenda:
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
                            const isSelected = todayNewTaskWeekdays.includes(day.val);
                            return (
                              <button
                                key={day.val}
                                type="button"
                                onClick={() => {
                                  setTodayNewTaskWeekdays(prev =>
                                    prev.includes(day.val)
                                      ? prev.filter((d) => d !== day.val)
                                      : [...prev, day.val]
                                  );
                                }}
                                className={`w-8 h-8 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center cursor-pointer select-none border ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-brand-purple to-indigo-600 border-transparent text-white shadow-sm'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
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
 
                {/* List today's tasks unified */}
                <div className="space-y-2.5">
                  {todayTasks.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center gap-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 opacity-60" />
                      <p className="font-display font-semibold text-base text-slate-700 dark:text-slate-300">
                        Nenhuma tarefa agendada para hoje!
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm">
                        As tarefas que você cadastrar com data de hoje, "todo dia", ou recorrente semanal correspondente aparecerão aqui.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Active Pending tasks */}
                      <div className="space-y-2">
                        {todayTasks.map((item) => {
                          const isEditing = editingItemId === item.id && editingItemParentListId === item.listId;

                          return (
                            <div
                              key={`${item.listId}-${item.id}`}
                              className={`flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 rounded-2xl shadow-sm hover:translate-x-1 group/item transition-all duration-300 ${
                                item.completed ? 'opacity-65 bg-slate-50/50 dark:bg-slate-950/20' : ''
                              }`}
                            >
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                {/* Checkbox toggler */}
                                <input
                                  type="checkbox"
                                  className="checkbox-custom w-5.5 h-5.5 rounded border-2 border-slate-300 dark:border-slate-700 text-brand-purple bg-transparent cursor-pointer shrink-0 focus:ring-0"
                                  checked={item.completed}
                                  onChange={() => onToggleItemComplete(item.listId, item.id)}
                                />

                                {/* Interactive Inline Edit or view content */}
                                <div className="flex-1 min-w-0">
                                  {isEditing ? (
                                    <div className="bg-slate-50 dark:bg-slate-950/80 p-3 rounded-xl border border-indigo-500/30 space-y-3 shadow-inner my-1">
                                      <div className="flex flex-col gap-1">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                          Texto da Tarefa
                                        </label>
                                        <input
                                          ref={todayEditInputRef}
                                          type="text"
                                          className="w-full py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg font-body text-sm outline-none text-slate-900 dark:text-slate-50 focus:ring-1 focus:ring-brand-purple"
                                          value={editingItemText}
                                          onChange={(e) => setEditingItemText(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveTodayItemEdit(item.listId, item.id);
                                            if (e.key === 'Escape') setEditingItemId(null);
                                          }}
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
                                          onClick={() => handleSaveTodayItemEdit(item.listId, item.id)}
                                          className="px-3 py-1.5 bg-gradient-to-r from-brand-purple to-indigo-600 text-white text-[10px] font-semibold rounded-lg shadow-sm hover:opacity-95 transition-all cursor-pointer select-none"
                                        >
                                          Salvar
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col gap-1">
                                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                                        <span
                                          onClick={() => handleStartEditingTodayItem(item.listId, item)}
                                          className={`block font-body text-sm text-slate-800 dark:text-slate-100 truncate cursor-pointer transition-all ${
                                            item.completed ? 'line-through text-slate-400 dark:text-slate-500 italic' : 'hover:text-brand-purple'
                                          }`}
                                          title="Clique para editar"
                                        >
                                          {item.content}
                                        </span>
                                        
                                        {/* Category badge Tag */}
                                        <span className={`px-2 py-0.5 max-w-fit rounded-full text-[9px] font-bold text-white bg-gradient-to-r ${item.listColor} shrink-0`}>
                                          {item.listName}
                                        </span>
                                      </div>

                                      {/* Schedule details sub-label row in Today planner */}
                                      {(item.dueDate || item.dueTime || (item.recurrence && item.recurrence !== 'once')) && (
                                        <div className="flex flex-wrap items-center gap-1.5 text-[9px] text-slate-400 dark:text-slate-500 font-medium select-none font-geist">
                                          {item.dueDate && (
                                            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
                                              <Calendar className="w-2.5 h-2.5 text-brand-purple" />
                                              {formatBeautifulDate(item.dueDate)}
                                            </span>
                                          )}
                                          {item.dueTime && (
                                            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
                                              <Clock className="w-2.5 h-2.5 text-brand-blue" />
                                              {item.dueTime}
                                            </span>
                                          )}
                                          {item.recurrence && item.recurrence !== 'once' && (
                                            <span className="flex items-center gap-1 bg-brand-purple/10 text-brand-purple dark:text-[#a074ff] px-1.5 py-0.5 rounded font-semibold">
                                              <Repeat className="w-2.5 h-2.5" />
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

                              {/* Action buttons */}
                              <div className="flex items-center gap-1.5 opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 shrink-0 transition-opacity">
                                {isEditing ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSaveTodayItemEdit(item.listId, item.id)}
                                    className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-full transition-colors cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditingTodayItem(item.listId, item)}
                                    className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                                    aria-label="Editar item"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.listId, item.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50/20 rounded-full transition-colors cursor-pointer"
                                  aria-label="Excluir item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 3. VIEW TAB: COMPARTILHADAS (SHARED COLLABORATIVE) */}
            {activeTab === 'shared' && (
              <div className="space-y-6 animate-fade-in">
                <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-50 leading-tight">
                      Listas Compartilhadas
                    </h2>
                    <p className="text-sm font-geist text-slate-500 dark:text-slate-400 mt-1">
                      Gerenciamento colaborativo de tarefas com colegas, parceiros e familiares.
                    </p>
                  </div>

                  <span className="px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-500 text-[10px] font-bold font-geist uppercase tracking-wider max-w-fit">
                    Modo Colaborativo Ativo
                  </span>
                </section>

                {/* Shared lists grid renderer */}
                {sharedFilteredLists.length === 0 ? (
                  <div className="text-center py-16 bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center gap-4">
                    <Users className="w-12 h-12 text-brand-purple opacity-70" />
                    <p className="font-display font-bold text-base text-slate-700 dark:text-slate-300">
                      Nenhuma lista compartilhada ativa no momento!
                    </p>
                    <p className="text-xs text-slate-450 dark:text-slate-500 max-w-md">
                      Compartilhar seu trabalho aumenta a eficiência. Clique no ícone de bonecos ou no botão de compartilhar de qualquer lista no painel principal para convidar colaboradores reais.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectTab('lists')}
                      className="px-4 py-2 bg-gradient-to-r from-brand-purple to-indigo-600 text-white rounded-xl text-xs font-semibold hover:opacity-95 transition-all outline-none cursor-pointer"
                    >
                      Ver minhas listas e compartilhar
                    </button>
                  </div>
                ) : (
                  <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sharedFilteredLists.map((list) => {
                      const totalItems = list.items.length;
                      const completedItems = list.items.filter((item) => item.completed).length;
                      const progressPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
                      const ListIconComponent = ICON_MAP[list.icon] || Briefcase;

                      return (
                        <div
                          key={list.id}
                          onClick={() => onSelectList(list.id)}
                          className="glass-card hover:shadow-xl hover:shadow-brand-purple/5 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 flex flex-col gap-4 group cursor-pointer relative overflow-hidden transform hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900 animate-fade-in"
                        >
                          <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-brand-purple/10 to-brand-blue/5 rounded-full blur-xl group-hover:scale-150 transition-all pointer-events-none" />

                          <div className="flex justify-between items-center relative z-10">
                            <div className="flex items-center gap-2">
                              <div className={`p-3 bg-gradient-to-tr ${list.color} text-white rounded-xl shadow-lg shadow-indigo-500/10 shrink-0`}>
                                <ListIconComponent className="w-5 h-5" />
                              </div>

                              {/* Members circle tag bubbles */}
                              <div className="flex -space-x-2 overflow-hidden pl-1">
                                {list.members?.map((member, idx) => (
                                  <div
                                    key={idx}
                                    title={member}
                                    className="w-6 h-6 rounded-full border border-white dark:border-slate-900 bg-brand-purple font-display font-bold text-[9px] text-white flex items-center justify-center shrink-0 uppercase shadow-sm"
                                  >
                                    {member.substring(0, 2)}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Share trigger button */}
                            <button
                              type="button"
                              onClick={(e) => handleOpenInvite(e, list.id)}
                              className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                              title="Adicionar mais pessoas"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="relative z-10 flex-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">
                              {list.members?.length || 0} Membros ativos
                            </span>
                            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 group-hover:text-brand-purple transition-colors leading-snug">
                              {list.name}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-geist">
                              {totalItems} {totalItems === 1 ? 'item' : 'itens'} {totalItems > 0 && `• ${completedItems} concluídos`}
                            </p>
                          </div>

                          {/* Individual Progress bar */}
                          <div className="relative z-10 w-full mt-2">
                            <div className="flex justify-between items-center text-[10px] font-bold font-geist mb-1 uppercase tracking-wider">
                              <span className="text-slate-400 dark:text-slate-500">Progresso</span>
                              <span className="text-brand-purple dark:text-indigo-500">{progressPercentage}%</span>
                            </div>
                            <div className="w-full bg-slate-200/50 dark:bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`bg-gradient-to-r ${list.color} h-full rounded-full transition-all duration-500`}
                                style={{ width: `${progressPercentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                )}
              </div>
            )}

            {/* Dashboard stats & Upgrade card panel section */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 relative z-10">
              {/* Stat card 1: productivity summary inside list */}
              <div className="glass-card p-6 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl flex items-center gap-5 bg-white dark:bg-slate-900">
                <div className="relative w-24 h-24 shrink-0 select-none">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      className="text-slate-150 dark:text-slate-800"
                      cx="48"
                      cy="48"
                      fill="transparent"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="6"
                    />
                    <circle
                      className="text-brand-purple"
                      cx="48"
                      cy="48"
                      fill="transparent"
                      r="36"
                      stroke="currentColor"
                      strokeDasharray="226"
                      strokeDashoffset={226 - (226 * (lists.length > 0 ? progressGlobalPercentage() : 0)) / 100}
                      strokeWidth="6"
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-extrabold leading-none text-slate-800 dark:text-slate-100">
                      {lists.length > 0 ? progressGlobalPercentage() : 0}%
                    </span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500 mt-0.5" />
                  </div>
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-slate-800 dark:text-slate-50 text-base leading-tight mb-1">
                    Produtividade Global
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-geist">
                    Foco Geral: {activeCompletedCount} de {totalTasks} tarefas concluídas. Continue com todo o foco!
                  </p>
                </div>
              </div>

              {/* Stat card 2: premium service upgrade detail */}
              <div className="glass-card p-6 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden relative flex flex-col justify-between bg-white dark:bg-slate-900">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-gradient-to-br from-brand-purple/25 to-brand-blue/20 rounded-full blur-2xl opacity-60 pointer-events-none" />
                <div className="relative z-10">
                  <h4 className="font-display font-extrabold text-slate-800 dark:text-slate-50 text-base leading-tight mb-1">
                    Daluga Pro Premium
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-geist">
                    Libere listas compartilhadas ilimitadas para equipes, backups em nuvem permanentes e gráficos de produtividade.
                  </p>
                </div>
                <div className="relative z-10 mt-3 flex items-center gap-2">
                  <button 
                    onClick={() => alert('Daluga Premium: Em breve em produção!')}
                    className="px-3.5 py-1.5 bg-slate-800 dark:bg-white text-white dark:text-slate-900 border-none rounded-lg text-xs font-semibold hover:opacity-90 transition-all outline-none cursor-pointer"
                  >
                    Saber Mais
                  </button>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider font-geist">
                    Apenas R$ 9,90/mês
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Bottom navbar mobile (only shown on touch screens/mobile) */}
      <footer className="md:hidden fixed bottom-0 left-0 w-full bg-white/95 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-200/50 dark:border-slate-800/40 px-2 py-2 flex justify-around items-center z-40 shadow-xl">
        <button
          onClick={() => onSelectTab('lists')}
          className={`flex flex-col items-center gap-1 outline-none cursor-pointer ${
            activeTab === 'lists' ? 'text-brand-purple text-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <FolderPlus className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Listas</span>
        </button>

        <button
          onClick={() => onSelectTab('today')}
          className={`flex flex-col items-center gap-1 outline-none cursor-pointer ${
            activeTab === 'today' ? 'text-brand-purple text-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Hoje</span>
        </button>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-10.5 h-10.5 -mt-5 rounded-full bg-gradient-to-tr from-brand-purple to-indigo-600 dark:from-brand-purple to-brand-blue text-white shadow-lg shadow-brand-purple/30 flex items-center justify-center outline-none cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>

        <button
          onClick={() => onSelectTab('shared')}
          className={`flex flex-col items-center gap-1 outline-none cursor-pointer ${
            activeTab === 'shared' ? 'text-brand-purple text-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Partilhadas</span>
        </button>

        <button
          onClick={onLogout}
          className="flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500 hover:text-rose-500 outline-none cursor-pointer"
        >
          <LogOut className="w-5 h-5 text-rose-500" />
          <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Sair</span>
        </button>
      </footer>

      {/* MODAL CONFIG: Create list details */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 relative text-slate-800 dark:text-slate-200">
            
            {/* Modal header trigger */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-extrabold text-lg text-slate-805 dark:text-slate-50">
                Criar Nova Lista
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors outline-none cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form details */}
            <form onSubmit={handleCreateListSubmit} className="space-y-4">
              {/* NewListName Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-305 font-geist" htmlFor="newListName">
                  Nome da Lista
                </label>
                <input
                  id="newListName"
                  type="text"
                  required
                  placeholder="Ex: Tarefas de Casa, Viagem para Orlando..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-805 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-blue/30 outline-none text-slate-800 dark:text-slate-100 transition-colors"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                />
              </div>

              {/* Icon Selector list */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-305 font-geist">
                  Selecione um Ícone
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: 'briefcase', label: 'Trabalho' },
                    { key: 'shopping-cart', label: 'Compras' },
                    { key: 'graduation-cap', label: 'Estudo' },
                    { key: 'plane', label: 'Viagem' },
                    { key: 'dumbbells', label: 'Fitness' },
                    { key: 'calendar', label: 'Calendário' },
                    { key: 'group', label: 'Social' },
                    { key: 'archive', label: 'Arquivo' }
                  ].map((preset) => {
                    const PresetIcon = ICON_MAP[preset.key] || Briefcase;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setSelectedIcon(preset.key)}
                        title={preset.label}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all outline-none cursor-pointer ${
                          selectedIcon === preset.key
                            ? 'border-brand-purple bg-brand-purple/10 text-brand-purple'
                            : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <PresetIcon className="w-4 h-4" />
                        <span className="text-[9px] truncate w-full font-geist font-medium">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Presets selector list */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-305 font-geist">
                  Estilo Visual / Cor
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((colorPreset) => (
                    <button
                      key={colorPreset.value}
                      type="button"
                      onClick={() => setSelectedColor(colorPreset.value)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[9px] font-bold font-geist transition-all outline-none cursor-pointer ${
                        selectedColor === colorPreset.value
                          ? 'border-brand-purple ring-2 ring-brand-purple/20 bg-slate-50 dark:bg-slate-800 text-brand-purple'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full bg-gradient-to-tr ${colorPreset.value} shrink-0`} />
                      {colorPreset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons panel */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-305 rounded-xl text-xs font-semibold hover:opacity-90 outline-none cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-brand-purple to-indigo-600 text-white rounded-xl text-xs font-semibold hover:opacity-95 shadow-md shadow-brand-purple/20 outline-none cursor-pointer"
                >
                  Criar Lista
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styled Invitation Modal */}
      {inviteModalListId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 relative text-slate-800 dark:text-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-extrabold text-base text-slate-800 dark:text-slate-50">
                Convidar Colaborador
              </h3>
              <button
                type="button"
                onClick={() => setInviteModalListId(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full outline-none cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-405 font-geist" htmlFor="inviteName">
                  Nome do convidado
                </label>
                <input
                  id="inviteName"
                  type="text"
                  required
                  placeholder="Ex: Matheus Dias, julia@gmail.com..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-blue/30 outline-none text-slate-850 dark:text-slate-100 transition-colors"
                  value={inviteMemberInput}
                  onChange={(e) => setInviteMemberInput(e.target.value)}
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-geist">
                Ao convidar Matheus, as atualizações de tarefas nesta lista serão sincronizadas em tempo real com seu feed de produtividade.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInviteModalListId(null)}
                  className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl text-xs font-semibold hover:opacity-90 outline-none cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full py-2 bg-gradient-to-r from-brand-purple to-indigo-600 text-white rounded-xl text-xs font-semibold hover:opacity-95 shadow-md shadow-brand-purple/20 outline-none cursor-pointer"
                >
                  Enviar Convite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  // Helper stats methods
  function completedTodayItems() {
    return todayTasks.filter((item) => item.completed);
  }

  function progressTodayPercentage() {
    const total = todayTasks.length;
    const completed = completedTodayItems().length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

  function progressGlobalPercentage() {
    const total = allTasks.length;
    const completed = allTasks.filter((item) => item.completed).length;
    return total > 0 ? Math.round((completed / total) * 100) : 75;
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
}
export { DashboardScreen };
