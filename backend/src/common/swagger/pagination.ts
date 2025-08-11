import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export class PaginatedDto<T> {
  items!: T[];
  page!: number;
  limit!: number;
  total!: number;
}

export const ApiPaginatedResponse = <TModel extends new (...args:any)=>any>(model: TModel) => {
  return (target: any, key?: string, desc?: PropertyDescriptor) => {
    ApiExtraModels(model, PaginatedDto)(target, key, desc);
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginatedDto) },
          {
            properties: {
              items: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      },
    })(target, key!, desc!);
  };
};
