import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './components/app/App.tsx';
import { store } from './store/index.ts';
import { setPresentation } from './store/slices/presentationSlice.ts';
import { createTestPresentation } from './data.ts';

const initialData = createTestPresentation();
store.dispatch(setPresentation(initialData));

const root = createRoot(document.getElementById('root')!);

root.render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);