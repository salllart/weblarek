import type { IProduct } from '../../types';
import { IEvents } from '../base/Events';

export class Catalog {
    constructor(protected events: IEvents) {}

    protected products: IProduct[] = [];
    protected currentProduct: IProduct | undefined = undefined;

    setProducts(products: IProduct[]): void {
        this.products = products;
        this.events.emit('catalog:changed');
    }

    getProducts(): IProduct[] {
        return this.products;
    }

    setCurrentProduct(product: IProduct): void {
        this.currentProduct = product;
        this.events.emit('catalog:changed current');
    }

    getCurrentProduct(): IProduct | undefined {
        return this.currentProduct;
    }

    getProduct(id: string): IProduct | undefined {
        return this.products.find((product) => product.id === id);
    }
}
