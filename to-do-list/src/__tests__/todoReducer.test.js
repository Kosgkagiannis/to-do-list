function todoReducer(state, action) {
  switch (action.type) {
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload, authLoading: false, authError: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_TODOS':
      return { ...state, todos: action.payload, loading: false };
    case 'ADD_TODO':
      return { ...state, todos: [...state.todos, action.payload] };
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map((t) => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload),
      };
    case 'SET_AUTH_ERROR':
      return { ...state, authError: action.payload, authLoading: false };
    default:
      return state;
  }
}

const initialState = {
  todos: [],
  isAuthenticated: false,
  authLoading: true,
  loading: false,
  authError: null,
};

describe('todoReducer', () => {
  test('SET_AUTHENTICATED updates auth and clears errors', () => {
    const state = { ...initialState, authError: 'Some error' };
    const next = todoReducer(state, { type: 'SET_AUTHENTICATED', payload: true });
    expect(next.isAuthenticated).toBe(true);
    expect(next.authLoading).toBe(false);
    expect(next.authError).toBeNull();
  });

  test('ADD_TODO appends a new todo', () => {
    const state = { ...initialState, isAuthenticated: true, authLoading: false };
    const todo = { id: '1', text: 'Test', completed: false };
    const next = todoReducer(state, { type: 'ADD_TODO', payload: todo });
    expect(next.todos).toHaveLength(1);
    expect(next.todos[0]).toEqual(todo);
  });

  test('UPDATE_TODO modifies an existing todo', () => {
    const state = {
      ...initialState,
      todos: [{ id: '1', text: 'Old', completed: false }],
    };
    const updated = { id: '1', text: 'Updated', completed: true };
    const next = todoReducer(state, { type: 'UPDATE_TODO', payload: updated });
    expect(next.todos[0]).toEqual(updated);
  });

  test('DELETE_TODO removes a todo by id', () => {
    const state = {
      ...initialState,
      todos: [
        { id: '1', text: 'A', completed: false },
        { id: '2', text: 'B', completed: false },
      ],
    };
    const next = todoReducer(state, { type: 'DELETE_TODO', payload: '1' });
    expect(next.todos).toHaveLength(1);
    expect(next.todos[0].id).toBe('2');
  });

  test('SET_TODOS replaces the entire list', () => {
    const state = { ...initialState, todos: [{ id: 'old' }], loading: true };
    const newTodos = [{ id: '1' }, { id: '2' }];
    const next = todoReducer(state, { type: 'SET_TODOS', payload: newTodos });
    expect(next.todos).toEqual(newTodos);
    expect(next.loading).toBe(false);
  });

  test('SET_AUTH_ERROR sets error and stops loading', () => {
    const state = { ...initialState, authLoading: true };
    const next = todoReducer(state, { type: 'SET_AUTH_ERROR', payload: 'Failed' });
    expect(next.authError).toBe('Failed');
    expect(next.authLoading).toBe(false);
  });

  test('unknown action returns state unchanged', () => {
    const state = { ...initialState, todos: [{ id: '1' }] };
    const next = todoReducer(state, { type: 'UNKNOWN', payload: {} });
    expect(next).toEqual(state);
  });
});