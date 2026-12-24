import { defineEventHandler } from 'h3';
import { listTodos } from '../../todos';

export default defineEventHandler(() => listTodos());
