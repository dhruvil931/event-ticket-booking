import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmounts rendered components after every test to keep DOM assertions isolated.
afterEach(() => {
  cleanup();
});
