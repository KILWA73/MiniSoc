// templates/tanstack-query-hooks.ts

// @ts-ignore
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Example API Call
const fetchTodos = async () => {
  const response = await fetch('/api/todos');
  if (!response.ok) throw new Error('Network response was not ok');
  return response.json();
};

const postTodo = async (newTodo: { title: string }) => {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newTodo),
  });
  if (!response.ok) throw new Error('Failed to create todo');
  return response.json();
}

// Hooks Definition
export const useTodos = () => {
  return useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });
};

export const useCreateTodo = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: postTodo,
    onMutate: async (newTodo: { title: string }) => {
      // Optimistic update logic
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData(['todos']);
      queryClient.setQueryData(['todos'], (old: any) => [...(old || []), { id: Date.now(), ...newTodo }]);
      return { previousTodos };
    },
    onError: (err: Error, newTodo: { title: string }, context: any) => {
      queryClient.setQueryData(['todos'], context?.previousTodos);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
};
