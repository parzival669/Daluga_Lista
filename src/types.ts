/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ListItem {
  id: string;
  content: string;
  completed: boolean;
  order: number;
  dueDate?: string;     // Formato: YYYY-MM-DD
  dueTime?: string;     // Formato: HH:MM
  recurrence?: 'once' | 'daily' | 'weekly'; // Recorrência: Não se repete, Todo dia, Uma vez por semana
  weekdays?: number[];  // Dias da semana selecionados (0-6, onde 0 = Domingo, 1 = Segunda, etc.)
}

export interface List {
  id: string;
  name: string;
  icon: string; // Lucide icon name or type
  color: string; // Tailwind color class or gradient
  createdAt: string;
  items: ListItem[];
  members?: string[]; // Colaboradores convidados
}

export interface User {
  name: string;
  email: string;
}

export type ScreenState = 'login' | 'register' | 'dashboard' | 'edit';
