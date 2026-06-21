import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { loadTodos, saveTodos } from '../utils/storage';
import { authenticate } from '../utils/auth';

// set of actions
const ACTIONS = {
  SET_AUTHENTICATED: 'SET_AUTHENTICATED',
  SET_TODOS: 'SET_TODOS',
  ADD_TODO: 'ADD_TODO',
  UPDATE_TODO: 'UPDATE_TODO',
  DELETE_TODO: 'DELETE_TODO',
  TOGGLE_TODO: 'TOGGLE_TODO',
  SET_AUTH_ERROR: 'SET_AUTH_ERROR',
};

function todoReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_AUTHENTICATED:
      return { ...state, isAuthenticated: action.payload, authLoading: false, authError: null };
    case ACTIONS.SET_TODOS:
      return { ...state, todos: action.payload, loading: false };
    case ACTIONS.ADD_TODO:
      return { ...state, todos: [...state.todos, action.payload] };
    case ACTIONS.UPDATE_TODO:
      return {
        ...state,
        todos: state.todos.map((t) => (t.id === action.payload.id ? { ...t, ...action.payload } : t)),
      };
    case ACTIONS.DELETE_TODO:
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload),
      };
    case ACTIONS.TOGGLE_TODO:
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload ? { ...t, completed: !t.completed } : t
        ),
      };
    case ACTIONS.SET_AUTH_ERROR:
      return { ...state, authError: action.payload, authLoading: false };
    default:
      return state;
  }
}

const initialState = {
  todos: [],
  isAuthenticated: false,
  authLoading: false,
  loading: true, // Loading todos from storage on mount
  authError: null,
};

const TodoContext = createContext(null);

// provider component wrapping the app with global TODO + auth state.
export function TodoProvider({ children }) {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  //lkeep a ref to current auth state to avoid stale closures in callbacks
  const authRef = useRef(state.isAuthenticated);
  useEffect(() => {
    authRef.current = state.isAuthenticated;
  }, [state.isAuthenticated]);

  useEffect(() => {
    (async () => {
      try {
        const todos = await loadTodos();
        dispatch({ type: ACTIONS.SET_TODOS, payload: todos });
      } catch (e) {
        // If loading fails, start with empty list
        dispatch({ type: ACTIONS.SET_TODOS, payload: [] });
      }
    })();
  }, []);

  //persist todos whenever they change
  useEffect(() => {
    if (!state.loading) {
      saveTodos(state.todos);
    }
  }, [state.todos, state.loading]);

//authenticate
  const login = useCallback(async () => {
    try {
      const success = await authenticate();
      if (success) {
        dispatch({ type: ACTIONS.SET_AUTHENTICATED, payload: true });
        authRef.current = true;
        return true;
      } else {
        dispatch({ type: ACTIONS.SET_AUTH_ERROR, payload: 'Authentication failed or was cancelled.' });
        return false;
      }
    } catch (e) {
      dispatch({ type: ACTIONS.SET_AUTH_ERROR, payload: e.message || 'Authentication error' });
      return false;
    }
  }, []);

  //relock the app when logging out
  const logout = useCallback(() => {
    dispatch({ type: ACTIONS.SET_AUTHENTICATED, payload: false });
    authRef.current = false;
  }, []);

  // Ensure user is authenticated before mutating todos.
  const ensureAuth = useCallback(async () => {
    return await authenticate();
  }, []);


  const addTodo = useCallback(async (text) => {
    const authed = await ensureAuth();
    if (!authed) return;
    const newTodo = {
      id: Date.now().toString(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.ADD_TODO, payload: newTodo });
  }, [ensureAuth]);

  const updateTodo = useCallback(async (id, updates) => {
    const authed = await ensureAuth();
    if (!authed) return;
    dispatch({ type: ACTIONS.UPDATE_TODO, payload: { id, ...updates } });
  }, [ensureAuth]);

  const deleteTodo = useCallback(async (id) => {
    const authed = await ensureAuth();
    if (!authed) return;
    dispatch({ type: ACTIONS.DELETE_TODO, payload: id });
  }, [ensureAuth]);

  const toggleTodo = useCallback(async (id) => {
    const authed = await ensureAuth();
    if (!authed) return;
    dispatch({ type: ACTIONS.TOGGLE_TODO, payload: id });
  }, [ensureAuth]);

  return (
    <TodoContext.Provider
      value={{
        todos: state.todos,
        isAuthenticated: state.isAuthenticated,
        authLoading: state.authLoading,
        loading: state.loading,
        authError: state.authError,
        login,
        logout,
        addTodo,
        updateTodo,
        deleteTodo,
        toggleTodo,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

// hook to access Todo context. Throws error if used outside of TodoProvider
export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}