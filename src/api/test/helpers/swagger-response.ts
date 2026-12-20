import { readFileSync } from 'node:fs';
import AjvDraft4 from 'ajv-draft-04';
import ajvFormats from 'ajv-formats';
import type { OpenAPIV3 } from 'openapi-types';
import { parse } from 'yaml';

const contract = parse(
  readFileSync(
    new URL('../../../../docs/api/Swagger.yaml', import.meta.url),
    'utf8',
  ),
) as OpenAPIV3.Document;

const ajv = new AjvDraft4.default({ allErrors: true, strict: false });
ajvFormats.default(ajv, ['date', 'uuid']);

type Method = 'get' | 'post' | 'patch';

export function expectSwaggerResponse(
  method: Method,
  path: string,
  response: { status: number; body: unknown; type?: string },
): void {
  const label = `${method.toUpperCase()} ${path} → ${response.status}`;
  const documented = contract.paths[path]?.[method]?.responses[response.status];
  if (!documented || '$ref' in documented) {
    throw new Error(`${label}: no inline response in Swagger.yaml`);
  }
  if (!documented.content) return;

  const media = documented.content[response.type ?? 'application/json'];
  if (!media?.schema) {
    throw new Error(`${label}: no schema for content type ${response.type}`);
  }
  const validate = ajv.compile({
    ...media.schema,
    components: contract.components,
  });
  if (!validate(response.body)) {
    throw new Error(`${label}: ${JSON.stringify(validate.errors)}`);
  }
}
