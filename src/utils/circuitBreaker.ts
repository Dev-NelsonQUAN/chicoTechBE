// @ts-ignore
import CircuitBreaker from 'opossum';

export interface CircuitOptions {
  timeout?: number;
  errorThresholdPercentage?: number;
  resetTimeout?: number;
  rollingCountTimeout?: number;
  rollingCountBuckets?: number;
  name?: string;
  group?: string;
  volumeThreshold?: number;
  allowWarmUp?: boolean;
  fallback?: Function | any[];
}

const defaultOptions: CircuitOptions = {
  timeout: 5000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
};

export function createBreaker<T extends (...args: any[]) => Promise<any>>(
  asyncFunction: T,
  fallbackResponse?: any
) {
  const breaker = new CircuitBreaker(asyncFunction, defaultOptions);

  if (fallbackResponse) {
    breaker.fallback(() => fallbackResponse);
  }

  breaker.on('open', () => console.warn('[CIRCUIT BREAKER] Circuit is OPEN.'));
  breaker.on('halfOpen', () => console.log('[CIRCUIT BREAKER] Circuit is HALF-OPEN, testing connection...'));
  breaker.on('close', () => console.log('[CIRCUIT BREAKER] Circuit is CLOSED. System healthy.'));

  return breaker;
}