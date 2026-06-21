//mock AsyncStorage before requiring the module
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const AsyncStorage = require('@react-native-async-storage/async-storage');
const { loadTodos, saveTodos } = require('../utils/storage');

describe('storage utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('loadTodos returns empty array when nothing is stored', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);
    const todos = await loadTodos();
    expect(todos).toEqual([]);
  });

  test('loadTodos returns parsed JSON when data exists', async () => {
    const mockData = [{ id: '1', text: 'Test', completed: false }];
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockData));
    const todos = await loadTodos();
    expect(todos).toEqual(mockData);
  });

  test('loadTodos returns empty array on error', async () => {
    AsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
    const todos = await loadTodos();
    expect(todos).toEqual([]);
  });

  test('saveTodos stores stringified JSON', async () => {
    const todos = [{ id: '1', text: 'Test', completed: false }];
    await saveTodos(todos);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@todos',
      JSON.stringify(todos)
    );
  });
});