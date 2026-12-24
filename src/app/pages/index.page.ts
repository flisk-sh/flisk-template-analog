import { HttpClient } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { injectLoad } from '@analogjs/router';
import { firstValueFrom, type Observable } from 'rxjs';
import type { Todo } from '../../server/todos';
import type { load } from './index.server';

@Component({
  selector: 'app-home',
  template: `
    <main>
      <h1>My Angular app</h1>
      <p>
        This list is rendered on the server and changed through <code>/api/todos</code>. Edit
        <code>src/app/pages/index.page.ts</code> to make the page yours.
      </p>
      <section aria-label="To-do list">
        <ul>
          @for (todo of todos(); track todo.id) {
            <li>
              <label>
                <input #box type="checkbox" [checked]="todo.done" (change)="toggle(todo, box)" />
                <span [class.done]="todo.done">{{ todo.text }}</span>
              </label>
            </li>
          }
        </ul>
        <form (submit)="add($event, text)">
          <input #text aria-label="New to-do" placeholder="What is next?" maxlength="200" />
          <button type="submit">Add</button>
        </form>
        @if (error()) {
          <p role="alert">{{ error() }}</p>
        }
      </section>
    </main>
  `,
})
export default class Home {
  private readonly http = inject(HttpClient);
  private readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });

  protected readonly todos = linkedSignal<Todo[]>(() => this.data().todos);
  protected readonly error = signal('');

  protected async add(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const text = input.value;
    if (!text.trim()) return;
    const todo = await this.save(this.http.post<Todo>('/api/todos', { text }));
    if (!todo) return;
    this.todos.update((list) => [...list, todo]);
    input.value = '';
  }

  protected async toggle(todo: Todo, box: HTMLInputElement) {
    const saved = await this.save(this.http.patch<Todo>('/api/todos', { id: todo.id, done: !todo.done }));
    if (saved) this.todos.update((list) => list.map((t) => (t.id === saved.id ? saved : t)));
    else box.checked = todo.done;
  }

  private async save(request: Observable<Todo>): Promise<Todo | null> {
    this.error.set('');
    try {
      return await firstValueFrom(request);
    } catch {
      this.error.set('That was not saved. Check that the server is running, then try again.');
      return null;
    }
  }
}
