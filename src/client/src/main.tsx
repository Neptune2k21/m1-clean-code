import { createRoot } from 'react-dom/client';
import { App } from './App';
import { HttpReviewApi } from './api/http-review-api';
import { ReviewApiContext } from './api/review-api-context';
import './styles.css';

const api = new HttpReviewApi();

createRoot(document.getElementById('root')!).render(
  <ReviewApiContext value={api}>
    <App />
  </ReviewApiContext>,
);
