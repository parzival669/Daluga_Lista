/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { List } from './types';

// Helper to generate unique IDs
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export const INITIAL_LISTS: List[] = [
  {
    id: 'trabalho',
    name: 'Trabalho',
    icon: 'briefcase',
    color: 'from-purple-600 to-indigo-600',
    createdAt: 'Hoje',
    members: ['L. Zandonadi', 'Maria S.'],
    items: [
      { id: 't1', content: 'Finalizar MVP do aplicativo Daluga', completed: false, order: 0, dueDate: '2026-06-13', dueTime: '18:00', recurrence: 'once' },
      { id: 't2', content: 'Configurar rotas de API com Express', completed: true, order: 1, dueDate: '2026-06-12', dueTime: '14:30', recurrence: 'once' },
      { id: 't3', content: 'Revisar feedback de design das telas', completed: false, order: 2, recurrence: 'daily' },
      { id: 't4', content: 'Ajustar layout responsivo no mobile', completed: false, order: 3, dueDate: '2026-06-13', dueTime: '10:00', recurrence: 'once' },
      { id: 't5', content: 'Integrar persistência com localStorage', completed: true, order: 4, dueDate: '2026-06-10', recurrence: 'once' },
      { id: 't6', content: 'Criar documentação de desenvolvimento (.md)', completed: false, order: 5, recurrence: 'weekly', weekdays: [1, 3, 5] },
      { id: 't7', content: 'Testar fluxos de login e cadastro', completed: false, order: 6, dueDate: '2026-06-13', recurrence: 'once' },
      { id: 't8', content: 'Adicionar micro-animações de transição', completed: false, order: 7, recurrence: 'weekly', weekdays: [6] }
    ]
  },
  {
    id: 'compras',
    name: 'Compras',
    icon: 'shopping-cart',
    color: 'from-teal-500 to-cyan-500',
    createdAt: 'Criada há 2 dias',
    items: [
      { id: 'c1', content: 'Café premium solúvel', completed: false, order: 0, recurrence: 'weekly', weekdays: [2, 4, 6] },
      { id: 'c2', content: 'Adoçante de Stevia', completed: false, order: 1, recurrence: 'once' },
      { id: 'c3', content: 'Leite de amêndoas', completed: true, order: 2, dueDate: '2026-06-11', recurrence: 'once' },
      { id: 'c4', content: 'Pão integral multigrãos', completed: true, order: 3, dueDate: '2026-06-12', recurrence: 'once' },
      { id: 'c5', content: 'Frutas frescas (banana, morango)', completed: false, order: 4, recurrence: 'daily' },
      { id: 'c6', content: 'Chocolate 70% cacau', completed: false, order: 5, recurrence: 'once' }
    ]
  },
  {
    id: 'estudos',
    name: 'Estudos',
    icon: 'graduation-cap',
    color: 'from-violet-500 to-fuchsia-500',
    createdAt: 'Foco: UX Design',
    members: ['Juliana R.', 'Julio C.'],
    items: [
      { id: 'e1', content: 'Assistir curso de Figma Avançado', completed: true, order: 0, dueDate: '2026-06-09', recurrence: 'once' },
      { id: 'e2', content: 'Estudar fundamentos de Heurísticas de Nielsen', completed: false, order: 1, recurrence: 'weekly', weekdays: [1, 6] },
      { id: 'e3', content: 'Projetar protótipo de alta fidelidade para Daluga', completed: false, order: 2, dueDate: '2026-06-13', dueTime: '15:00', recurrence: 'once' }
    ]
  },
  {
    id: 'viagem',
    name: 'Viagem',
    icon: 'plane',
    color: 'from-orange-500 to-rose-500',
    createdAt: 'Planejamento Japão',
    items: [
      { id: 'v1', content: 'Emitir passagens aéreas São Paulo - Tóquio', completed: true, order: 0, dueDate: '2026-05-15', recurrence: 'once' },
      { id: 'v2', content: 'Fazer reserva de hotéis em Quioto e Shinjuku', completed: false, order: 1, dueDate: '2026-06-20', recurrence: 'once' },
      { id: 'v3', content: 'Solicitar emissão do passaporte internacional', completed: false, order: 2, dueDate: '2026-06-30', recurrence: 'once' },
      { id: 'v4', content: 'Comprar passe JR Rail Pass de 7 dias', completed: false, order: 3, dueDate: '2026-07-10', recurrence: 'once' }
    ]
  },
  {
    id: 'exercicios',
    name: 'Exercícios',
    icon: 'dumbbells',
    color: 'from-emerald-500 to-teal-500',
    createdAt: 'Diário • 5/7 concluídos',
    items: [
      { id: 'ex1', content: 'Corrida matinal de 5km', completed: true, order: 0, recurrence: 'daily' },
      { id: 'ex2', content: 'Treino de panturrilha e pernas focadas', completed: true, order: 1, recurrence: 'weekly', weekdays: [2, 4, 6] },
      { id: 'ex3', content: 'Alongamento pós-treino (15 minutos)', completed: true, order: 2, recurrence: 'daily' },
      { id: 'ex4', content: 'Beber 3L de água ao longo do dia', completed: true, order: 3, recurrence: 'daily' },
      { id: 'ex5', content: 'Meditação guiada à noite', completed: true, order: 4, recurrence: 'weekly', weekdays: [0, 6] },
      { id: 'ex6', content: 'Treino de membros superiores (Bíceps/Peito)', completed: false, order: 5, recurrence: 'weekly', weekdays: [1, 3, 5] },
      { id: 'ex7', content: 'Caminhada leve pós-jantar', completed: false, order: 6, recurrence: 'daily' }
    ]
  }
];
