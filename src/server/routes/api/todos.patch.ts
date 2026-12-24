import { createError, defineEventHandler, getRequestWebStream } from 'h3';
import { readJson } from '../../read-json';
import { setDone } from '../../todos';

export default defineEventHandler(async (event) => {
  const { id, done } = await readJson(getRequestWebStream(event));
  if (typeof id !== 'number' || typeof done !== 'boolean') {
    throw createError({ statusCode: 400, statusMessage: 'id must be a number and done must be true or false' });
  }
  const todo = setDone(id, done);
  if (!todo) throw createError({ statusCode: 404, statusMessage: 'no such todo' });
  return todo;
});
