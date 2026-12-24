import { listTodos } from '../../server/todos';

// Runs on the server for every visit; the page reads it with injectLoad().
export const load = async () => ({ todos: listTodos() });
