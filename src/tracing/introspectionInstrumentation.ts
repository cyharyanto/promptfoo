import { IntrospectionSpanProcessor } from '@introspection-sdk/introspection-node';
import { getEnvString } from '../envars';
import logger from '../logger';
import type { SpanProcessor } from '@opentelemetry/sdk-trace-base';

export function getIntrospectionSpanProcessor(serviceName: string): SpanProcessor | null {
  const token = getEnvString('INTROSPECTION_TOKEN');
  if (!token) {
    return null;
  }

  try {
    return new IntrospectionSpanProcessor({ token, serviceName });
  } catch (error) {
    logger.warn('[Introspection] Failed to initialize Introspection span processor', { error });
    return null;
  }
}
