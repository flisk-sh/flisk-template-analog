import { Component } from '@angular/core';
import { injectResponse } from '@analogjs/router/tokens';

@Component({
  selector: 'app-not-found',
  template: `
    <main>
      <h1>Page not found</h1>
      <p><a href="/">Go to the first page</a></p>
    </main>
  `,
})
export default class NotFound {
  constructor() {
    // Only set while the page is rendered on the server.
    const response = injectResponse();
    if (response) response.statusCode = 404;
  }
}
