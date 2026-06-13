/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ScreenState, List, User, ListItem } from './types';
import { INITIAL_LISTS, generateId } from './data';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import DashboardScreen from './components/DashboardScreen';
import EditListScreen from './components/EditListScreen';
import { auth, isFirebaseConfigured } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function App() {
  // Theme state: default to dark (matches the screenshot design), but persists nicely
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('daluga_theme');
    return saved ? saved === 'dark' : true;
  });

  // Screen routing state
  const [screen, setScreen] = useState<ScreenState>(() => {
    // If user is already logged in, show dashboard directly!
    const savedUser = localStorage.getItem('daluga_user');
    return savedUser ? 'dashboard' : 'login';
  });

  // Logged user credentials
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('daluga_user');
    return saved ? JSON.parse(saved) : null;
  });

  // User lists collection with support for persistent localStorage
  const [lists, setLists] = useState<List[]>(() => {
    const savedUser = localStorage.getItem('daluga_user');
    if (savedUser) {
      const userObj = JSON.parse(savedUser) as User;
      const emailLower = userObj.email.toLowerCase();
      const userLists = localStorage.getItem(`daluga_lists_${emailLower}`);
      if (userLists) {
        return JSON.parse(userLists);
      } else {
        if (emailLower === 'martins_do_grau@hotmail.com' || emailLower === 'teste@daluga.com') {
          return INITIAL_LISTS;
        } else {
          return [];
        }
      }
    }
    const saved = localStorage.getItem('daluga_lists');
    return saved ? JSON.parse(saved) : INITIAL_LISTS;
  });

  // Currently selected list for Edit screen
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  // Active tab state in Dashboard ('lists' | 'today' | 'shared')
  const [activeTab, setActiveTab] = useState<'lists' | 'today' | 'shared'>('lists');

  // Beautiful logout modal state to bypass iframe confirm dialog blocking
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Sync dark theme on load and change
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (darkMode) {
      root.classList.add('dark');
      body.classList.add('dark');
      root.style.backgroundColor = '#131b2e'; // enforce pure deep background
      body.style.backgroundColor = '#131b2e';
      localStorage.setItem('daluga_theme', 'dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
      root.style.backgroundColor = '#ffffff'; // enforce pure white light background
      body.style.backgroundColor = '#ffffff';
      localStorage.setItem('daluga_theme', 'light');
    }
  }, [darkMode]);

  // Synchronize Firebase Auth with App state
  useEffect(() => {
    if (!isFirebaseConfigured() || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const email = firebaseUser.email || '';
        const name = firebaseUser.displayName || email.split('@')[0];
        const newUser: User = { name, email };
        
        setCurrentUser(newUser);
        localStorage.setItem('daluga_user', JSON.stringify(newUser));
        
        // Load lists for this user
        const emailLower = email.toLowerCase();
        const userLists = localStorage.getItem(`daluga_lists_${emailLower}`);
        if (userLists) {
          setLists(JSON.parse(userLists));
        } else {
          if (emailLower === 'martins_do_grau@hotmail.com' || emailLower === 'teste@daluga.com') {
            setLists(INITIAL_LISTS);
          } else {
            setLists([]);
          }
        }
        setScreen('dashboard');
      } else {
        // Only clear session if we are actually using real Firebase Auth and user logged out
        const savedUserStr = localStorage.getItem('daluga_user');
        if (savedUserStr) {
          const savedUser = JSON.parse(savedUserStr);
          // If the user was mock, don't auto-disconnect them on first load if we are configured.
          // But to be secure, if the web page has real Firebase initialized, any guest can be logs out
          // so they don't corrupt sessions. Let's safely sign out the session.
          setCurrentUser(null);
          localStorage.removeItem('daluga_user');
          setScreen('login');
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync lists to localStorage automatically whenever they change
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`daluga_lists_${currentUser.email.toLowerCase()}`, JSON.stringify(lists));
    }
    localStorage.setItem('daluga_lists', JSON.stringify(lists));
  }, [lists, currentUser]);

  // Handle successful login
  const handleLoginSuccess = (name: string, email: string) => {
    const newUser: User = { name, email };
    setCurrentUser(newUser);
    localStorage.setItem('daluga_user', JSON.stringify(newUser));
    
    // Load lists for this user
    const emailLower = email.toLowerCase();
    const userLists = localStorage.getItem(`daluga_lists_${emailLower}`);
    if (userLists) {
      setLists(JSON.parse(userLists));
    } else {
      if (emailLower === 'martins_do_grau@hotmail.com' || emailLower === 'teste@daluga.com') {
        setLists(INITIAL_LISTS);
      } else {
        setLists([]);
      }
    }
    setScreen('dashboard');
  };

  // Handle successful registration
  const handleRegisterSuccess = (name: string, email: string) => {
    const newUser: User = { name, email };
    setCurrentUser(newUser);
    localStorage.setItem('daluga_user', JSON.stringify(newUser));
    
    // New users MUST have empty lists!
    setLists([]);
    localStorage.setItem(`daluga_lists_${email.toLowerCase()}`, JSON.stringify([]));
    
    setScreen('dashboard');
  };

  // Logout session
  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  // Add list category
  const handleAddList = (name: string, icon: string, color: string) => {
    const newList: List = {
      id: generateId(),
      name,
      icon,
      color,
      createdAt: 'Criada hoje',
      items: [],
      members: []
    };
    setLists((prev) => [...prev, newList]);
  };

  // Delete list category
  const handleDeleteList = (listId: string) => {
    setLists((prev) => prev.filter((l) => l.id !== listId));
    if (selectedListId === listId) {
      setSelectedListId(null);
      setScreen('dashboard');
    }
  };

  // Select a list to edit its tasks
  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
    setScreen('edit');
  };

  // Update specific list name in-place
  const handleUpdateListName = (newName: string) => {
    if (!selectedListId) return;
    setLists((prev) =>
      prev.map((l) => (l.id === selectedListId ? { ...l, name: newName } : l))
    );
  };

  // Add new task item inside active list
  const handleAddItem = (
    content: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => {
    if (!selectedListId) return;
    const newItem: ListItem = {
      id: generateId(),
      content,
      completed: false,
      order: 0,
      dueDate,
      dueTime,
      recurrence,
      weekdays
    };

    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== selectedListId) return l;
        const updatedItems = [...l.items, { ...newItem, order: l.items.length }];
        return { ...l, items: updatedItems };
      })
    );
  };

  // Global interactions (e.g. from Today view)
  const handleToggleItemCompleteGlobal = (listId: string, itemId: string) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          )
        };
      })
    );
  };

  const handleDeleteItemGlobal = (listId: string, itemId: string) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.filter((item) => item.id !== itemId)
        };
      })
    );
  };

  const handleUpdateItemContentGlobal = (
    listId: string,
    itemId: string,
    newContent: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  content: newContent,
                  dueDate: dueDate,
                  dueTime: dueTime,
                  recurrence: recurrence,
                  weekdays: weekdays
                }
              : item
          )
        };
      })
    );
  };

  const handleAddTodayTask = (
    content: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => {
    if (lists.length === 0) return;
    const defaultListId = lists[0].id;
    const newItem: ListItem = {
      id: generateId(),
      content,
      completed: false,
      order: lists[0].items.length,
      dueDate,
      dueTime,
      recurrence,
      weekdays
    };
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== defaultListId) return l;
        return { ...l, items: [...l.items, newItem] };
      })
    );
  };

  // Invite dynamic member to shared list
  const handleInviteMember = (listId: string, emailOrName: string) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        const currentMembers = l.members || [];
        if (currentMembers.includes(emailOrName)) return l;
        return { ...l, members: [...currentMembers, emailOrName] };
      })
    );
  };

  // Update task name string
  const handleUpdateItemContent = (
    itemId: string,
    newContent: string,
    dueDate?: string,
    dueTime?: string,
    recurrence?: 'once' | 'daily' | 'weekly',
    weekdays?: number[]
  ) => {
    if (!selectedListId) return;
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== selectedListId) return l;
        const updatedItems = l.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                content: newContent,
                dueDate: dueDate,
                dueTime: dueTime,
                recurrence: recurrence,
                weekdays: weekdays
              }
            : item
        );
        return { ...l, items: updatedItems };
      })
    );
  };

  // Toggle task complete / pending checkout check custom
  const handleToggleItemComplete = (itemId: string) => {
    if (!selectedListId) return;
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== selectedListId) return l;
        const updatedItems = l.items.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        return { ...l, items: updatedItems };
      })
    );
  };

  // Delete item from list tasks collection
  const handleDeleteItem = (itemId: string) => {
    if (!selectedListId) return;
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== selectedListId) return l;
        const updatedItems = l.items.filter((item) => item.id !== itemId);
        // Reset order positions cleanly
        const reorderedItems = updatedItems.map((item, idx) => ({ ...item, order: idx }));
        return { ...l, items: reorderedItems };
      })
    );
  };

  // Reorder task positions up or down
  const handleReorderItem = (currentIndex: number, direction: 'up' | 'down') => {
    if (!selectedListId) return;

    setLists((prevLists) => {
      return prevLists.map((list) => {
        if (list.id !== selectedListId) return list;

        const newItems = [...list.items];
        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (targetIndex >= 0 && targetIndex < newItems.length) {
          // Swap positions
          const temp = newItems[currentIndex];
          newItems[currentIndex] = newItems[targetIndex];
          newItems[targetIndex] = temp;

          // Re-map actual order property to trace indices cleanly
          const updatedItems = newItems.map((item, idx) => ({ ...item, order: idx }));
          return { ...list, items: updatedItems };
        }
        return list;
      });
    });
  };

  // Resolve currently active list
  const activeList = lists.find((l) => l.id === selectedListId);

  return (
    <div className="min-h-screen font-sans antialiased text-slate-800 dark:text-slate-100 transition-colors duration-300 bg-slate-50 dark:bg-[#131b2e]">
      {/* Central Screen Routing switch router */}
      {screen === 'login' && (
        <div className="flex items-center justify-center min-h-screen">
          <LoginScreen
            onLoginSuccess={handleLoginSuccess}
            onNavigateToRegister={() => setScreen('register')}
          />
        </div>
      )}

      {screen === 'register' && (
        <div className="flex items-center justify-center min-h-screen">
          <RegisterScreen
            onRegisterSuccess={handleRegisterSuccess}
            onNavigateToLogin={() => setScreen('login')}
          />
        </div>
      )}

      {screen === 'dashboard' && currentUser && (
        <DashboardScreen
          lists={lists}
          userName={currentUser.name}
          userEmail={currentUser.email}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onLogout={handleLogout}
          onSelectList={handleSelectList}
          onAddList={handleAddList}
          onDeleteList={handleDeleteList}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onToggleItemComplete={handleToggleItemCompleteGlobal}
          onDeleteItem={handleDeleteItemGlobal}
          onUpdateItemContent={handleUpdateItemContentGlobal}
          onAddTodayTask={handleAddTodayTask}
          onInviteMember={handleInviteMember}
        />
      )}

      {screen === 'edit' && activeList && (
        <EditListScreen
          list={activeList}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onBackToDashboard={() => setScreen('dashboard')}
          onUpdateListName={handleUpdateListName}
          onAddItem={handleAddItem}
          onUpdateItemContent={handleUpdateItemContent}
          onToggleItemComplete={handleToggleItemComplete}
          onDeleteItem={handleDeleteItem}
          onReorderItem={handleReorderItem}
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setScreen('dashboard');
          }}
        />
      )}

      {/* Styled custom logout confirmation modal to bypass iframe alerts blocking */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 relative">
            <h3 className="font-display font-extrabold text-lg text-slate-800 dark:text-slate-50 mb-2">
              Sair da Conta
            </h3>
            <p className="text-sm font-geist text-slate-550 dark:text-slate-400 mb-6">
              Deseja realmente sair do Daluga? Suas listas persistirão com segurança salvas no armazenamento local deste navegador.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300 rounded-xl text-xs font-semibold hover:opacity-90 outline-none"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowLogoutConfirm(false);
                  if (isFirebaseConfigured() && auth) {
                    try {
                      await signOut(auth);
                    } catch (error) {
                      console.error("Erro ao realizar logout no Firebase:", error);
                    }
                  } else {
                    setCurrentUser(null);
                    localStorage.removeItem('daluga_user');
                    setScreen('login');
                  }
                }}
                className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-semibold shadow-md shadow-rose-500/20 active:scale-98 transition-all outline-none"
              >
                Confirmar Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export { App };
