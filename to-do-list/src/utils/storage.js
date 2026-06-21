import AsyncStorage from '@react-native-async-storage/async-storage';

const TODOS_KEY = '@todos';

// load saved todos from device storage
export async function loadTodos() {
  try {
    const json = await AsyncStorage.getItem(TODOS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    // return an empty list in case we can't load
    console.warn('Failed to load todos:', e);
    return [];
  }
}


export async function saveTodos(todos) {
  try {
    await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  } catch (e) {
    console.warn('Failed to save todos:', e);
  }
}