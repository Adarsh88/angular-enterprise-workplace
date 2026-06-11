import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ProductService } from '../services/product.service';

export const productResolver: ResolveFn<unknown> = (route) => {
  const service = inject(ProductService);
  return service.getProductById(Number(route.paramMap.get('id')));
};
