import { BadRequestException } from '@nestjs/common';
import type { ProductCustomizationDefinition } from './repositories/ordering.repository.interface';

export function validateAndPriceCustomizations(
  selections: Record<string, string> | undefined,
  definitions: ProductCustomizationDefinition[],
): number {
  if (!selections) return 0;

  const definitionMap = new Map(
    definitions.map((definition) => [
      normalizeCustomizationName(definition.name),
      definition,
    ]),
  );
  let additionalPrice = 0;

  for (const [name, selectedLabel] of Object.entries(selections)) {
    const definition = definitionMap.get(normalizeCustomizationName(name));
    if (!definition || !Array.isArray(definition.options)) {
      throw new BadRequestException(`Unsupported customization: ${name}`);
    }

    const option = definition.options.find(
      (candidate): candidate is { label: string; price?: number } =>
        typeof candidate === 'object' &&
        candidate !== null &&
        'label' in candidate &&
        (candidate as { label?: unknown }).label === selectedLabel,
    );
    if (!option) {
      throw new BadRequestException(
        `Invalid option for customization: ${name}`,
      );
    }
    if (
      option.price !== undefined &&
      (!Number.isSafeInteger(option.price) || option.price < 0)
    ) {
      throw new BadRequestException(
        `Invalid price configuration for customization: ${name}`,
      );
    }
    additionalPrice += option.price ?? 0;
  }

  return additionalPrice;
}

function normalizeCustomizationName(value: string): string {
  return value.toLocaleLowerCase('en-US').replace(/[^a-z0-9]/g, '');
}
