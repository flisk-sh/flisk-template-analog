import { createError, defineEventHandler, getRequestWebStream, setResponseStatus } from 'h3';
import { readJson } from '../../read-json';
import { addTodo } from '../../todos';

export default defineEventHandler(async (event) => {
  const { text } = await readJson(getRequestWebStream(event));
  if (typeof text !== 'string' || !text.trim() || text.length > 200) {
    throw createError({ statusCode: 400, statusMessage: 'text must be 1 to 200 characters' });
  }
  setResponseStatus(event, 201);
  return addTodo(text.trim());
});
