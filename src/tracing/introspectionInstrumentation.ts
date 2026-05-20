import { IntrospectionSpanProcessor } from '@introspection-sdk/introspection-node';

import type { SpanProcessor } from '@opentelemetry/sdk-trace-base';

let processor: SpanProcessor | null = null;

export function getIntrospectionSpanProcessor(serviceName: string): SpanProcessor | null {
  if (!process.env.INTROSPECTION_TOKEN) {
    return null;
  }

  processor ??= new IntrospectionSpanProcessor({ serviceName });
  return processor;
}

export function resetIntrospectionSpanProcessorForTests(): void {
  processor = null;
}
