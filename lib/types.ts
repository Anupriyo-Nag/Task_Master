export type Task = {
  id: string;
  userId?: string;
  text: string;
  category: string;
  completed: boolean;
  saved: boolean;
  createdAt: string;
};

export type CreateTaskInput = {
  text: string;
  category: string;
  completed?: boolean;
  saved?: boolean;
};

export type UpdateTaskInput = Partial<Pick<Task, 'text' | 'category' | 'completed' | 'saved'>>;
